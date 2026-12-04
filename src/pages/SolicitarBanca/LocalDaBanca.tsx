import Card from '../../components/Card';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import {
  duracoesDaBanca,
  modalidadesBanca,
  rotuloModalidadeBanca,
  type CampoFormularioBanca,
  type ErrosFormularioBanca,
  type FormularioBanca,
  type ModalidadeBanca,
} from '../../models/Banca';
import type { Sala } from '../../models/Sala';

interface LocalDaBancaProps {
  formulario: FormularioBanca;
  erros: ErrosFormularioBanca;
  salas: Sala[];
  onAlterar: (campo: CampoFormularioBanca, valor: string) => void;
  onAlterarModalidade: (modalidade: ModalidadeBanca) => void;
}

const opcoesDuracao: OpcaoSelect[] = duracoesDaBanca.map((minutos) => ({
  value: String(minutos),
  label: `${minutos} minutos`,
}));

export default function LocalDaBanca({
  formulario,
  erros,
  salas,
  onAlterar,
  onAlterarModalidade,
}: LocalDaBancaProps) {
  const opcoesSala: OpcaoSelect[] = salas.map((sala) => ({
    value: String(sala.id),
    label: `${sala.nome} (bloco ${sala.bloco}, ${sala.capacidade} lugares${sala.possuiProjetor ? ', projetor' : ''})`,
  }));

  return (
    <Card title="3. Local e modalidade">
      <ul className="nav nav-tabs mb-3" role="tablist">
        {modalidadesBanca.map((modalidade) => (
          <li key={modalidade} className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={formulario.modalidade === modalidade}
              className={`nav-link ${formulario.modalidade === modalidade ? 'active' : ''}`}
              onClick={() => onAlterarModalidade(modalidade)}
            >
              {rotuloModalidadeBanca[modalidade]}
            </button>
          </li>
        ))}
      </ul>

      {formulario.modalidade !== 'REMOTA' && (
        <Select
          label="Sala"
          name="salaId"
          placeholder="Escolha a sala"
          options={opcoesSala}
          value={formulario.salaId}
          onChange={(evento) => onAlterar('salaId', evento.target.value)}
          error={erros.salaId}
        />
      )}

      {formulario.modalidade !== 'PRESENCIAL' && (
        <Input
          label="Link da reunião"
          type="text"
          name="linkRemoto"
          placeholder="https://meet.exemplo.com/sala"
          value={formulario.linkRemoto}
          onChange={(evento) => onAlterar('linkRemoto', evento.target.value)}
          error={erros.linkRemoto}
        />
      )}

      <Select
        label="Duração"
        name="duracaoMinutos"
        options={opcoesDuracao}
        value={formulario.duracaoMinutos}
        onChange={(evento) => onAlterar('duracaoMinutos', evento.target.value)}
      />
    </Card>
  );
}
