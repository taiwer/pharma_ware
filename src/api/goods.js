import { request } from '@/utils/request';

export const goodsSearchApi = (keyword = '') =>
    request({ url: '/api/goods/search', data: { keyword } });
