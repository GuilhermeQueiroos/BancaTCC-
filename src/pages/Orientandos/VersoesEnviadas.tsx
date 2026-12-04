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
import type { Orientando } from './ListaDeOrientandos';

export interface VersaoDoOrientando {
  arquivo: ArquivoTcc;
  orientando: Orientando;
}

interface VersoesEnviadasProps {
  versoes: VersaoDoOrientando[];
  ocupado: boolean;
  onAprovar: (versao: VersaoDoOrientando) => void;
  onRejeitar: (versao: VersaoDoOrientando) => void;
}

const colunas: Column<VersaoDoOrientando>[] = [
  { header: 'Aluno', render: (versao) => versao.orientando.nomeAluno },
  {
    header: 'Versão',
    render: (versao) => `v${versao.arquivo.versao} · ${rotuloTipoArquivoTcc[versao.arquivo.tipo]}`,
  },
  { header: 'Enviado em', render: (versao) => formatarDataHora(versao.arquivo.enviadoEm) },
  { header: 'Tamanho', render: (versao) => formatarTamanho(versao.arquivo.tamanhoBytes) },
  {
    header: 'Status',
    render: (versao) => (
      <Badge variant={varianteStatusArquivoTcc[versao.arquivo.status]}>
        {rotuloStatusArquivoTcc[versao.arquivo.status]}
      </Badge>
    ),
  },
  {
    header: 'Observação',
    render: (versao) => <small className="text-muted">{versao.arquivo.observacao ?? '-'}</small>,
  },
];

export default function VersoesEnviadas({
  versoes,
  ocupado,
  onAprovar,
  onRejeitar,
}: VersoesEnviadasProps) {
  return (
    <Card title="Versões enviadas">
      <Table
        columns={colunas}
        data={versoes}
        rowKey={(versao) => versao.arquivo.id}
        emptyMessage="Nenhum PDF enviado pelos seus orientandos."
        renderActions={(versao) =>
          versao.arquivo.status === 'PENDENTE' ? (
            <div className="d-flex gap-2">
              <Button
                variant="success"
                size="sm"
                disabled={ocupado}
                onClick={() => onAprovar(versao)}
              >
                Aprovar
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                disabled={ocupado}
                onClick={() => onRejeitar(versao)}
              >
                Rejeitar
              </Button>
            </div>
          ) : null
        }
      />
    </Card>
  );
}
