import type { Aluno, AlunoComUsuario, NovoAluno } from '../models/Aluno';
import { request } from './api';

export const alunoService = {
  listar: () => request<Aluno[]>('/alunos'),

  buscarPorId: (id: number) => request<Aluno>(`/alunos/${id}`),

  criar: (dados: NovoAluno) =>
    request<Aluno>('/alunos', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Aluno>) =>
    request<Aluno>(`/alunos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/alunos/${id}`, { method: 'DELETE' }),

  buscarPorUsuario: async (usuarioId: number): Promise<Aluno | null> => {
    const alunos = await request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`);
    return alunos.at(0) ?? null;
  },

  listarComUsuario: () => request<AlunoComUsuario[]>('/alunos?_expand=usuario&_expand=curso'),
};
