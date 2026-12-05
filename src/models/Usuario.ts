import { z } from 'zod';

export const perfisUsuario = ['ALUNO', 'PROFESSOR', 'COORDENADOR'] as const;

export type PerfilUsuario = (typeof perfisUsuario)[number];

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
  ativo: boolean;
  criadoEm: string;
}

export type NovoUsuario = Omit<Usuario, 'id'>;

export type UsuarioSessao = Omit<Usuario, 'senha'>;

export const rotuloPerfil: Record<PerfilUsuario, string> = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  COORDENADOR: 'Coordenador',
};

export const usuarioSessaoSchema = z.object({
  id: z.number(),
  nome: z.string(),
  email: z.string(),
  perfil: z.enum(perfisUsuario),
  ativo: z.boolean(),
  criadoEm: z.string(),
});

export const rotaInicialPorPerfil = (perfil: PerfilUsuario): string => {
  switch (perfil) {
    case 'ALUNO':
      return '/painel-aluno';
    case 'PROFESSOR':
      return '/painel-professor';
    case 'COORDENADOR':
      return '/painel-coordenador';
  }
};
