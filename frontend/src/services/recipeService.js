import { apiClient } from './apiClient';

// Recetas visibles para el usuario autenticado (propias + publicas)
export function getRecipesForUser() {
  return apiClient.get('/recipes/find-all-for-user').then((res) => res.data);
}

export function findRecipesByName(name) {
  return apiClient
    .get('/recipes/find-by-name-for-user', { params: { name } })
    .then((res) => res.data);
}

// Detalle con lineas de ingredientes (entidad M:N con atributo quantity)
export function getRecipeById(id) {
  return apiClient
    .get('/recipes/find-by-id-for-user', { params: { id } })
    .then((res) => res.data);
}

export function createRecipe(payload) {
  return apiClient.post('/recipes/create-for-user', payload).then((res) => res.data);
}

export function updateRecipe(id, payload) {
  return apiClient.put(`/recipes/update-for-user/${id}`, payload).then((res) => res.data);
}

export function deleteRecipe(id) {
  return apiClient.delete(`/recipes/delete-for-user/${id}`).then((res) => res.data);
}

// Catalogos para el formulario
export function getCategories() {
  return apiClient.get('/categories/find-all').then((res) => res.data);
}

export function getIngredients() {
  return apiClient.get('/ingredients/find-all').then((res) => res.data);
}
