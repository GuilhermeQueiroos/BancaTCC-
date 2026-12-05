import type { Curso } from './Curso';
import type { Usuario } from './Usuario';

export interface Aluno {
  id: number;
  usuarioId: number;
  cursoId: number;
  matricula: string;
}

export interface AlunoComUsuario extends Aluno {
  usuario: Usuario;
  curso: Curso;
}

export type NovoAluno = Omit<Aluno, 'id'>;

export interface FormularioAluno {
  nome: string;
  email: string;
  senha: string;
  matricula: string;
  cursoId: string;
}

export type CampoFormularioAluno = keyof FormularioAluno;

export type ErrosFormularioAluno = Partial<Record<CampoFormularioAluno, string>>;

export const formularioAlunoVazio: FormularioAluno = {
  nome: '',
  email: '',
  senha: '',
  matricula: '',
  cursoId: '',
};

export const formularioDoAluno = (aluno: AlunoComUsuario): FormularioAluno => ({
  nome: aluno.usuario.nome,
  email: aluno.usuario.email,
  senha: '',
  matricula: aluno.matricula,
  cursoId: String(aluno.cursoId),
});

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validarAluno = (
  formulario: FormularioAluno,
  existentes: AlunoComUsuario[],
  editandoId: number | null,
): ErrosFormularioAluno => {
  const erros: ErrosFormularioAluno = {};
  const outros = existentes.filter((aluno) => aluno.id !== editandoId);
  const email = formulario.email.trim().toLowerCase();
  const matricula = formulario.matricula.trim();

  if (formulario.nome.trim().length < 3) {
    erros.nome = 'Informe o nome completo';
  }

  if (!EMAIL_VALIDO.test(email)) {
    erros.email = 'Informe um e-mail válido';
  } else if (outros.some((aluno) => aluno.usuario.email.toLowerCase() === email)) {
    erros.email = 'Já existe um usuário com este e-mail';
  }

  if (editandoId === null && formulario.senha.length < 3) {
    erros.senha = 'A senha deve ter pelo menos 3 caracteres';
  } else if (formulario.senha !== '' && formulario.senha.length < 3) {
    erros.senha = 'A nova senha deve ter pelo menos 3 caracteres';
  }

  if (!matricula) {
    erros.matricula = 'Informe a matrícula';
  } else if (outros.some((aluno) => aluno.matricula === matricula)) {
    erros.matricula = 'Já existe um aluno com esta matrícula';
  }

  if (!formulario.cursoId) {
    erros.cursoId = 'Escolha o curso';
  }

  return erros;
};
