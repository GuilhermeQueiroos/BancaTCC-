import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import type {
  CampoFormularioCoordenador,
  ErrosFormularioCoordenador,
  FormularioCoordenador,
} from '../../models/Usuario';

interface FormularioDeCoordenadorProps {
  formulario: FormularioCoordenador;
  erros: ErrosFormularioCoordenador;
  editando: boolean;
  salvando: boolean;
  onAlterar: (campo: CampoFormularioCoordenador, valor: string) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeCoordenador({
  formulario,
  erros,
  editando,
  salvando,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDeCoordenadorProps) {
  return (
    <Card title={editando ? 'Editar coordenador' : 'Novo coordenador'}>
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
              label="Nome completo"
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={(evento) => onAlterar('nome', evento.target.value)}
              error={erros.nome}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="E-mail"
              type="email"
              name="email"
              value={formulario.email}
              onChange={(evento) => onAlterar('email', evento.target.value)}
              autoComplete="off"
              error={erros.email}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label={editando ? 'Nova senha (opcional)' : 'Senha'}
              type="password"
              name="senha"
              value={formulario.senha}
              onChange={(evento) => onAlterar('senha', evento.target.value)}
              placeholder={editando ? 'Deixe em branco para manter' : ''}
              autoComplete="new-password"
              error={erros.senha}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar coordenador'}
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
