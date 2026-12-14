import { apiClient } from './apiClient';

export function getCategories() {
  return apiClient.get('/categories/find-all').then((res) => res.data);
}

export function createCategory(payload) {
  return apiClient.post('/categories/create', payload).then((res) => res.data);
}

export function updateCategory(id, payload) {
  return apiClient.put(`/categories/update/${id}`, payload).then((res) => res.data);
}

export function deleteCategory(id) {
  return apiClient.delete(`/categories/delete/${id}`).then((res) => res.data);
}
