import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import type {
  CampoFormularioAluno,
  ErrosFormularioAluno,
  FormularioAluno,
} from '../../models/Aluno';

interface CamposDeAlunoProps {
  formulario: FormularioAluno;
  erros: ErrosFormularioAluno;
  opcoesCurso: OpcaoSelect[];
  disabled: boolean;
  onAlterar: (campo: CampoFormularioAluno, valor: string) => void;
}

export default function CamposDeAluno({
  formulario,
  erros,
  opcoesCurso,
  disabled,
  onAlterar,
}: CamposDeAlunoProps) {
  return (
    <>
      <Input
        label="Matrícula"
        type="text"
        name="matricula"
        value={formulario.matricula}
        onChange={(evento) => onAlterar('matricula', evento.target.value)}
        error={erros.matricula}
        disabled={disabled}
      />
      <Select
        label="Curso"
        name="cursoId"
        value={formulario.cursoId}
        onChange={(evento) => onAlterar('cursoId', evento.target.value)}
        options={opcoesCurso}
        placeholder={opcoesCurso.length === 0 ? 'Nenhum curso cadastrado' : 'Selecione'}
        error={erros.cursoId}
        disabled={disabled || opcoesCurso.length === 0}
      />
    </>
  );
}
