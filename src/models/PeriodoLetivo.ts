import type { VarianteCor } from './Tcc';

export interface PeriodoLetivo {
  id: number;
  descricao: string;
  inicioAgendamento: string;
  fimAgendamento: string;
  prazoEnvioPreBanca: string;
  prazoEnvioVersaoFinal: string;
}

export type NovoPeriodoLetivo = Omit<PeriodoLetivo, 'id'>;

export interface PrazoPeriodo {
  titulo: string;
  descricao: string;
  situacao: string;
  variante: VarianteCor;
}

const MILISSEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000;
const DIAS_DE_ALERTA = 7;

export const periodoAtual = (periodos: PeriodoLetivo[]): PeriodoLetivo | null => {
  const ordenados = [...periodos].sort((a, b) =>
    a.prazoEnvioVersaoFinal.localeCompare(b.prazoEnvioVersaoFinal),
  );
  return ordenados.at(-1) ?? null;
};

export const converterData = (texto: string): Date => {
  const [ano, mes, dia] = texto.split('T')[0].split('-').map(Number);
  return new Date(ano, mes - 1, dia);
};

export const formatarData = (texto: string): string =>
  converterData(texto).toLocaleDateString('pt-BR');

const diasAte = (alvo: Date, hoje: Date): number => {
  const inicioDoDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((alvo.getTime() - inicioDoDia.getTime()) / MILISSEGUNDOS_POR_DIA);
};

const textoDias = (dias: number): string => (dias === 1 ? '1 dia' : `${dias} dias`);

const situacaoDoPrazo = (dias: number): Pick<PrazoPeriodo, 'situacao' | 'variante'> => {
  if (dias < 0) {
    return { situacao: 'Encerrado', variante: 'secondary' };
  }

  if (dias === 0) {
    return { situacao: 'Vence hoje', variante: 'danger' };
  }

  const variante = dias <= DIAS_DE_ALERTA ? 'warning' : 'success';
  return { situacao: `Faltam ${textoDias(dias)}`, variante };
};

const situacaoDaJanela = (
  inicio: Date,
  fim: Date,
  hoje: Date,
): Pick<PrazoPeriodo, 'situacao' | 'variante'> => {
  const diasParaAbrir = diasAte(inicio, hoje);
  const diasParaFechar = diasAte(fim, hoje);

  if (diasParaAbrir > 0) {
    return { situacao: `Abre em ${textoDias(diasParaAbrir)}`, variante: 'primary' };
  }

  if (diasParaFechar < 0) {
    return { situacao: 'Encerrada', variante: 'secondary' };
  }

  if (diasParaFechar === 0) {
    return { situacao: 'Encerra hoje', variante: 'danger' };
  }

  const variante = diasParaFechar <= DIAS_DE_ALERTA ? 'warning' : 'success';
  return { situacao: `Aberta, encerra em ${textoDias(diasParaFechar)}`, variante };
};

export const montarPrazos = (periodo: PeriodoLetivo, hoje: Date): PrazoPeriodo[] => [
  {
    titulo: 'Envio do PDF pré-banca',
    descricao: formatarData(periodo.prazoEnvioPreBanca),
    ...situacaoDoPrazo(diasAte(converterData(periodo.prazoEnvioPreBanca), hoje)),
  },
  {
    titulo: 'Janela de agendamento',
    descricao: `${formatarData(periodo.inicioAgendamento)} a ${formatarData(periodo.fimAgendamento)}`,
    ...situacaoDaJanela(
      converterData(periodo.inicioAgendamento),
      converterData(periodo.fimAgendamento),
      hoje,
    ),
  },
  {
    titulo: 'Envio da versão final',
    descricao: formatarData(periodo.prazoEnvioVersaoFinal),
    ...situacaoDoPrazo(diasAte(converterData(periodo.prazoEnvioVersaoFinal), hoje)),
  },
];
