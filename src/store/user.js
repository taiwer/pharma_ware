import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
    state: () => ({
        token: uni.getStorageSync('token') || '',
        userInfo: uni.getStorageSync('userInfo') || null,
        tenantInfo: uni.getStorageSync('tenantInfo') || null,
        currentRole: uni.getStorageSync('currentRole') || '',
        openid: uni.getStorageSync('openid') || ''
    }),
    actions: {
        setSession(payload) {
            this.token = payload.token || '';
            this.userInfo = payload.userInfo || null;
            this.tenantInfo = payload.tenantInfo || null;
            this.currentRole = payload.currentRole || '';
            this.openid = payload.openid || '';

            uni.setStorageSync('token', this.token);
            uni.setStorageSync('userInfo', this.userInfo || '');
            uni.setStorageSync('tenantInfo', this.tenantInfo || '');
            uni.setStorageSync('currentRole', this.currentRole || '');
            uni.setStorageSync('openid', this.openid || '');
        },
        clearSession() {
            this.token = '';
            this.userInfo = null;
            this.tenantInfo = null;
            this.currentRole = '';
            uni.removeStorageSync('token');
            uni.removeStorageSync('userInfo');
            uni.removeStorageSync('tenantInfo');
            uni.removeStorageSync('currentRole');
        }
    }
});
