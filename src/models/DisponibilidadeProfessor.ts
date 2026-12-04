export interface DisponibilidadeProfessor {
  id: number;
  professorId: number;
  inicio: string;
  fim: string;
}

export type NovaDisponibilidadeProfessor = Omit<DisponibilidadeProfessor, 'id'>;

export interface FormularioDisponibilidade {
  data: string;
  horaInicio: string;
  horaFim: string;
}

export type CampoFormularioDisponibilidade = keyof FormularioDisponibilidade;

export type ErrosFormularioDisponibilidade = Partial<
  Record<CampoFormularioDisponibilidade, string>
>;

export const formularioDisponibilidadeVazio: FormularioDisponibilidade = {
  data: '',
  horaInicio: '',
  horaFim: '',
};

export const formularioDaDisponibilidade = (
  disponibilidade: DisponibilidadeProfessor,
): FormularioDisponibilidade => ({
  data: disponibilidade.inicio.slice(0, 10),
  horaInicio: disponibilidade.inicio.slice(11, 16),
  horaFim: disponibilidade.fim.slice(11, 16),
});

export const montarIntervalo = (
  formulario: FormularioDisponibilidade,
): Pick<DisponibilidadeProfessor, 'inicio' | 'fim'> => ({
  inicio: `${formulario.data}T${formulario.horaInicio}:00`,
  fim: `${formulario.data}T${formulario.horaFim}:00`,
});

export const validarDisponibilidade = (
  formulario: FormularioDisponibilidade,
  existentes: DisponibilidadeProfessor[],
  editandoId: number | null,
  agora: Date,
): ErrosFormularioDisponibilidade => {
  const erros: ErrosFormularioDisponibilidade = {};

  if (!formulario.data) {
    erros.data = 'Informe a data';
  }

  if (!formulario.horaInicio) {
    erros.horaInicio = 'Informe o horário de início';
  }

  if (!formulario.horaFim) {
    erros.horaFim = 'Informe o horário de término';
  }

  if (Object.keys(erros).length > 0) {
    return erros;
  }

  const intervalo = montarIntervalo(formulario);
  const inicio = new Date(intervalo.inicio);
  const fim = new Date(intervalo.fim);

  if (fim <= inicio) {
    erros.horaFim = 'O término deve ser depois do início';
  } else if (inicio < agora) {
    erros.data = 'Escolha um horário que ainda não passou';
  } else if (
    existentes.some(
      (existente) =>
        existente.id !== editandoId &&
        new Date(existente.inicio) < fim &&
        new Date(existente.fim) > inicio,
    )
  ) {
    erros.horaInicio = 'Já existe uma disponibilidade neste período';
  }

  return erros;
};
