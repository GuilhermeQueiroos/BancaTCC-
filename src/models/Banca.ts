import { paraChaveDeData, somarMinutos } from './Datas';
import type { DisponibilidadeProfessor } from './DisponibilidadeProfessor';
import type { MembroBanca, PapelMembroBanca } from './MembroBanca';
import type { Sala } from './Sala';
import type { VarianteCor } from './Tcc';

export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';

export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';

export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';

export interface Banca {
  id: number;
  tccId: number;
  salaId: number | null;
  arquivoAvaliadoId: number;
  dataHoraInicio: string;
  duracaoMinutos: number;
  modalidade: ModalidadeBanca;
  linkRemoto?: string;
  status: StatusBanca;
  notaFinal?: number;
  resultado?: ResultadoBanca;
  prazoCorrecoes?: string;
  criadoEm: string;
}

export type NovaBanca = Omit<Banca, 'id' | 'notaFinal' | 'resultado'>;

export const modalidadesBanca: ModalidadeBanca[] = ['PRESENCIAL', 'REMOTA', 'HIBRIDA'];

export const rotuloModalidadeBanca: Record<ModalidadeBanca, string> = {
  PRESENCIAL: 'Presencial',
  REMOTA: 'Remota',
  HIBRIDA: 'Híbrida',
};

export const duracoesDaBanca: number[] = [30, 45, 60, 90, 120];

export const horasDaGrade: string[] = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

const statusQueOcupam: StatusBanca[] = ['SOLICITADA', 'CONFIRMADA'];

export interface IntervaloHorario {
  inicio: Date;
  fim: Date;
}

const bancasAtivas = (bancas: Banca[]): Banca[] =>
  bancas.filter((banca) => statusQueOcupam.includes(banca.status));

export const intervaloDaBanca = (
  banca: Pick<Banca, 'dataHoraInicio' | 'duracaoMinutos'>,
): IntervaloHorario => {
  const inicio = new Date(banca.dataHoraInicio);
  return { inicio, fim: somarMinutos(inicio, banca.duracaoMinutos) };
};

export const intervalosSeSobrepoem = (a: IntervaloHorario, b: IntervaloHorario): boolean =>
  a.inicio < b.fim && b.inicio < a.fim;

export const temConflitoDeSala = (
  intervalo: IntervaloHorario,
  salaId: number,
  bancas: Banca[],
): boolean =>
  bancasAtivas(bancas).some(
    (banca) => banca.salaId === salaId && intervalosSeSobrepoem(intervalo, intervaloDaBanca(banca)),
  );

export const professoresOcupados = (
  intervalo: IntervaloHorario,
  bancas: Banca[],
  membros: MembroBanca[],
): Set<number> => {
  const idsDasBancas = new Set(
    bancasAtivas(bancas)
      .filter((banca) => intervalosSeSobrepoem(intervalo, intervaloDaBanca(banca)))
      .map((banca) => banca.id),
  );

  return new Set(
    membros
      .filter((membro) => idsDasBancas.has(membro.bancaId) && membro.statusConvite !== 'RECUSADO')
      .map((membro) => membro.professorId),
  );
};

export const descreverLocalDaBanca = (banca: Banca, salas: Sala[]): string => {
  const sala = salas.find((item) => item.id === banca.salaId);
  const partes = [sala?.nome, banca.linkRemoto].filter((parte): parte is string => !!parte);
  return partes.length > 0 ? partes.join(' · ') : 'Local não informado';
};

export const rotuloStatusBanca: Record<StatusBanca, string> = {
  SOLICITADA: 'Solicitada',
  CONFIRMADA: 'Confirmada',
  REALIZADA: 'Realizada',
  CANCELADA: 'Cancelada',
  REAGENDADA: 'Reagendada',
};

export const varianteStatusBanca: Record<StatusBanca, VarianteCor> = {
  SOLICITADA: 'warning',
  CONFIRMADA: 'primary',
  REALIZADA: 'success',
  CANCELADA: 'secondary',
  REAGENDADA: 'info',
};

