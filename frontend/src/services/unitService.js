import { apiClient } from './apiClient';

// Catalogo de solo lectura: no hay CRUD de unidades
export function getUnits() {
  return apiClient.get('/units/find-all').then((res) => res.data);
}
