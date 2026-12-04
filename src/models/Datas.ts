const MILISSEGUNDOS_POR_MINUTO = 60 * 1000;

export const converterData = (texto: string): Date => {
  const [ano, mes, dia] = texto.split('T')[0].split('-').map(Number);
  return new Date(ano, mes - 1, dia);
};

export const formatarData = (texto: string): string =>
  converterData(texto).toLocaleDateString('pt-BR');

export const formatarDataHora = (texto: string): string =>
  new Date(texto).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export const formatarDiaDaSemana = (data: Date): string =>
  data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });

export const paraChaveDeData = (data: Date): string => {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
};

export const somarMinutos = (data: Date, minutos: number): Date =>
  new Date(data.getTime() + minutos * MILISSEGUNDOS_POR_MINUTO);
