import { request } from '@/utils/request';

export const purchaseSubmitApi = (data) => request({ url: '/api/purchase/submit', method: 'POST', data });
export const purchaseMyListApi = (data = {}) => request({ url: '/api/purchase/my-list', data });
export const purchaseApproveApi = (data) => request({ url: '/api/purchase/approve', method: 'POST', data });
