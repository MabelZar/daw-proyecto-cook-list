import { apiClient } from './apiClient';

export function getIngredients() {
  return apiClient.get('/ingredients/find-all').then((res) => res.data);
}

export function findIngredientsByName(name) {
  return apiClient
    .get('/ingredients/find-by-name', { params: { name } })
    .then((res) => res.data);
}

export function createIngredient(payload) {
  return apiClient.post('/ingredients/create', payload).then((res) => res.data);
}

export function updateIngredient(id, payload) {
  return apiClient.put(`/ingredients/update/${id}`, payload).then((res) => res.data);
}

export function deleteIngredient(id) {
  return apiClient.delete(`/ingredients/delete/${id}`).then((res) => res.data);
}