export const bancaVigente = (bancas: Banca[]): Banca | null =>
  bancas
    .filter((banca) => banca.status !== 'CANCELADA')
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
    .at(0) ?? null;

export const bancaEmAberto = (banca: Banca): boolean => statusQueOcupam.includes(banca.status);

export const bancasEmConflito = (bancas: Banca[]): Set<number> => {
  const comSala = bancasAtivas(bancas).filter((banca) => banca.salaId !== null);

  return new Set(
    comSala
      .filter((banca) =>
        comSala.some(
          (outra) =>
            outra.id !== banca.id &&
            outra.salaId === banca.salaId &&
            intervalosSeSobrepoem(intervaloDaBanca(banca), intervaloDaBanca(outra)),
        ),
      )
      .map((banca) => banca.id),
  );
};

export interface ParametrosReagendamento {
  banca: Banca;
  data: string;
  hora: string;
  salaId: number | null;
  bancas: Banca[];
  membros: MembroBanca[];
  agora: Date;
}

export const validarReagendamento = (parametros: ParametrosReagendamento): string => {
  const { banca, data, hora, salaId, agora } = parametros;

  if (!data || !hora) {
    return 'Informe a nova data e o novo horário.';
  }

  const inicio = new Date(`${data}T${hora}:00`);
  const intervalo = { inicio, fim: somarMinutos(inicio, banca.duracaoMinutos) };

  if (inicio < agora) {
    return 'Escolha um horário que ainda não passou.';
  }

  const outras = parametros.bancas.filter((outra) => outra.id !== banca.id);

  if (salaId !== null && temConflitoDeSala(intervalo, salaId, outras)) {
    return 'A sala já está ocupada neste horário.';
  }

  const ocupados = professoresOcupados(intervalo, outras, parametros.membros);
  const participantes = parametros.membros.filter((membro) => membro.bancaId === banca.id);

  if (participantes.some((membro) => ocupados.has(membro.professorId))) {
    return 'Um dos membros da banca já participa de outra banca neste horário.';
  }

  return '';
};

export type SituacaoHorario = 'LIVRE' | 'INDISPONIVEL' | 'CONFLITO';

export interface CelulaHorario {
  dia: string;
  hora: string;
  inicio: string;
  situacao: SituacaoHorario;
  motivo: string;
}

export interface ParametrosGrade {
  dias: Date[];
  duracaoMinutos: number;
  agora: Date;
  professorIds: number[];
  salaId: number | null;
  disponibilidades: DisponibilidadeProfessor[];
  bancas: Banca[];
  membros: MembroBanca[];
}

type ClassificacaoHorario = Pick<CelulaHorario, 'situacao' | 'motivo'>;

const professorDisponivel = (
  professorId: number,
  intervalo: IntervaloHorario,
  disponibilidades: DisponibilidadeProfessor[],
): boolean =>
  disponibilidades.some(
    (disponibilidade) =>
      disponibilidade.professorId === professorId &&
      new Date(disponibilidade.inicio) <= intervalo.inicio &&
      new Date(disponibilidade.fim) >= intervalo.fim,
  );

const classificarHorario = (
  intervalo: IntervaloHorario,
  parametros: ParametrosGrade,
): ClassificacaoHorario => {
  if (intervalo.inicio < parametros.agora) {
    return { situacao: 'INDISPONIVEL', motivo: 'Este horário já passou' };
  }

  const todosDisponiveis = parametros.professorIds.every((professorId) =>
    professorDisponivel(professorId, intervalo, parametros.disponibilidades),
  );

  if (!todosDisponiveis) {
    return { situacao: 'INDISPONIVEL', motivo: 'Algum membro não tem disponibilidade' };
  }

  if (
    parametros.salaId !== null &&
    temConflitoDeSala(intervalo, parametros.salaId, parametros.bancas)
  ) {
    return { situacao: 'CONFLITO', motivo: 'A sala já está ocupada neste horário' };
  }

  const ocupados = professoresOcupados(intervalo, parametros.bancas, parametros.membros);

  if (parametros.professorIds.some((professorId) => ocupados.has(professorId))) {
    return { situacao: 'CONFLITO', motivo: 'Um membro já participa de outra banca neste horário' };
  }

  return { situacao: 'LIVRE', motivo: '' };
};

