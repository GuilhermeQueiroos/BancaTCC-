import Button from '../../components/Button';
import Card from '../../components/Card';
import Checkbox from '../../components/Checkbox';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import type {
  CampoTextoFormularioProfessor,
  ErrosFormularioProfessor,
  FormularioProfessor,
} from '../../models/Professor';

interface FormularioDeProfessorProps {
  formulario: FormularioProfessor;
  erros: ErrosFormularioProfessor;
  opcoesTitulacao: OpcaoSelect[];
  editando: boolean;
  salvando: boolean;
  onAlterarTexto: (campo: CampoTextoFormularioProfessor, valor: string) => void;
  onAlterarExterno: (externo: boolean) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeProfessor({
  formulario,
  erros,
  opcoesTitulacao,
  editando,
  salvando,
  onAlterarTexto,
  onAlterarExterno,
  onSalvar,
  onCancelar,
}: FormularioDeProfessorProps) {
  return (
    <Card title={editando ? 'Editar professor' : 'Novo professor'}>
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onSalvar();
        }}
      >
        <div className="row">
          <div className="col-md-6">
            <Input
              label="Nome completo"
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={(evento) => onAlterarTexto('nome', evento.target.value)}
              error={erros.nome}
              disabled={salvando}
            />
          </div>
          <div className="col-md-6">
            <Input
              label="E-mail"
              type="email"
              name="email"
              value={formulario.email}
              onChange={(evento) => onAlterarTexto('email', evento.target.value)}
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
              onChange={(evento) => onAlterarTexto('senha', evento.target.value)}
              placeholder={editando ? 'Deixe em branco para manter' : ''}
              autoComplete="new-password"
              error={erros.senha}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="SIAPE"
              type="text"
              name="siape"
              value={formulario.siape}
              onChange={(evento) => onAlterarTexto('siape', evento.target.value)}
              error={erros.siape}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Select
              label="Titulação"
              name="titulacao"
              value={formulario.titulacao}
              onChange={(evento) => onAlterarTexto('titulacao', evento.target.value)}
              options={opcoesTitulacao}
              placeholder="Selecione"
              error={erros.titulacao}
              disabled={salvando}
            />
          </div>
          <div className="col-md-6">
            <Input
              label="Área de atuação"
              type="text"
              name="areaAtuacao"
              value={formulario.areaAtuacao}
              onChange={(evento) => onAlterarTexto('areaAtuacao', evento.target.value)}
              error={erros.areaAtuacao}
              disabled={salvando}
            />
          </div>
          <div className="col-md-6 d-flex align-items-center">
            <Checkbox
              label="Professor externo (membro convidado de outra instituição)"
              name="externo"
              checked={formulario.externo}
              onChange={(evento) => onAlterarExterno(evento.target.checked)}
              disabled={salvando}
            />
          </div>
          {formulario.externo && (
            <div className="col-12">
              <Input
                label="Instituição de origem"
                type="text"
                name="instituicaoOrigem"
                value={formulario.instituicaoOrigem}
                onChange={(evento) => onAlterarTexto('instituicaoOrigem', evento.target.value)}
                error={erros.instituicaoOrigem}
                disabled={salvando}
              />
            </div>
          )}
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar professor'}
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
