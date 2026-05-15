import { request } from '@/utils/request';

export const outboundManualApi = (data) => request({ url: '/api/outbound/manual', method: 'POST', data });
