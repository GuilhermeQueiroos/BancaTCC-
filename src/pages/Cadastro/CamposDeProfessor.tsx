import Checkbox from '../../components/Checkbox';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import type {
  CampoTextoFormularioProfessor,
  ErrosFormularioProfessor,
  FormularioProfessor,
} from '../../models/Professor';

interface CamposDeProfessorProps {
  formulario: FormularioProfessor;
  erros: ErrosFormularioProfessor;
  opcoesTitulacao: OpcaoSelect[];
  disabled: boolean;
  onAlterarTexto: (campo: CampoTextoFormularioProfessor, valor: string) => void;
  onAlterarExterno: (externo: boolean) => void;
}

export default function CamposDeProfessor({
  formulario,
  erros,
  opcoesTitulacao,
  disabled,
  onAlterarTexto,
  onAlterarExterno,
}: CamposDeProfessorProps) {
  return (
    <>
      <Input
        label="SIAPE"
        type="text"
        name="siape"
        value={formulario.siape}
        onChange={(evento) => onAlterarTexto('siape', evento.target.value)}
        error={erros.siape}
        disabled={disabled}
      />
      <Select
        label="Titulação"
        name="titulacao"
        value={formulario.titulacao}
        onChange={(evento) => onAlterarTexto('titulacao', evento.target.value)}
        options={opcoesTitulacao}
        placeholder="Selecione"
        error={erros.titulacao}
        disabled={disabled}
      />
      <Input
        label="Área de atuação"
        type="text"
        name="areaAtuacao"
        value={formulario.areaAtuacao}
        onChange={(evento) => onAlterarTexto('areaAtuacao', evento.target.value)}
        error={erros.areaAtuacao}
        disabled={disabled}
      />
      <Checkbox
        label="Sou professor externo (de outra instituição)"
        name="externo"
        checked={formulario.externo}
        onChange={(evento) => onAlterarExterno(evento.target.checked)}
        disabled={disabled}
      />
      {formulario.externo && (
        <Input
          label="Instituição de origem"
          type="text"
          name="instituicaoOrigem"
          value={formulario.instituicaoOrigem}
          onChange={(evento) => onAlterarTexto('instituicaoOrigem', evento.target.value)}
          error={erros.instituicaoOrigem}
          disabled={disabled}
        />
      )}
    </>
  );
}
