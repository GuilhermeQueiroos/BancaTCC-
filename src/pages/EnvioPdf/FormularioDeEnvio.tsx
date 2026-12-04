import type { ChangeEvent } from 'react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FileInput from '../../components/FileInput';
import Select, { type OpcaoSelect } from '../../components/Select';
import TextArea from '../../components/TextArea';
import type { TipoArquivoTcc } from '../../models/ArquivoTcc';

interface FormularioDeEnvioProps {
  opcoesTipo: OpcaoSelect[];
  tipo: TipoArquivoTcc;
  arquivo: File | null;
  observacao: string;
  erroArquivo: string;
  progresso: number | null;
  enviando: boolean;
  onAlterarTipo: (evento: ChangeEvent<HTMLSelectElement>) => void;
  onAlterarArquivo: (arquivo: File | null) => void;
  onAlterarObservacao: (evento: ChangeEvent<HTMLTextAreaElement>) => void;
  onEnviar: () => void;
}

export default function FormularioDeEnvio({
  opcoesTipo,
  tipo,
  arquivo,
  observacao,
  erroArquivo,
  progresso,
  enviando,
  onAlterarTipo,
  onAlterarArquivo,
  onAlterarObservacao,
  onEnviar,
}: FormularioDeEnvioProps) {
  return (
    <Card title="Enviar arquivo">
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onEnviar();
        }}
      >
        <Select
          label="Tipo de envio"
          name="tipo"
          options={opcoesTipo}
          value={tipo}
          onChange={onAlterarTipo}
          disabled={enviando}
        />
        <FileInput
          label="Arquivo PDF (até 20 MB)"
          accept="application/pdf"
          arquivo={arquivo}
          onChange={onAlterarArquivo}
          error={erroArquivo}
          progresso={progresso}
          disabled={enviando}
        />
        <TextArea
          label="Observação para o orientador"
          name="observacao"
          rows={3}
          placeholder="Descreva o que mudou nesta versão (opcional)"
          value={observacao}
          onChange={onAlterarObservacao}
          disabled={enviando}
        />
        <div className="d-grid">
          <Button type="submit" size="lg" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar arquivo'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
