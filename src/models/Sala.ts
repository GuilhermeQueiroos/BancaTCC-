export interface Sala {
  id: number;
  nome: string;
  bloco: string;
  capacidade: number;
  possuiProjetor: boolean;
}

export type NovaSala = Omit<Sala, 'id'>;

export interface FormularioSala {
  nome: string;
  bloco: string;
  capacidade: string;
  possuiProjetor: boolean;
}

export type CampoTextoFormularioSala = 'nome' | 'bloco' | 'capacidade';

export type ErrosFormularioSala = Partial<Record<CampoTextoFormularioSala, string>>;

export const formularioSalaVazio: FormularioSala = {
  nome: '',
  bloco: '',
  capacidade: '',
  possuiProjetor: false,
};

export const formularioDaSala = (sala: Sala): FormularioSala => ({
  nome: sala.nome,
  bloco: sala.bloco,
  capacidade: String(sala.capacidade),
  possuiProjetor: sala.possuiProjetor,
});

export const validarSala = (
  formulario: FormularioSala,
  existentes: Sala[],
  editandoId: number | null,
): ErrosFormularioSala => {
  const erros: ErrosFormularioSala = {};
  const nome = formulario.nome.trim();
  const bloco = formulario.bloco.trim();
  const capacidade = Number(formulario.capacidade);

  if (nome.length < 2) {
    erros.nome = 'Informe o nome da sala';
  }

  if (!bloco) {
    erros.bloco = 'Informe o bloco';
  }

  if (!Number.isInteger(capacidade) || capacidade < 1) {
    erros.capacidade = 'Informe uma capacidade com número inteiro maior que zero';
  }

  const repetida = existentes.some(
    (sala) =>
      sala.id !== editandoId &&
      sala.nome.toLowerCase() === nome.toLowerCase() &&
      sala.bloco.toLowerCase() === bloco.toLowerCase(),
  );

  if (!erros.nome && !erros.bloco && repetida) {
    erros.nome = 'Já existe uma sala com este nome neste bloco';
  }

  return erros;
};
