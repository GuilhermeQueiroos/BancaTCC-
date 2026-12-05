import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import type {
  CampoFormularioAluno,
  ErrosFormularioAluno,
  FormularioAluno,
} from '../../models/Aluno';

interface FormularioDeAlunoProps {
  formulario: FormularioAluno;
  erros: ErrosFormularioAluno;
  opcoesCurso: OpcaoSelect[];
  editando: boolean;
  salvando: boolean;
  onAlterar: (campo: CampoFormularioAluno, valor: string) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDeAluno({
  formulario,
  erros,
  opcoesCurso,
  editando,
  salvando,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDeAlunoProps) {
  return (
    <Card title={editando ? 'Editar aluno' : 'Novo aluno'}>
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
              onChange={(evento) => onAlterar('nome', evento.target.value)}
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
          <div className="col-md-4">
            <Input
              label="Matrícula"
              type="text"
              name="matricula"
              value={formulario.matricula}
              onChange={(evento) => onAlterar('matricula', evento.target.value)}
              error={erros.matricula}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Select
              label="Curso"
              name="cursoId"
              value={formulario.cursoId}
              onChange={(evento) => onAlterar('cursoId', evento.target.value)}
              options={opcoesCurso}
              placeholder="Selecione"
              error={erros.cursoId}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar aluno'}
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
