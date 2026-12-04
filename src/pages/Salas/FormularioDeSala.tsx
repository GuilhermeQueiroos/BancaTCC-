import Button from '../../components/Button';
import Card from '../../components/Card';
import Checkbox from '../../components/Checkbox';
import Input from '../../components/Input';
import type {
  CampoTextoFormularioSala,
  ErrosFormularioSala,
  FormularioSala,
} from '../../models/Sala';

interface FormularioDeSalaProps {
  formulario: FormularioSala;
  erros: ErrosFormularioSala;
  editando: boolean;
  salvando: boolean;
  onAlterarTexto: (campo: CampoTextoFormularioSala, valor: string) => void;
  onAlterarProjetor: (possuiProjetor: boolean) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeSala({
  formulario,
  erros,
  editando,
  salvando,
  onAlterarTexto,
  onAlterarProjetor,
  onSalvar,
  onCancelar,
}: FormularioDeSalaProps) {
  return (
    <Card title={editando ? 'Editar sala' : 'Nova sala'}>
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onSalvar();
        }}
      >
        <div className="row">
          <div className="col-md-5">
            <Input
              label="Nome"
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={(evento) => onAlterarTexto('nome', evento.target.value)}
              placeholder="Ex.: Sala 101"
              error={erros.nome}
              disabled={salvando}
            />
          </div>
          <div className="col-md-3">
            <Input
              label="Bloco"
              type="text"
              name="bloco"
              value={formulario.bloco}
              onChange={(evento) => onAlterarTexto('bloco', evento.target.value)}
              placeholder="Ex.: A"
              error={erros.bloco}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Capacidade"
              type="number"
              name="capacidade"
              value={formulario.capacidade}
              onChange={(evento) => onAlterarTexto('capacidade', evento.target.value)}
              placeholder="Número de lugares"
              error={erros.capacidade}
              disabled={salvando}
            />
          </div>
        </div>

        <Checkbox
          label="Possui projetor"
          name="possuiProjetor"
          checked={formulario.possuiProjetor}
          onChange={(evento) => onAlterarProjetor(evento.target.checked)}
          disabled={salvando}
        />

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar sala'}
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
