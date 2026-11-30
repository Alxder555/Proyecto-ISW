import { apiFetch } from './apiFetch';

export function listarOperadores() {
  return apiFetch('/operadores');
}