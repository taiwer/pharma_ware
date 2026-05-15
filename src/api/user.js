import { request } from '@/utils/request';

export const userListApi = () => request({ url: '/api/user/list' });
