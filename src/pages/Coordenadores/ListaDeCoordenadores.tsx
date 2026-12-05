import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { formatarData } from '../../models/Datas';
import type { Usuario } from '../../models/Usuario';

interface ListaDeCoordenadoresProps {
  coordenadores: Usuario[];
  usuarioLogadoId: number;
  ocupado: boolean;
  onEditar: (coordenador: Usuario) => void;
  onExcluir: (coordenador: Usuario) => void;
}

export default function ListaDeCoordenadores({
  coordenadores,
  usuarioLogadoId,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDeCoordenadoresProps) {
  const colunas: Column<Usuario>[] = [
    {
      header: 'Nome',
      render: (coordenador) => (
        <>
          {coordenador.nome}
          {coordenador.id === usuarioLogadoId && (
            <span className="ms-2">
              <Badge variant="primary">Você</Badge>
            </span>
          )}
        </>
      ),
    },
    { header: 'E-mail', render: (coordenador) => coordenador.email },
    { header: 'Cadastrado em', render: (coordenador) => formatarData(coordenador.criadoEm) },
  ];

  return (
    <Card title="Coordenadores cadastrados">
      <Table
        columns={colunas}
        data={coordenadores}
        rowKey={(coordenador) => coordenador.id}
        emptyMessage="Nenhum coordenador cadastrado."
        renderActions={(coordenador) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(coordenador)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado || coordenador.id === usuarioLogadoId}
              onClick={() => onExcluir(coordenador)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
