const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pharma_ware',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true
});

function ok(res, data = null, message = 'ok') {
    res.json({ success: true, data, message });
}

function fail(res, message = 'fail', code = 400) {
    res.status(code).json({ success: false, data: null, message });
}

function signToken(user) {
    return jwt.sign(
        {
            user_id: user.user_id,
            tenant_id: user.tenant_id,
            role: user.role
        },
        process.env.JWT_SECRET || 'dev_secret',
        { expiresIn: '7d' }
    );
}

function auth(required = true) {
    return (req, res, next) => {
        const token = (req.headers.authorization || '').replace('Bearer ', '');
        if (!token) {
            if (!required) return next();
            return fail(res, '未登录', 401);
        }
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
            next();
        } catch (e) {
            return fail(res, '登录已失效', 401);
        }
    };
}

function requireRole(roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return fail(res, '无权限', 403);
        }
        next();
    };
}

async function loginByCode(code) {
    if (!code) return '';

    // Keep local testing available without real mini-program runtime.
    if (code.startsWith('h5_mock_') || process.env.WX_LOGIN_MOCK === 'true') {
        return `openid_${code}`;
    }

    const appid = process.env.WX_APPID;
    const secret = process.env.WX_SECRET;
    if (!appid || !secret || appid === 'wx_your_appid' || secret === 'your_wechat_secret') {
        throw new Error('请先在 server/.env 配置正确的 WX_APPID 和 WX_SECRET');
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(appid)}&secret=${encodeURIComponent(secret)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`微信登录服务异常: HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.openid) {
        const errMsg = data.errmsg || '微信返回 openid 为空';
        const errCode = data.errcode ? `(${data.errcode})` : '';
        throw new Error(`微信登录失败${errCode}: ${errMsg}`);
    }

    return data.openid;
}

async function buildSessionByOpenid(openid) {
    const [rows] = await pool.query(
        `SELECT u.*, t.tenant_name, t.contact_phone, t.status AS tenant_status,
        (SELECT invite_code FROM invite_codes i WHERE i.tenant_id = u.tenant_id AND i.role = 'regular_user' LIMIT 1) AS tenant_invite_code
     FROM users u
     LEFT JOIN tenants t ON t.tenant_id = u.tenant_id
     WHERE u.openid = ? AND u.is_deleted = 0 AND u.status = 1
     LIMIT 1`,
        [openid]
    );

    if (!rows.length) {
        return null;
    }

    const user = rows[0];
    const token = signToken(user);
    return {
        token,
        openid,
        currentRole: user.role,
        userInfo: {
            user_id: user.user_id,
            tenant_id: user.tenant_id,
            openid: user.openid,
            phone: user.phone,
            real_name: user.real_name,
            role: user.role,
            avatar_url: user.avatar_url,
            status: user.status,
            bind_at: user.bind_at
        },
        tenantInfo: user.tenant_id
            ? {
                tenant_id: user.tenant_id,
                tenant_name: user.tenant_name,
                contact_phone: user.contact_phone,
                status: user.tenant_status,
                invite_code: user.tenant_invite_code
            }
            : null
    };
}

app.post('/api/auth/login', async (req, res) => {
    try {
        const { code, openid } = req.body || {};
        const loginOpenid = openid || (await loginByCode(code));
        if (!loginOpenid) return fail(res, '缺少 code 或 openid');

        const session = await buildSessionByOpenid(loginOpenid);
        if (!session) {
            return ok(res, { needBind: true, openid: loginOpenid }, '未绑定，请先绑定账号');
        }

        if (session.tenantInfo && session.tenantInfo.status === 0 && session.currentRole !== 'super_admin') {
            return fail(res, '您所在的租户已被停用，暂无法登录。');
        }

        return ok(res, session, '登录成功');
    } catch (e) {
        return fail(res, e.message || '登录失败', 500);
    }
});

app.post('/api/auth/check-phone', async (req, res) => {
    try {
        const { phone } = req.body || {};
        if (!phone) return fail(res, '参数不完整');
        const [rows] = await pool.query(
            `SELECT user_id FROM users WHERE phone = ? AND is_deleted = 0 LIMIT 1`,
            [phone]
        );
        return ok(res, { exists: rows.length > 0 });
    } catch (e) {
        return fail(res, e.message, 500);
    }
});

app.post('/api/auth/bind', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        let { phone, invite_code, openid } = req.body || {};
        if (!phone || !openid) return fail(res, '参数不完整');
        if (invite_code) invite_code = invite_code.toString().trim();

        await conn.beginTransaction();

        // If openid is already bound to this exact phone's user → return session directly (no change needed)
        const [sameUserRows] = await conn.query(
            `SELECT user_id FROM users WHERE openid = ? AND phone = ? AND is_deleted = 0 LIMIT 1`,
            [openid, phone]
        );
        if (sameUserRows.length > 0) {
            await conn.commit();
            const session = await buildSessionByOpenid(openid);
            return ok(res, session, 200);
        }

        // If phone already exists (different openid or no openid), transfer openid
        const [existingRows] = await conn.query(
            `SELECT user_id FROM users WHERE phone = ? AND is_deleted = 0 LIMIT 1`,
            [phone]
        );
        if (existingRows.length > 0) {
            const targetUserId = existingRows[0].user_id;
            // Unbind openid elsewhere
            await conn.query(
                `UPDATE users SET openid = NULL, updated_at = NOW() WHERE openid = ?`,
                [openid]
            );
            // Bind here
            await conn.query(
                `UPDATE users SET openid = ?, updated_at = NOW() WHERE user_id = ?`,
                [openid, targetUserId]
            );
            await conn.commit();
            const session = await buildSessionByOpenid(openid);
            return ok(res, session, 200);
        }

        if (!invite_code) {
            await conn.rollback();
            return fail(res, '请输入邀请码');
        }

        const [invRows] = await conn.query(
            `SELECT * FROM invite_codes
       WHERE invite_code = ? AND (expire_at IS NULL OR expire_at > NOW())
       LIMIT 1 FOR UPDATE`,
            [invite_code]
        );
        if (!invRows.length) {
            await conn.rollback();
            return fail(res, '邀请码无效或已过期');
        }
        if (invRows[0].used_by) {
            await conn.rollback();
            return fail(res, '邀请码已使用');
        }

        const invite = invRows[0];

        // Clear this openid from ALL rows (including soft-deleted) to avoid unique key conflict
        await conn.query(
            `UPDATE users SET openid = NULL, updated_at = NOW() WHERE openid = ?`,
            [openid]
        );

        const [userInsert] = await conn.query(
            `INSERT INTO users
       (tenant_id, openid, phone, real_name, role, avatar_url, status, bind_at, created_at, updated_at, is_deleted)
       VALUES (?, ?, ?, ?, ?, '', 1, NOW(), NOW(), NOW(), 0)`,
            [invite.tenant_id, openid, phone, `用户${phone.slice(-4)}`, invite.role]
        );

        if (invite.role !== 'regular_user') {
            await conn.query(`UPDATE invite_codes SET used_by = ? WHERE code_id = ?`, [userInsert.insertId, invite.code_id]);
            if (invite.role === 'tenant_admin' && invite.tenant_id) {
                // 如果超管创建租户时未预留联系电话，则默认将首次激活管理码的人的手机号回填给租户信息
                await conn.query(
                    `UPDATE tenants SET contact_phone = ? WHERE tenant_id = ? AND (contact_phone IS NULL OR contact_phone = '')`,
                    [phone, invite.tenant_id]
                );
            }
        }

        await conn.commit();

        const session = await buildSessionByOpenid(openid);
        if (session.tenantInfo && session.tenantInfo.status === 0 && session.currentRole !== 'super_admin') {
            return fail(res, '您所在的租户已被停用，暂无法登录。');
        }

        return ok(res, session, '绑定成功');
    } catch (e) {
        await conn.rollback();
        return fail(res, e.message, 500);
    } finally {
        conn.release();
    }
});

app.get('/api/tenant/list', auth(), requireRole(['super_admin']), async (req, res) => {
    const [rows] = await pool.query(
        `SELECT t.tenant_id, t.tenant_name, t.status, t.created_by, t.created_at, t.updated_at,
          (SELECT invite_code FROM invite_codes i WHERE i.tenant_id = t.tenant_id AND i.role = 'regular_user' LIMIT 1) AS invite_code,
          (SELECT invite_code FROM invite_codes i WHERE i.tenant_id = t.tenant_id AND i.role = 'tenant_admin' ORDER BY i.code_id DESC LIMIT 1) AS admin_invite_code,
          (SELECT used_by FROM invite_codes i WHERE i.tenant_id = t.tenant_id AND i.role = 'tenant_admin' ORDER BY i.code_id DESC LIMIT 1) AS admin_invite_used_by,
          COALESCE(
              NULLIF(t.contact_phone, ''),
              (SELECT u.phone FROM users u WHERE u.user_id = (SELECT used_by FROM invite_codes i WHERE i.tenant_id = t.tenant_id AND i.role = 'tenant_admin' ORDER BY i.code_id DESC LIMIT 1))
          ) AS contact_phone,
          (SELECT COUNT(*) FROM users u WHERE u.tenant_id = t.tenant_id AND u.is_deleted = 0) AS user_count,
          (SELECT MAX(updated_at) FROM users u WHERE u.tenant_id = t.tenant_id AND u.is_deleted = 0) AS last_active_time
     FROM tenants t WHERE t.is_deleted = 0 ORDER BY t.tenant_id DESC`
    );
    ok(res, rows);
});

app.post('/api/tenant/update', auth(), requireRole(['super_admin']), async (req, res) => {
    const { tenant_id, tenant_name, contact_phone, status } = req.body || {};
    if (!tenant_id || !tenant_name) return fail(res, '缺少必要信息');
    await pool.query(
        `UPDATE tenants SET tenant_name = ?, contact_phone = ?, status = ?, updated_at = NOW() WHERE tenant_id = ?`,
        [tenant_name, contact_phone || null, status !== undefined ? status : 1, tenant_id]
    );
    ok(res, null, '修改成功');
});

app.post('/api/tenant/delete', auth(), requireRole(['super_admin']), async (req, res) => {
    const { tenant_id, super_admin_code } = req.body || {};
    if (!tenant_id) return fail(res, '缺少租户信息');
    if (!super_admin_code) return fail(res, '请输入超管码以确认删除');

    // 严校验超管码
    const [codes] = await pool.query(`SELECT * FROM invite_codes WHERE role = 'super_admin' AND invite_code = ? LIMIT 1`, [super_admin_code]);
    if (codes.length === 0) return fail(res, '超管码验证失败，无法删除');

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query(`UPDATE tenants SET is_deleted = 1, updated_at = NOW() WHERE tenant_id = ?`, [tenant_id]);
        await conn.query(`UPDATE users SET is_deleted = 1 WHERE tenant_id = ?`, [tenant_id]);
        await conn.query(`UPDATE invite_codes SET expire_at = NOW() WHERE tenant_id = ?`, [tenant_id]);
        await conn.commit();
        ok(res, null, '删除成功');
    } catch (e) {
        await conn.rollback();
        fail(res, e.message, 500);
    } finally {
        conn.release();
    }
});

app.post('/api/tenant/create', auth(), requireRole(['super_admin']), async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const { tenant_name, contact_phone } = req.body || {};
        if (!tenant_name) return fail(res, '请填写租户名称');

        await conn.beginTransaction();
        const [result] = await conn.query(
            `INSERT INTO tenants (tenant_name, contact_phone, status, created_by, created_at, updated_at, is_deleted)
       VALUES (?, ?, 1, ?, NOW(), NOW(), 0)`,
            [tenant_name, contact_phone || null, req.user.user_id]
        );

        // 生成针对租户管理员的临时邀请码（7天过期并核销）
        const adminInviteCode = `TA_${uuidv4().replace(/-/g, '').slice(0, 10)}`;
        await conn.query(
            `INSERT INTO invite_codes (tenant_id, role, invite_code, expire_at, used_by, created_by, created_at)
       VALUES (?, 'tenant_admin', ?, DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, ?, NOW())`,
            [result.insertId, adminInviteCode, req.user.user_id]
        );

        // 生成针对该租户普通用户的永久邀请码（永不过期、不核销）
        const regularInviteCode = `C_${uuidv4().replace(/-/g, '').slice(0, 6).toUpperCase()}`;
        await conn.query(
            `INSERT INTO invite_codes (tenant_id, role, invite_code, expire_at, used_by, created_by, created_at)
       VALUES (?, 'regular_user', ?, NULL, NULL, ?, NOW())`,
            [result.insertId, regularInviteCode, req.user.user_id]
        );

        await conn.commit();
        ok(res, {
            tenant_id: result.insertId,
            invite_code: adminInviteCode,
            regular_code: regularInviteCode,
            invite_link: `/pages/login/invite?code=${adminInviteCode}&role=tenant_admin&tenant_name=${encodeURIComponent(tenant_name)}`
        }, '创建成功');
    } catch (e) {
        await conn.rollback();
        fail(res, e.message, 500);
    } finally {
        conn.release();
    }
});

app.get('/api/user/list', auth(), requireRole(['tenant_admin', 'super_admin']), async (req, res) => {
    const targetTenantId = req.user.role === 'super_admin' && req.query.tenant_id ? req.query.tenant_id : req.user.tenant_id;
    if (!targetTenantId) return fail(res, '缺少租户信息');

    const [rows] = await pool.query(
        `SELECT user_id, tenant_id, openid, phone, real_name, role, avatar_url, status, bind_at, created_at
     FROM users
     WHERE tenant_id = ? AND is_deleted = 0
     ORDER BY user_id DESC`,
        [targetTenantId]
    );
    ok(res, rows);
});

app.post('/api/user/update', auth(), requireRole(['tenant_admin', 'super_admin']), async (req, res) => {
    const { user_id, real_name, status } = req.body || {};
    if (!user_id || !real_name) return fail(res, '参数不完整');

    // Prevent modifying other tenants' users or super_admin
    const [rows] = await pool.query(
        `SELECT role FROM users WHERE user_id = ? AND (tenant_id = ? OR ?) AND is_deleted = 0 LIMIT 1`,
        [user_id, req.user.tenant_id, req.user.role === 'super_admin']
    );
    if (!rows.length || rows[0].role === 'super_admin') {
        return fail(res, '用户不存在或无权限编辑该用户', 403);
    }

    await pool.query(
        `UPDATE users SET real_name = ?, status = ?, updated_at = NOW() WHERE user_id = ?`,
        [real_name, status === undefined ? 1 : status, user_id]
    );
    ok(res, null, '修改成功');
});

app.post('/api/user/delete', auth(), requireRole(['tenant_admin', 'super_admin']), async (req, res) => {
    const { user_id } = req.body || {};
    if (!user_id) return fail(res, '参数不完整');

    const [rows] = await pool.query(
        `SELECT role FROM users WHERE user_id = ? AND (tenant_id = ? OR ?) AND is_deleted = 0 LIMIT 1`,
        [user_id, req.user.tenant_id, req.user.role === 'super_admin']
    );
    if (!rows.length || rows[0].role === 'super_admin') {
        return fail(res, '用户不存在或无权限删除该用户', 403);
    }
    if (user_id === req.user.user_id) {
        return fail(res, '不能删除自己', 400);
    }

    await pool.query(
        `UPDATE users SET is_deleted = 1, updated_at = NOW() WHERE user_id = ?`,
        [user_id]
    );
    ok(res, null, '删除成功');
});

app.post('/api/invite/generate', auth(), async (req, res) => {
    const { role } = req.body || {};
    if (req.user.role === 'tenant_admin' && role !== 'regular_user') {
        return fail(res, '租户管理员仅可生成普通用户邀请码', 403);
    }
    if (req.user.role === 'super_admin' && !['tenant_admin', 'regular_user'].includes(role)) {
        return fail(res, '角色不支持', 400);
    }
    const tenantId = req.user.role === 'super_admin' ? req.body.tenant_id || null : req.user.tenant_id;

    const inviteCode = `IC_${uuidv4().replace(/-/g, '').slice(0, 10)}`;
    await pool.query(
        `INSERT INTO invite_codes (tenant_id, role, invite_code, expire_at, used_by, created_by, created_at)
     VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, ?, NOW())`,
        [tenantId, role, inviteCode, req.user.user_id]
    );

    ok(res, {
        invite_code: inviteCode,
        invite_link: `/pages/login/invite?code=${inviteCode}&role=${role}`
    });
});

app.get('/api/goods/search', auth(), async (req, res) => {
    const keyword = (req.query.keyword || '').trim();
    const like = `%${keyword}%`;
    const [rows] = await pool.query(
        `SELECT g.*,
              COALESCE(SUM(s.current_quantity), 0) AS total_quantity,
              GROUP_CONCAT(DISTINCT s.location ORDER BY s.location SEPARATOR ', ') AS locations
     FROM goods g
     LEFT JOIN stocks s ON s.goods_id = g.goods_id AND s.tenant_id = g.tenant_id
     WHERE g.tenant_id = ?
       AND g.is_deleted = 0
       AND (? = '' OR g.name LIKE ? OR g.item_number LIKE ? OR g.english_name LIKE ?)
     GROUP BY g.goods_id
     ORDER BY g.goods_id DESC
     LIMIT 100`,
        [req.user.tenant_id, keyword, like, like, like]
    );
    ok(res, rows);
});

app.post('/api/purchase/submit', auth(), requireRole(['tenant_admin', 'regular_user']), async (req, res) => {
    const body = req.body || {};
    await pool.query(
        `INSERT INTO purchase_requests
     (tenant_id, applicant_id, name, english_name, manufacturer, item_number, specification, quantity, location, sales_contact, remark, status, created_at, updated_at, is_deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW(), NOW(), 0)`,
        [
            req.user.tenant_id,
            req.user.user_id,
            body.name,
            body.english_name || null,
            body.manufacturer || null,
            body.item_number || null,
            body.specification || null,
            body.quantity || null,
            body.location || null,
            body.sales_contact || null,
            body.remark || null
        ]
    );
    ok(res, null, '提交成功');
});

app.get('/api/purchase/my-list', auth(), async (req, res) => {
    const pageNo = Number(req.query.pageNo || 1);
    const pageSize = Number(req.query.pageSize || 10);
    const offset = (pageNo - 1) * pageSize;

    let sql =
        `SELECT pr.*, u.real_name
     FROM purchase_requests pr
     LEFT JOIN users u ON u.user_id = pr.applicant_id
     WHERE pr.tenant_id = ? AND pr.is_deleted = 0`;
    const params = [req.user.tenant_id];

    if (req.user.role === 'regular_user') {
        sql += ' AND pr.applicant_id = ?';
        params.push(req.user.user_id);
    }

    sql += ' ORDER BY pr.request_id DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);

    const [rows] = await pool.query(sql, params);
    ok(res, rows);
});

app.post('/api/purchase/approve', auth(), requireRole(['tenant_admin']), async (req, res) => {
    const { request_id, status, reject_reason, tracking_number } = req.body || {};
    if (!request_id || !['approved', 'rejected'].includes(status)) return fail(res, '参数错误');
    if (status === 'approved' && !tracking_number) return fail(res, '批准必须填写运单号');
    if (status === 'rejected' && !reject_reason) return fail(res, '驳回必须填写理由');

    await pool.query(
        `UPDATE purchase_requests
     SET status = ?, reject_reason = ?, tracking_number = ?, approver_id = ?, purchase_at = NOW(), updated_at = NOW()
     WHERE request_id = ? AND tenant_id = ? AND is_deleted = 0`,
        [status, reject_reason || null, tracking_number || null, req.user.user_id, request_id, req.user.tenant_id]
    );
    ok(res, null, '审批完成');
});

app.post('/api/inbound/manual', auth(), requireRole(['tenant_admin']), async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const body = req.body || {};
        if (!body.name || !body.quantity_in || !body.location) return fail(res, '参数不完整');

        await conn.beginTransaction();

        let goodsId = body.goods_id;
        if (!goodsId) {
            const [found] = await conn.query(
                `SELECT goods_id FROM goods
         WHERE tenant_id = ? AND name = ? AND IFNULL(item_number, '') = IFNULL(?, '') AND is_deleted = 0
         LIMIT 1`,
                [req.user.tenant_id, body.name, body.item_number || null]
            );
            if (found.length) {
                goodsId = found[0].goods_id;
            } else {
                const [gRes] = await conn.query(
                    `INSERT INTO goods
           (tenant_id, name, english_name, abbreviation, manufacturer, item_number, specification, category, created_by, created_at, updated_at, is_deleted)
           VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, NOW(), NOW(), 0)`,
                    [
                        req.user.tenant_id,
                        body.name,
                        body.english_name || null,
                        body.abbreviation || null,
                        body.manufacturer || null,
                        body.item_number || null,
                        body.specification || null,
                        req.user.user_id
                    ]
                );
                goodsId = gRes.insertId;
            }
        }

        await conn.query(
            `INSERT INTO inbound_records
       (tenant_id, goods_id, quantity_in, location, operator_id, source_type, source_id, remark, created_at)
       VALUES (?, ?, ?, ?, ?, 'manual', NULL, ?, NOW())`,
            [req.user.tenant_id, goodsId, body.quantity_in, body.location, req.user.user_id, body.remark || null]
        );

        await conn.query(
            `INSERT INTO stocks (goods_id, tenant_id, location, current_quantity, updated_at)
       VALUES (?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE current_quantity = current_quantity + VALUES(current_quantity), updated_at = NOW()`,
            [goodsId, req.user.tenant_id, body.location, body.quantity_in]
        );

        await conn.commit();
        ok(res, null, '入库成功，库存已更新');
    } catch (e) {
        await conn.rollback();
        fail(res, e.message, 500);
    } finally {
        conn.release();
    }
});

app.post('/api/outbound/manual', auth(), requireRole(['tenant_admin']), async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const body = req.body || {};
        if (!body.goods_id || !body.quantity_out || !body.location || !body.recipient) {
            return fail(res, '参数不完整');
        }

        await conn.beginTransaction();

        const [stockRows] = await conn.query(
            `SELECT * FROM stocks WHERE goods_id = ? AND tenant_id = ? AND location = ? FOR UPDATE`,
            [body.goods_id, req.user.tenant_id, body.location]
        );
        if (!stockRows.length) {
            await conn.rollback();
            return fail(res, '未找到库存');
        }

        const currentQty = Number(stockRows[0].current_quantity);
        const outQty = Number(body.quantity_out);
        if (currentQty < outQty) {
            await conn.rollback();
            return fail(res, '库存不足');
        }

        const remaining = currentQty - outQty;

        await conn.query(
            `INSERT INTO outbound_records
       (tenant_id, goods_id, quantity_out, location, recipient, recipient_phone, operator_id, remark, remaining_snapshot, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                req.user.tenant_id,
                body.goods_id,
                outQty,
                body.location,
                body.recipient,
                body.recipient_phone || null,
                req.user.user_id,
                body.remark || null,
                remaining
            ]
        );

        await conn.query(`UPDATE stocks SET current_quantity = ?, updated_at = NOW() WHERE stock_id = ?`, [remaining, stockRows[0].stock_id]);

        await conn.commit();
        ok(res, null, '出库成功');
    } catch (e) {
        await conn.rollback();
        fail(res, e.message, 500);
    } finally {
        conn.release();
    }
});

