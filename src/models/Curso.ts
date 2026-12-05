export interface Curso {
  id: number;
  nome: string;
  codigo: string;
  coordenadorId: number;
}

export type NovoCurso = Omit<Curso, 'id'>;

export interface FormularioCurso {
  nome: string;
  codigo: string;
}

export type CampoFormularioCurso = keyof FormularioCurso;

export type ErrosFormularioCurso = Partial<Record<CampoFormularioCurso, string>>;

export const formularioCursoVazio: FormularioCurso = { nome: '', codigo: '' };

export const formularioDoCurso = (curso: Curso): FormularioCurso => ({
  nome: curso.nome,
  codigo: curso.codigo,
});

export const validarCurso = (
  formulario: FormularioCurso,
  existentes: Curso[],
  editandoId: number | null,
): ErrosFormularioCurso => {
  const erros: ErrosFormularioCurso = {};
  const outros = existentes.filter((curso) => curso.id !== editandoId);
  const nome = formulario.nome.trim();
  const codigo = formulario.codigo.trim().toUpperCase();

  if (nome.length < 3) {
    erros.nome = 'Informe o nome do curso';
  } else if (outros.some((curso) => curso.nome.toLowerCase() === nome.toLowerCase())) {
    erros.nome = 'Já existe um curso com este nome';
  }

  if (!codigo) {
    erros.codigo = 'Informe o código do curso';
  } else if (outros.some((curso) => curso.codigo.toUpperCase() === codigo)) {
    erros.codigo = 'Já existe um curso com este código';
  }

  return erros;
};
