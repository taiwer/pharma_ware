import { API_BASE_URL } from './constants';
import { useUserStore } from '@/store/user';

export const request = (options) => {
    const store = useUserStore();
    const tenantId = store.tenantInfo?.tenant_id;
    const data = options.data || {};

    if (tenantId && !('tenant_id' in data)) {
        data.tenant_id = tenantId;
    }

    return new Promise((resolve, reject) => {
        uni.request({
            url: `${API_BASE_URL}${options.url}`,
            method: options.method || 'GET',
            data,
            header: {
                Authorization: store.token ? `Bearer ${store.token}` : '',
                ...options.header
            },
            success: (res) => {
                const payload = res.data || {};
                if (res.statusCode === 401) {
                    store.clearSession();
                    uni.redirectTo({ url: '/pages/login/bind' });
                    reject(payload);
                    return;
                }
                if (payload.success) {
                    resolve(payload.data);
                } else {
                    uni.showToast({ title: payload.message || '请求失败', icon: 'none' });
                    reject(payload);
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络异常，请检查后端服务', icon: 'none' });
                reject(err);
            }
        });
    });
};
