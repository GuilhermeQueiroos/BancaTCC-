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

export interface FormularioCoordenador {
  nome: string;
  email: string;
  senha: string;
}

export type CampoFormularioCoordenador = keyof FormularioCoordenador;

export type ErrosFormularioCoordenador = Partial<Record<CampoFormularioCoordenador, string>>;

export const formularioCoordenadorVazio: FormularioCoordenador = { nome: '', email: '', senha: '' };

export const formularioDoCoordenador = (coordenador: Usuario): FormularioCoordenador => ({
  nome: coordenador.nome,
  email: coordenador.email,
  senha: '',
});

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validarCoordenador = (
  formulario: FormularioCoordenador,
  usuarios: Usuario[],
  editandoId: number | null,
): ErrosFormularioCoordenador => {
  const erros: ErrosFormularioCoordenador = {};
  const outros = usuarios.filter((usuario) => usuario.id !== editandoId);
  const email = formulario.email.trim().toLowerCase();

  if (formulario.nome.trim().length < 3) {
    erros.nome = 'Informe o nome completo';
  }

  if (!EMAIL_VALIDO.test(email)) {
    erros.email = 'Informe um e-mail válido';
  } else if (outros.some((usuario) => usuario.email.toLowerCase() === email)) {
    erros.email = 'Já existe um usuário com este e-mail';
  }

  if (editandoId === null && formulario.senha.length < 3) {
    erros.senha = 'A senha deve ter pelo menos 3 caracteres';
  } else if (formulario.senha !== '' && formulario.senha.length < 3) {
    erros.senha = 'A nova senha deve ter pelo menos 3 caracteres';
  }

  return erros;
};
