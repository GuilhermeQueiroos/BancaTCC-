import type { ChangeEvent } from 'react';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';

interface FiltrosDaAgendaProps {
  busca: string;
  status: string;
  opcoesStatus: OpcaoSelect[];
  podeExportar: boolean;
  onAlterarBusca: (evento: ChangeEvent<HTMLInputElement>) => void;
  onAlterarStatus: (evento: ChangeEvent<HTMLSelectElement>) => void;
  onExportar: () => void;
}

export default function FiltrosDaAgenda({
  busca,
  status,
  opcoesStatus,
  podeExportar,
  onAlterarBusca,
  onAlterarStatus,
  onExportar,
}: FiltrosDaAgendaProps) {
  return (
    <div className="row g-3 align-items-end">
      <div className="col-md-5">
        <Input
          label="Buscar"
          type="text"
          name="busca"
          value={busca}
          onChange={onAlterarBusca}
          placeholder="Nome do aluno ou título do TCC"
        />
      </div>
      <div className="col-md-4">
        <Select
          label="Status"
          name="status"
          value={status}
          onChange={onAlterarStatus}
          options={opcoesStatus}
          placeholder="Todos os status"
        />
      </div>
      <div className="col-md-3 mb-3">
        <div className="d-grid">
          <Button variant="outline-primary" onClick={onExportar} disabled={!podeExportar}>
            <i className="bi bi-download me-2"></i>
            Exportar CSV
          </Button>
        </div>
      </div>
    </div>
  );
}
