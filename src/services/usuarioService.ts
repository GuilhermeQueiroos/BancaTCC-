import type { Usuario, NovoUsuario } from '../models/Usuario';
import { request } from './api';

export const usuarioService = {
  listar: () => request<Usuario[]>('/usuarios'),

  buscarPorId: (id: number) => request<Usuario>(`/usuarios/${id}`),

  criar: (dados: NovoUsuario) =>
    request<Usuario>('/usuarios', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Usuario>) =>
    request<Usuario>(`/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/usuarios/${id}`, { method: 'DELETE' }),

  autenticar: async (email: string, senha: string): Promise<Usuario | null> => {
    const consulta = `email=${encodeURIComponent(email)}&senha=${encodeURIComponent(senha)}`;
    const usuarios = await request<Usuario[]>(`/usuarios?${consulta}`);
    return usuarios.at(0) ?? null;
  },
};
