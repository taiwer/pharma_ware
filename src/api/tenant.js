import { request } from '@/utils/request';

export const tenantListApi = () => request({ url: '/api/tenant/list' });
export const tenantCreateApi = (data) => request({ url: '/api/tenant/create', method: 'POST', data });
export const tenantUpdateApi = (data) => request({ url: '/api/tenant/update', method: 'POST', data });
export const tenantDeleteApi = (data) => request({ url: '/api/tenant/delete', method: 'POST', data });
