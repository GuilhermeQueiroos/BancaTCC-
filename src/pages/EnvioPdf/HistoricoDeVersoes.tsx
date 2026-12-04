import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import {
  formatarTamanho,
  rotuloStatusArquivoTcc,
  rotuloTipoArquivoTcc,
  varianteStatusArquivoTcc,
  type ArquivoTcc,
} from '../../models/ArquivoTcc';
import { formatarDataHora } from '../../models/Datas';

interface HistoricoDeVersoesProps {
  arquivos: ArquivoTcc[];
}

const colunas: Column<ArquivoTcc>[] = [
  { header: 'Versão', render: (arquivo) => `v${arquivo.versao}` },
  { header: 'Tipo', render: (arquivo) => rotuloTipoArquivoTcc[arquivo.tipo] },
  { header: 'Data', render: (arquivo) => formatarDataHora(arquivo.enviadoEm) },
  { header: 'Tamanho', render: (arquivo) => formatarTamanho(arquivo.tamanhoBytes) },
  {
    header: 'Status',
    render: (arquivo) => (
      <Badge variant={varianteStatusArquivoTcc[arquivo.status]}>
        {rotuloStatusArquivoTcc[arquivo.status]}
      </Badge>
    ),
  },
];

export default function HistoricoDeVersoes({ arquivos }: HistoricoDeVersoesProps) {
  return (
    <Card title="Histórico de versões">
      <Table
        columns={colunas}
        data={arquivos}
        rowKey={(arquivo) => arquivo.id}
        emptyMessage="Nenhuma versão enviada ainda."
        renderActions={(arquivo) => (
          <Button
            variant="outline-secondary"
            size="sm"
            disabled
            title={`${arquivo.nomeOriginal}: o JSON Server guarda apenas os metadados, sem o arquivo`}
            aria-label={`Baixar ${arquivo.nomeOriginal}`}
          >
            <i className="bi bi-download"></i>
          </Button>
        )}
      />
    </Card>
  );
}
