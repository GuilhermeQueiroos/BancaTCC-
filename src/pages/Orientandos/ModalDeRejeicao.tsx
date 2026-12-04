import type { ChangeEvent } from 'react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import TextArea from '../../components/TextArea';

interface ModalDeRejeicaoProps {
  show: boolean;
  descricao: string;
  observacao: string;
  erro: string;
  enviando: boolean;
  onAlterar: (evento: ChangeEvent<HTMLTextAreaElement>) => void;
  onConfirmar: () => void;
  onClose: () => void;
}

export default function ModalDeRejeicao({
  show,
  descricao,
  observacao,
  erro,
  enviando,
  onAlterar,
  onConfirmar,
  onClose,
}: ModalDeRejeicaoProps) {
  return (
    <Modal
      show={show}
      title="Rejeitar PDF"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={onConfirmar} disabled={enviando}>
            Rejeitar PDF
          </Button>
        </>
      }
    >
      <p className="text-muted">{descricao}</p>
      <TextArea
        label="Motivo da rejeição"
        name="observacao"
        value={observacao}
        onChange={onAlterar}
        rows={4}
        placeholder="Explique ao aluno o que precisa ser corrigido."
        error={erro}
        disabled={enviando}
      />
    </Modal>
  );
}
