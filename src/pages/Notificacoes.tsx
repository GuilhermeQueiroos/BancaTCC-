import { useEffect, useState, type ChangeEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Select from '../components/Select';
import Table, { type Column } from '../components/Table';
import { useNotificacoes } from '../contexts/NotificacoesContext';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { formatarDataHora } from '../models/Datas';
import {
  rotuloTipoNotificacao,
  varianteTipoNotificacao,
  type Notificacao,
} from '../models/Notificacao';
import { notificacaoService } from '../services/notificacaoService';

type FiltroNotificacoes = 'TODAS' | 'NAO_LIDAS';

const opcoesFiltro = [
  { value: 'TODAS', label: 'Todas' },
  { value: 'NAO_LIDAS', label: 'Não lidas' },
];

export default function Notificacoes() {
  const { usuario } = useUsuarioLogado();
  const { recarregar } = useNotificacoes();
  const [notificacoes, setNotificacoes] = useState<Notificacao[] | null>(null);
  const [filtro, setFiltro] = useState<FiltroNotificacoes>('TODAS');
  const [atualizando, setAtualizando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    notificacaoService
      .listarPorUsuario(usuario.id)
      .then((resultado) => {
        if (ativo) {
          setNotificacoes(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar as notificações. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (!notificacoes) {
    return mensagemErro ? (
      <Alert variant="danger">{mensagemErro}</Alert>
    ) : (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  const naoLidas = notificacoes.filter((notificacao) => !notificacao.lida);
  const visiveis = filtro === 'NAO_LIDAS' ? naoLidas : notificacoes;

  const handleFiltrar = (evento: ChangeEvent<HTMLSelectElement>) => {
    setFiltro(evento.target.value === 'NAO_LIDAS' ? 'NAO_LIDAS' : 'TODAS');
  };

  const marcarComoLidas = async (alvos: Notificacao[]) => {
    setAtualizando(true);
    setMensagemErro('');

    try {
      await Promise.all(alvos.map((alvo) => notificacaoService.atualizar(alvo.id, { lida: true })));
      const idsAtualizados = new Set(alvos.map((alvo) => alvo.id));
      setNotificacoes(
        notificacoes.map((item) => (idsAtualizados.has(item.id) ? { ...item, lida: true } : item)),
      );
      recarregar();
    } catch {
      setMensagemErro('Não foi possível atualizar as notificações. Tente novamente.');
    } finally {
      setAtualizando(false);
    }
  };

  const colunas: Column<Notificacao>[] = [
    {
      header: 'Tipo',
      render: (notificacao) => (
        <Badge variant={varianteTipoNotificacao[notificacao.tipo]}>
          {rotuloTipoNotificacao[notificacao.tipo]}
        </Badge>
      ),
    },
    {
      header: 'Mensagem',
      render: (notificacao) => (
        <span className={notificacao.lida ? '' : 'fw-semibold'}>{notificacao.mensagem}</span>
      ),
    },
    { header: 'Data', render: (notificacao) => formatarDataHora(notificacao.enviadaEm) },
    {
      header: 'Situação',
      render: (notificacao) =>
        notificacao.lida ? (
          <Badge variant="secondary">Lida</Badge>
        ) : (
          <Badge variant="primary">Nova</Badge>
        ),
    },
  ];

  return (
    <>
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">Notificações</h2>
          <p className="text-muted mb-0">
            {naoLidas.length === 0
              ? 'Você não tem notificações novas.'
              : `Você tem ${naoLidas.length} ${naoLidas.length === 1 ? 'notificação nova' : 'notificações novas'}.`}
          </p>
        </div>
        <Button
          variant="outline-primary"
          disabled={atualizando || naoLidas.length === 0}
          onClick={() => marcarComoLidas(naoLidas)}
        >
          Marcar todas como lidas
        </Button>
      </div>

      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <Card>
        <div className="col-12 col-md-4 col-lg-3">
          <Select
            label="Exibir"
            name="filtro"
            options={opcoesFiltro}
            value={filtro}
            onChange={handleFiltrar}
          />
        </div>
        <Table
          columns={colunas}
          data={visiveis}
          rowKey={(notificacao) => notificacao.id}
          emptyMessage="Nenhuma notificação para exibir."
          renderActions={(notificacao) =>
            notificacao.lida ? null : (
              <Button
                variant="outline-primary"
                size="sm"
                disabled={atualizando}
                onClick={() => marcarComoLidas([notificacao])}
              >
                Marcar como lida
              </Button>
            )
          }
        />
      </Card>
    </>
  );
}
