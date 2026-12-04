import type { PeriodoLetivo, NovoPeriodoLetivo } from '../models/PeriodoLetivo';
import { request } from './api';

export const periodoLetivoService = {
  listar: () => request<PeriodoLetivo[]>('/periodos'),

  buscarPorId: (id: number) => request<PeriodoLetivo>(`/periodos/${id}`),

  criar: (dados: NovoPeriodoLetivo) =>
    request<PeriodoLetivo>('/periodos', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<PeriodoLetivo>) =>
    request<PeriodoLetivo>(`/periodos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/periodos/${id}`, { method: 'DELETE' }),
};
