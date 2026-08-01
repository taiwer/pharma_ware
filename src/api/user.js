import { request } from '@/utils/request';

export const userListApi = (data) => request({ url: '/api/user/list', data });
export const userUpdateApi = (data) => request({ url: '/api/user/update', method: 'POST', data });
export const userDeleteApi = (data) => request({ url: '/api/user/delete', method: 'POST', data });
export const userUpdateProfileApi = (data) => request({ url: '/api/user/update-profile', method: 'POST', data });
