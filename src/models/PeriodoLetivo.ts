import { converterData, formatarData } from './Datas';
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

const inicioDoDia = (data: Date): Date =>
  new Date(data.getFullYear(), data.getMonth(), data.getDate());

export const periodoAtual = (periodos: PeriodoLetivo[]): PeriodoLetivo | null => {
  const ordenados = [...periodos].sort((a, b) =>
    a.prazoEnvioVersaoFinal.localeCompare(b.prazoEnvioVersaoFinal),
  );
  return ordenados.at(-1) ?? null;
};

const diasAte = (alvo: Date, hoje: Date): number =>
  Math.round((alvo.getTime() - inicioDoDia(hoje).getTime()) / MILISSEGUNDOS_POR_DIA);

const textoDias = (dias: number): string => (dias === 1 ? '1 dia' : `${dias} dias`);

export const janelaDeAgendamentoAberta = (periodo: PeriodoLetivo, hoje: Date): boolean =>
  diasAte(converterData(periodo.inicioAgendamento), hoje) <= 0 &&
  diasAte(converterData(periodo.fimAgendamento), hoje) >= 0;

export const diasUteisDaJanela = (periodo: PeriodoLetivo, hoje: Date, limite: number): Date[] => {
  const fimDaJanela = converterData(periodo.fimAgendamento);
  const primeiroDia = Math.max(
    converterData(periodo.inicioAgendamento).getTime(),
    inicioDoDia(hoje).getTime(),
  );
  const dia = new Date(primeiroDia);
  const dias: Date[] = [];

  while (dia <= fimDaJanela && dias.length < limite) {
    if (dia.getDay() !== 0 && dia.getDay() !== 6) {
      dias.push(new Date(dia));
    }
    dia.setDate(dia.getDate() + 1);
  }

  return dias;
};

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
