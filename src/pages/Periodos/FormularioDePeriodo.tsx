import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import type {
  CampoFormularioPeriodo,
  ErrosFormularioPeriodo,
  FormularioPeriodo,
} from '../../models/PeriodoLetivo';

interface FormularioDePeriodoProps {
  formulario: FormularioPeriodo;
  erros: ErrosFormularioPeriodo;
  editando: boolean;
  salvando: boolean;
  onAlterar: (campo: CampoFormularioPeriodo, valor: string) => void;
  onSalvar: () => void;
  onCancelar: () => void;
}

export default function FormularioDePeriodo({
  formulario,
  erros,
  editando,
  salvando,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDePeriodoProps) {
  return (
    <Card title={editando ? 'Editar período letivo' : 'Novo período letivo'}>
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
              label="Descrição"
              type="text"
              name="descricao"
              value={formulario.descricao}
              onChange={(evento) => onAlterar('descricao', evento.target.value)}
              placeholder="Ex.: 2026-2"
              error={erros.descricao}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Prazo do PDF pré-banca"
              type="date"
              name="prazoEnvioPreBanca"
              value={formulario.prazoEnvioPreBanca}
              onChange={(evento) => onAlterar('prazoEnvioPreBanca', evento.target.value)}
              error={erros.prazoEnvioPreBanca}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Prazo da versão final"
              type="date"
              name="prazoEnvioVersaoFinal"
              value={formulario.prazoEnvioVersaoFinal}
              onChange={(evento) => onAlterar('prazoEnvioVersaoFinal', evento.target.value)}
              error={erros.prazoEnvioVersaoFinal}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Início do agendamento"
              type="date"
              name="inicioAgendamento"
              value={formulario.inicioAgendamento}
              onChange={(evento) => onAlterar('inicioAgendamento', evento.target.value)}
              error={erros.inicioAgendamento}
              disabled={salvando}
            />
          </div>
          <div className="col-md-4">
            <Input
              label="Fim do agendamento"
              type="date"
              name="fimAgendamento"
              value={formulario.fimAgendamento}
              onChange={(evento) => onAlterar('fimAgendamento', evento.target.value)}
              error={erros.fimAgendamento}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <Button type="submit" disabled={salvando}>
            {editando ? 'Salvar alterações' : 'Adicionar período'}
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
