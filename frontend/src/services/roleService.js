import { apiClient } from './apiClient';

export function getRoles() {
  return apiClient.get('/roles/find-all').then((res) => res.data);
}
