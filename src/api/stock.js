import { request } from '@/utils/request';

export const stockListApi = (data = {}) => request({ url: '/api/stock/list', data });
