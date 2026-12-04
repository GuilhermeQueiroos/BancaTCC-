import type {
  DisponibilidadeProfessor,
  NovaDisponibilidadeProfessor,
} from '../models/DisponibilidadeProfessor';
import { request } from './api';

export const disponibilidadeProfessorService = {
  listar: () => request<DisponibilidadeProfessor[]>('/disponibilidades'),

  buscarPorId: (id: number) => request<DisponibilidadeProfessor>(`/disponibilidades/${id}`),

  criar: (dados: NovaDisponibilidadeProfessor) =>
    request<DisponibilidadeProfessor>('/disponibilidades', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  atualizar: (id: number, dados: Partial<DisponibilidadeProfessor>) =>
    request<DisponibilidadeProfessor>(`/disponibilidades/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dados),
    }),

  excluir: (id: number) => request<void>(`/disponibilidades/${id}`, { method: 'DELETE' }),

  listarPorProfessor: (professorId: number) =>
    request<DisponibilidadeProfessor[]>(
      `/disponibilidades?professorId=${professorId}&_sort=inicio&_order=asc`,
    ),
};
