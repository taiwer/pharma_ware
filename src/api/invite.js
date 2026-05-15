import { request } from '@/utils/request';

export const inviteGenerateApi = (data) => request({ url: '/api/invite/generate', method: 'POST', data });
