# pharma_ware — 医药仓库管理小程序

UniApp 前端 + Node.js/Express 后端 + MySQL 8 多租户仓库管理系统，支持微信小程序及 H5。

---

## 目录结构

```
pharma_ware/
├── src/                  # UniApp 前端源码
│   ├── pages/            # 页面
│   ├── api/              # 接口封装
│   ├── store/            # Pinia 状态管理
│   ├── utils/            # 工具函数（request / guards / session / constants）
│   └── static/           # 静态资源（tabbar 图标等）
├── server/               # Express 后端
│   ├── app.js            # 主入口
│   ├── .env              # 环境变量（不提交 git）
│   ├── middleware/       # 中间件
│   └── sql/
│       ├── schema.sql    # 建表语句
│       └── seed.sql      # 初始数据
├── vite.config.js        # Vite 配置（含 /api 代理）
├── package.json          # 前端依赖 & scripts
└── gen_icons.py          # TabBar 图标生成脚本
```

---

## 环境要求

| 工具 | 版本建议 |
|------|---------|
| Node.js | ≥ 18 |
| MySQL | 8.x |
| Python | ≥ 3.8（仅重新生成图标时需要）|

---

## 一、数据库初始化

```bash
# 登录 MySQL
mysql -u root -p

# 执行建表 + 初始数据
source /path/to/pharma_ware/server/sql/schema.sql
source /path/to/pharma_ware/server/sql/seed.sql
```

数据库名：`pharma_ware`

seed.sql 会创建一个超级管理员账号，可在文件内查看默认手机号。

---

## 二、后端启动

### 安装依赖

```bash
cd server
npm install
```

### 配置环境变量

编辑 `server/.env`：

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pharma_ware

JWT_SECRET=your_jwt_secret

WX_APPID=your_weixin_appid
WX_SECRET=your_weixin_secret

# H5 调试时开启 mock 登录（无需真实微信授权）
WX_LOGIN_MOCK=true

PORT=3000
```

### 启动后端（开发模式）

```bash
# 从项目根目录
npm run dev:server

# 或在 server/ 目录下
cd server && node app.js
```

后端监听：`http://127.0.0.1:3000`

---

## 三、前端启动

### 安装依赖

```bash
# 在项目根目录
npm install
```

### H5 开发调试

```bash
npm run dev:h5
```

浏览器访问：`http://localhost:5174`

Vite 已配置 `/api` → `http://127.0.0.1:3000` 的代理，H5 模式下无需跨域配置。

### 微信小程序开发调试

```bash
npm run dev:mp-weixin
```

产物输出到 `dist/dev/mp-weixin/`，使用微信开发者工具导入该目录调试。

---

## 四、构建生产包

```bash
# 构建 H5
npm run build:h5

# 构建微信小程序
npm run build:mp-weixin
```

产物分别输出至 `dist/build/h5/` 和 `dist/build/mp-weixin/`。

---

## 五、同时启动前后端（推荐开发方式）

打开两个终端分别运行：

```bash
# 终端 1 — 后端
npm run dev:server

# 终端 2 — 前端（H5）
npm run dev:h5
```

---

## 六、重新生成 TabBar 图标

图标由 `gen_icons.py` 用纯 Python 生成，无需额外依赖：

```bash
python3 gen_icons.py
```

生成 8 个 PNG 文件（81×81 px，RGBA）到 `src/static/`：

| 文件 | 说明 |
|------|------|
| `tab-home.png` / `tab-home-active.png` | 首页（非选中 / 选中） |
| `tab-mall.png` / `tab-mall-active.png` | 商城 |
| `tab-consult.png` / `tab-consult-active.png` | 咨询 |
| `tab-profile.png` / `tab-profile-active.png` | 我的 |

修改颜色只需改 `gen_icons.py` 末尾的：

```python
NORMAL_COLOR = '#8C8C9E'   # 非选中色
ACTIVE_COLOR = '#007AFF'   # 选中色（与 pages.json selectedColor 一致）
```

---

## 七、常用 API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录（传 `code` 或 `openid`）|
| POST | `/api/auth/bind` | 绑定手机号 / 注册 |
| POST | `/api/auth/check-phone` | 检查手机号是否已注册 |
| GET | `/api/goods/search` | 搜索商品（含库存） |
| GET | `/api/stock` | 库存列表 |
| POST | `/api/inbound` | 入库登记 |
| POST | `/api/outbound` | 出库登记 |
| GET/POST | `/api/purchase` | 采购申请列表 / 新建 |
| PUT | `/api/purchase/:id/approve` | 审批采购申请 |
| GET/POST | `/api/tenant` | 租户管理（超管） |
| GET/POST | `/api/user` | 用户管理 |

所有接口（除登录/绑定外）需在 Header 携带：

```
Authorization: Bearer <token>
```
