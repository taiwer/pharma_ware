import { request } from '@/utils/request';

export const tenantListApi = () => request({ url: '/api/tenant/list' });
export const tenantCreateApi = (data) => request({ url: '/api/tenant/create', method: 'POST', data });