app.get('/api/stock/list', auth(), async (req, res) => {
    const { goods_id } = req.query;
    let sql = `SELECT stock_id, goods_id, tenant_id, location, current_quantity, updated_at FROM stocks WHERE tenant_id = ?`;
    const params = [req.user.tenant_id];
    if (goods_id) {
        sql += ' AND goods_id = ?';
        params.push(goods_id);
    }
    sql += ' ORDER BY updated_at DESC';
    const [rows] = await pool.query(sql, params);
    ok(res, rows);
});

app.use((req, res) => fail(res, '接口不存在', 404));

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
    try {
        const conn = await pool.getConnection();
        conn.release();
        const server = app.listen(PORT, () => {
            console.log(`API server is running at http://localhost:${PORT}`);
        });
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                console.error(`Port ${PORT} is already in use. Stop the existing process or change PORT in server/.env.`);
                process.exit(1);
            }
            console.error(error.message);
            process.exit(1);
        });
    } catch (err) {
        console.error('MySQL connection failed. Please check server/.env settings.');
        console.error(`DB_HOST=${process.env.DB_HOST || '127.0.0.1'} DB_PORT=${process.env.DB_PORT || '3306'} DB_USER=${process.env.DB_USER || 'root'} DB_NAME=${process.env.DB_NAME || 'pharma_ware'}`);
        console.error(err.message);
        process.exit(1);
    }
}

startServer();

app.post('/api/user/update-profile', auth(), async (req, res) => {
    const { real_name } = req.body || {};
    if (!real_name) return fail(res, '昵称不能为空');

    await pool.query(
        `UPDATE users SET real_name = ?, updated_at = NOW() WHERE user_id = ?`,
        [real_name, req.user.user_id]
    );
    ok(res, null, '修改成功');
});
