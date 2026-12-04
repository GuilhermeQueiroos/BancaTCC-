import type { VarianteCor } from './Tcc';

export type TipoArquivoTcc = 'PRE_BANCA' | 'VERSAO_CORRIGIDA' | 'VERSAO_FINAL';

export type StatusArquivoTcc = 'PENDENTE' | 'APROVADO_ORIENTADOR' | 'REJEITADO' | 'PUBLICADO';

export interface ArquivoTcc {
  id: number;
  tccId: number;
  enviadoPorId: number;
  tipo: TipoArquivoTcc;
  versao: number;
  nomeOriginal: string;
  caminhoStorage: string;
  mimeType: string;
  tamanhoBytes: number;
  hashSha256: string;
  enviadoEm: string;
  status: StatusArquivoTcc;
  observacao?: string;
}

export type NovoArquivoTcc = Omit<ArquivoTcc, 'id'>;

export const TAMANHO_MAXIMO_BYTES = 20 * 1024 * 1024;

const TIPO_PDF = 'application/pdf';
const BYTES_POR_KILOBYTE = 1024;
const BYTES_POR_MEGABYTE = 1024 * 1024;

export const tiposArquivoTcc: TipoArquivoTcc[] = ['PRE_BANCA', 'VERSAO_CORRIGIDA', 'VERSAO_FINAL'];

export const rotuloTipoArquivoTcc: Record<TipoArquivoTcc, string> = {
  PRE_BANCA: 'Pré-banca',
  VERSAO_CORRIGIDA: 'Versão corrigida',
  VERSAO_FINAL: 'Versão final',
};

export const rotuloStatusArquivoTcc: Record<StatusArquivoTcc, string> = {
  PENDENTE: 'Pendente',
  APROVADO_ORIENTADOR: 'Aprovado',
  REJEITADO: 'Rejeitado',
  PUBLICADO: 'Publicado',
};

export const varianteStatusArquivoTcc: Record<StatusArquivoTcc, VarianteCor> = {
  PENDENTE: 'warning',
  APROVADO_ORIENTADOR: 'success',
  REJEITADO: 'danger',
  PUBLICADO: 'primary',
};

export const formatarTamanho = (bytes: number): string => {
  if (bytes < BYTES_POR_MEGABYTE) {
    return `${Math.max(1, Math.round(bytes / BYTES_POR_KILOBYTE))} KB`;
  }

  return `${(bytes / BYTES_POR_MEGABYTE).toFixed(1).replace('.', ',')} MB`;
};

export const validarArquivoPdf = (arquivo: Pick<File, 'type' | 'size'>): string => {
  if (arquivo.type !== TIPO_PDF) {
    return 'Arquivo inválido: envie somente arquivos em formato PDF.';
  }

  if (arquivo.size > TAMANHO_MAXIMO_BYTES) {
    return `Arquivo muito grande (${formatarTamanho(arquivo.size)}): o tamanho máximo é 20 MB.`;
  }

  return '';
};

export const proximaVersao = (arquivos: ArquivoTcc[]): number =>
  arquivos.reduce((maior, arquivo) => Math.max(maior, arquivo.versao), 0) + 1;

export const ultimaVersaoAprovada = (arquivos: ArquivoTcc[]): ArquivoTcc | null => {
  const aprovados = arquivos.filter((arquivo) => arquivo.status === 'APROVADO_ORIENTADOR');
  const ordenados = [...aprovados].sort((a, b) => a.versao - b.versao);
  return ordenados.at(-1) ?? null;
};
