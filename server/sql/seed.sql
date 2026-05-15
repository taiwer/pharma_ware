USE pharma_ware;

INSERT INTO users (
  tenant_id,
  openid,
  phone,
  real_name,
  role,
  avatar_url,
  status,
  bind_at,
  created_at,
  updated_at,
  is_deleted
)
VALUES (
  NULL,
  'super_admin_openid',
  '13800000000',
  '超级管理员',
  'super_admin',
  '',
  1,
  NOW(),
  NOW(),
  NOW(),
  0
)
ON DUPLICATE KEY UPDATE real_name = VALUES(real_name), role = VALUES(role), status = 1;

INSERT INTO invite_codes (
  tenant_id,
  role,
  invite_code,
  expire_at,
  used_by,
  created_by,
  created_at
)
VALUES (
  NULL,
  'super_admin',
  'SUPERADMIN2026',
  DATE_ADD(NOW(), INTERVAL 3650 DAY),
  NULL,
  1,
  NOW()
)
ON DUPLICATE KEY UPDATE expire_at = VALUES(expire_at);
