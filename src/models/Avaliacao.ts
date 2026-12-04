import { z } from 'zod';
import type { ResultadoBanca } from './Banca';

export interface Avaliacao {
  id: number;
  membroBancaId: number;
  nota: number;
  parecer: string;
  registradaEm: string;
}

export type NovaAvaliacao = Omit<Avaliacao, 'id'>;

export type CriterioAvaliacao = 'fundamentacao' | 'metodologia' | 'apresentacao' | 'arguicao';

export const criteriosAvaliacao: { chave: CriterioAvaliacao; rotulo: string }[] = [
  { chave: 'fundamentacao', rotulo: 'Fundamentação teórica' },
  { chave: 'metodologia', rotulo: 'Metodologia' },
  { chave: 'apresentacao', rotulo: 'Apresentação' },
  { chave: 'arguicao', rotulo: 'Arguição' },
];

export const NOTA_MAXIMA_CRITERIO = 2.5;
export const NOTA_MINIMA_APROVACAO = 6;

export interface FormularioAvaliacao {
  notas: Record<CriterioAvaliacao, string>;
  parecer: string;
  exigirCorrecoes: boolean;
}

export type ErrosAvaliacao = Partial<Record<CriterioAvaliacao | 'parecer', string>>;

export const formularioAvaliacaoVazio: FormularioAvaliacao = {
  notas: { fundamentacao: '', metodologia: '', apresentacao: '', arguicao: '' },
  parecer: '',
  exigirCorrecoes: false,
};

export const formularioAvaliacaoSchema = z.object({
  notas: z.object({
    fundamentacao: z.string(),
    metodologia: z.string(),
    apresentacao: z.string(),
    arguicao: z.string(),
  }),
  parecer: z.string(),
  exigirCorrecoes: z.boolean(),
});

const converterNota = (texto: string): number =>
  texto.trim() === '' ? NaN : Number(texto.replace(',', '.'));

const arredondar = (valor: number): number => Math.round(valor * 10) / 10;

export const somarNotas = (notas: Record<CriterioAvaliacao, string>): number =>
  arredondar(
    criteriosAvaliacao.reduce((total, criterio) => {
      const nota = converterNota(notas[criterio.chave]);
      return Number.isFinite(nota) ? total + nota : total;
    }, 0),
  );

export const formatarNota = (nota: number): string => nota.toFixed(1).replace('.', ',');

export const validarAvaliacao = (formulario: FormularioAvaliacao): ErrosAvaliacao => {
  const erros: ErrosAvaliacao = {};

  criteriosAvaliacao.forEach((criterio) => {
    const nota = converterNota(formulario.notas[criterio.chave]);

    if (Number.isNaN(nota)) {
      erros[criterio.chave] = 'Informe a nota';
    } else if (nota < 0 || nota > NOTA_MAXIMA_CRITERIO) {
      erros[criterio.chave] = 'A nota deve ficar entre 0 e 2,5';
    }
  });

  if (formulario.parecer.trim().length < 10) {
    erros.parecer = 'Escreva o parecer com pelo menos 10 caracteres';
  }

  return erros;
};

export const calcularNotaFinal = (notas: number[]): number =>
  arredondar(notas.reduce((total, nota) => total + nota, 0) / notas.length);

export const definirResultado = (notaFinal: number, exigeCorrecoes: boolean): ResultadoBanca => {
  if (notaFinal < NOTA_MINIMA_APROVACAO) {
    return 'REPROVADO';
  }

  return exigeCorrecoes ? 'APROVADO_COM_RESSALVAS' : 'APROVADO';
};
