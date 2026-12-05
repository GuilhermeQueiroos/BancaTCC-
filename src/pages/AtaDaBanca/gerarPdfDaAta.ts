import { jsPDF } from 'jspdf';
import { formatarNota } from '../../models/Avaliacao';
import { formatarData, formatarDataHora } from '../../models/Datas';
import { rotuloStatusTcc } from '../../models/Tcc';
import type { DadosDaAta } from './DocumentoDaAta';

const MARGEM = 20;
const LARGURA_PAGINA = 210;
const ALTURA_PAGINA = 297;
const LARGURA_TEXTO = LARGURA_PAGINA - MARGEM * 2;
const ALTURA_LINHA = 6;

const primeiraMaiuscula = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1);

export const nomeDoArquivoDaAta = (dados: DadosDaAta): string => {
  const nome = dados.nomeAluno
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `ata-banca-${nome}.pdf`;
};

export const gerarPdfDaAta = (dados: DadosDaAta): void => {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = MARGEM;

  const garantirEspaco = (altura: number) => {
    if (y + altura > ALTURA_PAGINA - MARGEM) {
      pdf.addPage();
      y = MARGEM;
    }
  };

  const escreverParagrafo = (texto: string) => {
    const linhas: string[] = pdf.splitTextToSize(texto, LARGURA_TEXTO);
    linhas.forEach((linha) => {
      garantirEspaco(ALTURA_LINHA);
      pdf.text(linha, MARGEM, y);
      y += ALTURA_LINHA;
    });
  };

  const escreverTitulo = (texto: string) => {
    garantirEspaco(ALTURA_LINHA * 2);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(texto, MARGEM, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    y += ALTURA_LINHA;
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text('Ata da banca de TCC', LARGURA_PAGINA / 2, y, { align: 'center' });
  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text('Trabalho de Conclusão de Curso', LARGURA_PAGINA / 2, y, { align: 'center' });
  y += 14;

  escreverParagrafo(
    `Aos ${formatarDataHora(dados.dataHora)}, em ${dados.local}, reuniu-se a banca examinadora ` +
      `para avaliar o trabalho de conclusão de curso de ${dados.nomeAluno}, matrícula ` +
      `${dados.matricula}, do curso de ${dados.curso}, intitulado "${dados.titulo}", sob ` +
      `orientação de ${dados.orientador}.`,
  );
  y += 4;

  escreverTitulo('Banca examinadora');
  const colunaPapel = MARGEM + 100;
  const colunaNota = MARGEM + LARGURA_TEXTO;
  pdf.setFont('helvetica', 'bold');
  pdf.text('Membro', MARGEM, y);
  pdf.text('Papel', colunaPapel, y);
  pdf.text('Nota', colunaNota, y, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  y += 2;
  pdf.line(MARGEM, y, MARGEM + LARGURA_TEXTO, y);
  y += ALTURA_LINHA - 1;

  dados.membros.forEach((membro) => {
    garantirEspaco(ALTURA_LINHA);
    pdf.text(membro.nome, MARGEM, y);
    pdf.text(primeiraMaiuscula(membro.papel), colunaPapel, y);
    pdf.text(membro.nota === null ? '-' : formatarNota(membro.nota), colunaNota, y, {
      align: 'right',
    });
    y += ALTURA_LINHA;
  });
  y += 4;

  const avaliadores = dados.membros.filter((membro) => membro.nota !== null);

  escreverTitulo('Pareceres');
  avaliadores.forEach((membro) => escreverParagrafo(`${membro.nome}: ${membro.parecer}`));
  y += 4;

  escreverTitulo('Resultado');
  escreverParagrafo(`Nota final: ${formatarNota(dados.notaFinal)}`);
  escreverParagrafo(`Resultado: ${rotuloStatusTcc[dados.resultado]}`);
  if (dados.prazoCorrecoes) {
    escreverParagrafo(`Prazo para correções: ${formatarData(dados.prazoCorrecoes)}`);
  }
  y += 16;

  avaliadores.forEach((membro) => {
    garantirEspaco(ALTURA_LINHA * 3);
    pdf.line(MARGEM + 20, y, MARGEM + LARGURA_TEXTO - 20, y);
    y += ALTURA_LINHA - 1;
    pdf.text(`${membro.nome} (${membro.papel})`, LARGURA_PAGINA / 2, y, { align: 'center' });
    y += 16;
  });

  pdf.save(nomeDoArquivoDaAta(dados));
};
