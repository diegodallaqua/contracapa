import { http } from '@/shared/api/http-client';

export const deleteAccount = () => http.delete('/users/me');
