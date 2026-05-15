import { request } from '@/utils/request';

export const inboundManualApi = (data) => request({ url: '/api/inbound/manual', method: 'POST', data });
