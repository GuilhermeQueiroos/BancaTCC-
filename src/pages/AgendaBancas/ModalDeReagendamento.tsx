import Alert from '../../components/Alert';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import Select, { type OpcaoSelect } from '../../components/Select';

export type CampoReagendamento = 'data' | 'hora' | 'salaId';

export interface FormularioReagendamento {
  data: string;
  hora: string;
  salaId: string;
}

interface ModalDeReagendamentoProps {
  show: boolean;
  descricao: string;
  formulario: FormularioReagendamento;
  opcoesSala: OpcaoSelect[];
  mostrarSala: boolean;
  erro: string;
  enviando: boolean;
  onAlterar: (campo: CampoReagendamento, valor: string) => void;
  onConfirmar: () => void;
  onClose: () => void;
}

export default function ModalDeReagendamento({
  show,
  descricao,
  formulario,
  opcoesSala,
  mostrarSala,
  erro,
  enviando,
  onAlterar,
  onConfirmar,
  onClose,
}: ModalDeReagendamentoProps) {
  return (
    <Modal
      show={show}
      title="Reagendar banca"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button onClick={onConfirmar} disabled={enviando}>
            Reagendar
          </Button>
        </>
      }
    >
      <p className="text-muted">{descricao}</p>
      {erro && <Alert variant="danger">{erro}</Alert>}
      <div className="row">
        <div className="col-sm-6">
          <Input
            label="Nova data"
            type="date"
            name="data"
            value={formulario.data}
            onChange={(evento) => onAlterar('data', evento.target.value)}
            disabled={enviando}
          />
        </div>
        <div className="col-sm-6">
          <Input
            label="Novo horário"
            type="time"
            name="hora"
            value={formulario.hora}
            onChange={(evento) => onAlterar('hora', evento.target.value)}
            disabled={enviando}
          />
        </div>
      </div>
      {mostrarSala && (
        <Select
          label="Sala"
          name="salaId"
          value={formulario.salaId}
          onChange={(evento) => onAlterar('salaId', evento.target.value)}
          options={opcoesSala}
          placeholder="Selecione"
          disabled={enviando}
        />
      )}
    </Modal>
  );
}
