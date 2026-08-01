CREATE DATABASE IF NOT EXISTS pharma_ware DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pharma_ware;

CREATE TABLE IF NOT EXISTS tenants (
  tenant_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_name VARCHAR(100) NOT NULL,
  contact_phone VARCHAR(20),
  status TINYINT NOT NULL DEFAULT 1,
  created_by BIGINT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NULL,
  openid VARCHAR(80) NULL,             -- 可为 NULL，允许切换绑定账号
  phone VARCHAR(20),
  real_name VARCHAR(50),
  role ENUM('super_admin', 'tenant_admin', 'regular_user') NOT NULL,
  avatar_url VARCHAR(255),
  status TINYINT NOT NULL DEFAULT 1,
  bind_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT NOT NULL DEFAULT 0,
  UNIQUE KEY uk_openid (openid),
  KEY idx_users_tenant (tenant_id)
);

CREATE TABLE IF NOT EXISTS invite_codes (
  code_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NULL,
  role ENUM('super_admin', 'tenant_admin', 'regular_user') NOT NULL,
  invite_code VARCHAR(64) NOT NULL,
  expire_at DATETIME,
  used_by BIGINT,
  created_by BIGINT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_invite_code (invite_code),
  KEY idx_invite_tenant (tenant_id)
);

CREATE TABLE IF NOT EXISTS goods (
  goods_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  english_name VARCHAR(100),
  abbreviation VARCHAR(50),
  manufacturer VARCHAR(100),
  item_number VARCHAR(100),
  specification VARCHAR(100),
  category VARCHAR(50),
  created_by BIGINT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT NOT NULL DEFAULT 0,
  KEY idx_goods_tenant (tenant_id),
  KEY idx_goods_name (name)
);

CREATE TABLE IF NOT EXISTS stocks (
  stock_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  goods_id BIGINT NOT NULL,
  tenant_id BIGINT NOT NULL,
  location VARCHAR(100) NOT NULL,
  current_quantity DECIMAL(18,2) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_goods_location (goods_id, location),
  KEY idx_stocks_tenant (tenant_id)
);

CREATE TABLE IF NOT EXISTS purchase_requests (
  request_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NOT NULL,
  applicant_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  english_name VARCHAR(100),
  manufacturer VARCHAR(100),
  item_number VARCHAR(100),
  specification VARCHAR(100),
  quantity DECIMAL(18,2),
  location VARCHAR(100),
  sales_contact VARCHAR(100),
  remark TEXT,
  status ENUM('pending', 'approved', 'rejected', 'purchased', 'received', 'completed') NOT NULL DEFAULT 'pending',
  reject_reason VARCHAR(255),
  approver_id BIGINT,
  purchase_at DATETIME,
  tracking_number VARCHAR(100),
  buyer_id BIGINT,
  confirm_at DATETIME,
  confirmer_id BIGINT,
  supplement_info TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT NOT NULL DEFAULT 0,
  KEY idx_purchase_tenant (tenant_id),
  KEY idx_purchase_applicant (applicant_id)
);

CREATE TABLE IF NOT EXISTS inbound_records (
  inbound_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NOT NULL,
  goods_id BIGINT NOT NULL,
  quantity_in DECIMAL(18,2) NOT NULL,
  location VARCHAR(100) NOT NULL,
  operator_id BIGINT,
  source_type ENUM('manual', 'from_purchase') NOT NULL DEFAULT 'manual',
  source_id BIGINT,
  remark TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_inbound_tenant (tenant_id)
);

CREATE TABLE IF NOT EXISTS outbound_records (
  outbound_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tenant_id BIGINT NOT NULL,
  goods_id BIGINT NOT NULL,
  quantity_out DECIMAL(18,2) NOT NULL,
  location VARCHAR(100) NOT NULL,
  recipient VARCHAR(50) NOT NULL,
  recipient_phone VARCHAR(20),
  operator_id BIGINT,
  remark TEXT,
  remaining_snapshot DECIMAL(18,2),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_outbound_tenant (tenant_id)
);
