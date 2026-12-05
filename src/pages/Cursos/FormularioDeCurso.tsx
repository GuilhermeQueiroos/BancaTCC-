import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import type {
  CampoFormularioCurso,
  ErrosFormularioCurso,
  FormularioCurso,
} from '../../models/Curso';

interface FormularioDeCursoProps {
  formulario: FormularioCurso;
  erros: ErrosFormularioCurso;
  editando: boolean;
  salvando: boolean;
  onAlterar: (campo: CampoFormularioCurso, valor: string) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeCurso({
  formulario,
  erros,
  editando,
  salvando,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDeCursoProps) {
  return (
    <Card title={editando ? 'Editar curso' : 'Novo curso'}>
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onSalvar();
        }}
      >
        <div className="row">
          <div className="col-md-8">
            <Input
              label="Nome do curso"
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={(evento) => onAlterar('nome', evento.target.value)}
              placeholder="Ex.: Ciência da Computação"
              error={erros.nome}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Código"
              type="text"
              name="codigo"
              value={formulario.codigo}
              onChange={(evento) => onAlterar('codigo', evento.target.value)}
              placeholder="Ex.: CC"
              error={erros.codigo}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar curso'}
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
