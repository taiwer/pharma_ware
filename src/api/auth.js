import { request } from '@/utils/request';

export const loginApi = (data) => request({ url: '/api/auth/login', method: 'POST', data });
export const bindApi = (data) => request({ url: '/api/auth/bind', method: 'POST', data });
export const checkPhoneApi = (data) => request({ url: '/api/auth/check-phone', method: 'POST', data });
