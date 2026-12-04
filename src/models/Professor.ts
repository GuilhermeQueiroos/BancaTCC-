import type { Usuario } from './Usuario';

export type TitulacaoProfessor = 'ESPECIALISTA' | 'MESTRE' | 'DOUTOR';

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
