import type { Usuario } from './Usuario';

export type TitulacaoProfessor = 'ESPECIALISTA' | 'MESTRE' | 'DOUTOR';

export const titulacoesProfessor: TitulacaoProfessor[] = ['ESPECIALISTA', 'MESTRE', 'DOUTOR'];

export const rotuloTitulacaoProfessor: Record<TitulacaoProfessor, string> = {
  ESPECIALISTA: 'Especialista',
  MESTRE: 'Mestre',
  DOUTOR: 'Doutor',
};

export interface Professor {
  id: number;
  usuarioId: number;
  siape: string;
  titulacao: TitulacaoProfessor;
  areaAtuacao: string;
  externo: boolean;
  instituicaoOrigem?: string;
}

export interface ProfessorComUsuario extends Professor {
  usuario: Usuario;
}

export type NovoProfessor = Omit<Professor, 'id'>;

export interface FormularioProfessor {
  nome: string;
  email: string;
  senha: string;
  siape: string;
  titulacao: string;
  areaAtuacao: string;
  externo: boolean;
  instituicaoOrigem: string;
}

export type CampoTextoFormularioProfessor = Exclude<keyof FormularioProfessor, 'externo'>;

export type ErrosFormularioProfessor = Partial<Record<CampoTextoFormularioProfessor, string>>;

export const formularioProfessorVazio: FormularioProfessor = {
  nome: '',
  email: '',
  senha: '',
  siape: '',
  titulacao: '',
  areaAtuacao: '',
  externo: false,
  instituicaoOrigem: '',
};

export const formularioDoProfessor = (professor: ProfessorComUsuario): FormularioProfessor => ({
  nome: professor.usuario.nome,
  email: professor.usuario.email,
  senha: '',
  siape: professor.siape,
  titulacao: professor.titulacao,
  areaAtuacao: professor.areaAtuacao,
  externo: professor.externo,
  instituicaoOrigem: professor.instituicaoOrigem ?? '',
});

export const encontrarTitulacao = (texto: string): TitulacaoProfessor | undefined =>
  titulacoesProfessor.find((titulacao) => titulacao === texto);

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validarProfessor = (
  formulario: FormularioProfessor,
  existentes: ProfessorComUsuario[],
  editandoId: number | null,
): ErrosFormularioProfessor => {
  const erros: ErrosFormularioProfessor = {};
  const outros = existentes.filter((professor) => professor.id !== editandoId);
  const email = formulario.email.trim().toLowerCase();
  const siape = formulario.siape.trim();

  if (formulario.nome.trim().length < 3) {
    erros.nome = 'Informe o nome completo';
  }

  if (!EMAIL_VALIDO.test(email)) {
    erros.email = 'Informe um e-mail válido';
  } else if (outros.some((professor) => professor.usuario.email.toLowerCase() === email)) {
    erros.email = 'Já existe um usuário com este e-mail';
  }

  if (editandoId === null && formulario.senha.length < 3) {
    erros.senha = 'A senha deve ter pelo menos 3 caracteres';
  } else if (formulario.senha !== '' && formulario.senha.length < 3) {
    erros.senha = 'A nova senha deve ter pelo menos 3 caracteres';
  }

  if (!siape) {
    erros.siape = 'Informe o SIAPE';
  } else if (outros.some((professor) => professor.siape === siape)) {
    erros.siape = 'Já existe um professor com este SIAPE';
  }

  if (!encontrarTitulacao(formulario.titulacao)) {
    erros.titulacao = 'Escolha a titulação';
  }

  if (!formulario.areaAtuacao.trim()) {
    erros.areaAtuacao = 'Informe a área de atuação';
  }

  if (formulario.externo && !formulario.instituicaoOrigem.trim()) {
    erros.instituicaoOrigem = 'Informe a instituição de origem do professor externo';
  }

  return erros;
};
