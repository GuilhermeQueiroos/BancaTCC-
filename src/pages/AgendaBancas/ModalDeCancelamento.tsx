import Button from '../../components/Button';
import Modal from '../../components/Modal';

interface ModalDeCancelamentoProps {
  show: boolean;
  descricao: string;
  enviando: boolean;
  onConfirmar: () => void;
  onClose: () => void;
}

export default function ModalDeCancelamento({
  show,
  descricao,
  enviando,
  onConfirmar,
  onClose,
}: ModalDeCancelamentoProps) {
  return (
    <Modal
      show={show}
      title="Cancelar banca"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={enviando}>
            Voltar
          </Button>
          <Button variant="danger" onClick={onConfirmar} disabled={enviando}>
            Cancelar banca
          </Button>
        </>
      }
    >
      <p>{descricao}</p>
      <p className="text-muted mb-0">
        O aluno e os membros serão avisados, e o aluno poderá solicitar uma nova banca.
      </p>
    </Modal>
  );
}
