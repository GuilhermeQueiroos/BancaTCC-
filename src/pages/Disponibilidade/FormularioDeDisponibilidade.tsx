import type { ChangeEvent } from 'react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import type {
  CampoFormularioDisponibilidade,
  ErrosFormularioDisponibilidade,
  FormularioDisponibilidade,
} from '../../models/DisponibilidadeProfessor';

interface FormularioDeDisponibilidadeProps {
  formulario: FormularioDisponibilidade;
  erros: ErrosFormularioDisponibilidade;
  editando: boolean;
  salvando: boolean;
  onAlterar: (campo: CampoFormularioDisponibilidade, valor: string) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeDisponibilidade({
  formulario,
  erros,
  editando,
  salvando,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDeDisponibilidadeProps) {
  const alterar =
    (campo: CampoFormularioDisponibilidade) => (evento: ChangeEvent<HTMLInputElement>) =>
      onAlterar(campo, evento.target.value);

  return (
    <Card title={editando ? 'Editar disponibilidade' : 'Nova disponibilidade'}>
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onSalvar();
        }}
      >
        <div className="row">
          <div className="col-md-4">
            <Input
              label="Data"
              type="date"
              name="data"
              value={formulario.data}
              onChange={alterar('data')}
              error={erros.data}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Início"
              type="time"
              name="horaInicio"
              value={formulario.horaInicio}
              onChange={alterar('horaInicio')}
              error={erros.horaInicio}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Término"
              type="time"
              name="horaFim"
              value={formulario.horaFim}
              onChange={alterar('horaFim')}
              error={erros.horaFim}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar disponibilidade'}
          </Button>
          {editando && (
            <Button variant="outline-secondary" onClick={onCancelar} disabled={salvando}>
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
