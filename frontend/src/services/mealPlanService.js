import { apiClient } from './apiClient';

// Calcula la lista de la compra en el servidor a partir del menú planificado.
// Payload: [{ date: 'YYYY-MM-DD', recipeId: N }]
export function calculateShoppingList(mealPlan) {
  return apiClient
    .post('/recipes/calculate-shopping-list', mealPlan)
    .then((res) => res.data);
}
