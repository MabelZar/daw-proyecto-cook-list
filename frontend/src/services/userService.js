import { apiClient } from './apiClient';

export function getUsers() {
  return apiClient.get('/users/find-all').then((res) => res.data);
}

export function findUsersByName(name) {
  return apiClient
    .get('/users/find-by-name', { params: { name } })
    .then((res) => res.data);
}

export function getUserById(id) {
  return apiClient
    .get('/users/find-by-id', { params: { id } })
    .then((res) => res.data);
}

// Alta de usuario por administrador: incluye rol
export function createUser(payload) {
  return apiClient.post('/users/create', payload).then((res) => res.data);
}

// Solo se actualizan nombre, familySize y birthDate
export function updateUser(id, payload) {
  return apiClient.put(`/users/update/${id}`, payload).then((res) => res.data);
}

// Borrado logico: marca el usuario como inactivo
export function deactivateUser(id) {
  return apiClient.delete(`/users/deactivate/${id}`).then((res) => res.data);
}