export const montarGradeHorarios = (parametros: ParametrosGrade): CelulaHorario[] =>
  parametros.dias.flatMap((data) =>
    horasDaGrade.map((hora): CelulaHorario => {
      const dia = paraChaveDeData(data);
      const inicio = `${dia}T${hora}:00`;
      const dataInicio = new Date(inicio);
      const intervalo = {
        inicio: dataInicio,
        fim: somarMinutos(dataInicio, parametros.duracaoMinutos),
      };

      return { dia, hora, inicio, ...classificarHorario(intervalo, parametros) };
    }),
  );

export interface FormularioBanca {
  presidenteId: string;
  avaliadorUmId: string;
  avaliadorDoisId: string;
  suplenteId: string;
  horario: string;
  modalidade: ModalidadeBanca;
  salaId: string;
  linkRemoto: string;
  duracaoMinutos: string;
}

export type CampoFormularioBanca = keyof FormularioBanca;

export type ErrosFormularioBanca = Partial<Record<CampoFormularioBanca, string>>;

export const formularioBancaVazio: FormularioBanca = {
  presidenteId: '',
  avaliadorUmId: '',
  avaliadorDoisId: '',
  suplenteId: '',
  horario: '',
  modalidade: 'PRESENCIAL',
  salaId: '',
  linkRemoto: '',
  duracaoMinutos: '60',
};

export interface ParticipanteDaBanca {
  professorId: number;
  papel: PapelMembroBanca;
}

export const montarParticipantes = (formulario: FormularioBanca): ParticipanteDaBanca[] => {
  const escolhidos: { id: string; papel: PapelMembroBanca }[] = [
    { id: formulario.presidenteId, papel: 'PRESIDENTE' },
    { id: formulario.avaliadorUmId, papel: 'AVALIADOR' },
    { id: formulario.avaliadorDoisId, papel: 'AVALIADOR' },
    { id: formulario.suplenteId, papel: 'SUPLENTE' },
  ];

  return escolhidos
    .filter((escolhido) => escolhido.id !== '')
    .map((escolhido) => ({ professorId: Number(escolhido.id), papel: escolhido.papel }));
};

export const validarSolicitacaoBanca = (formulario: FormularioBanca): ErrosFormularioBanca => {
  const erros: ErrosFormularioBanca = {};

  if (!formulario.presidenteId) {
    erros.presidenteId = 'Escolha o presidente da banca';
  }

  if (!formulario.avaliadorUmId) {
    erros.avaliadorUmId = 'Escolha o primeiro avaliador';
  }

  if (!formulario.avaliadorDoisId) {
    erros.avaliadorDoisId = 'Escolha o segundo avaliador';
  }

  const escolhidos = montarParticipantes(formulario).map(
    (participante) => participante.professorId,
  );

  if (new Set(escolhidos).size !== escolhidos.length) {
    erros.presidenteId = 'Cada professor só pode ter um papel na banca';
  }

  if (!formulario.horario) {
    erros.horario = 'Escolha um horário livre na grade';
  }

  if (formulario.modalidade !== 'REMOTA' && !formulario.salaId) {
    erros.salaId = 'Escolha a sala';
  }

  if (
    formulario.modalidade !== 'PRESENCIAL' &&
    !/^https?:\/\/\S+$/.test(formulario.linkRemoto.trim())
  ) {
    erros.linkRemoto = 'Informe um link válido, começando com http:// ou https://';
  }

  return erros;
};
