let API_BASE_URL = '';

// #ifdef H5
// H5 uses Vite proxy: api files already have full /api/... paths, base is empty
API_BASE_URL = '';
// #endif

// #ifdef MP-WEIXIN
// In production, call wx.setStorageSync('api_base_url', 'https://your-domain.com') at startup.
// Defaults to localhost for local development in WeChat DevTools.
API_BASE_URL = 'http://8.153.93.25:13000';
// uni.getStorageSync('api_base_url') || 'http://8.153.93.25:13000';
// #endif

export { API_BASE_URL };

export const ROLES = {
    SUPER_ADMIN: 'super_admin',
    TENANT_ADMIN: 'tenant_admin',
    REGULAR_USER: 'regular_user'
};

export const ROLE_TEXT = {
    super_admin: '超级管理员',
    tenant_admin: '租户管理员',
    regular_user: '普通用户'
};

export const STATUS_TEXT = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已驳回',
    purchased: '已采购',
    received: '已收货',
    completed: '已完成'
};
