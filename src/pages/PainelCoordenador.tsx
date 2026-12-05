import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Indicadores, { type Indicador } from '../components/Indicadores';
import NotificacoesRecentes from '../components/NotificacoesRecentes';
import ProximasBancas, { type ItemProximaBanca } from '../components/ProximasBancas';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { bancaEmAberto, bancasEmConflito, descreverLocalDaBanca } from '../models/Banca';
import type { Notificacao } from '../models/Notificacao';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { notificacaoService } from '../services/notificacaoService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

const LIMITE_LISTAS = 5;

interface DadosPainelCoordenador {
  indicadores: Indicador[];
  proximas: ItemProximaBanca[];
  notificacoes: Notificacao[];
}

const carregarPainel = async (usuarioId: number): Promise<DadosPainelCoordenador> => {
  const [bancas, tccs, alunos, usuarios, salas, notificacoes] = await Promise.all([
    bancaService.listar(),
    tccService.listar(),
    alunoService.listar(),
    usuarioService.listar(),
    salaService.listar(),
    notificacaoService.listarRecentes(usuarioId, LIMITE_LISTAS),
  ]);

  const agora = new Date();
  const abertas = bancas.filter(bancaEmAberto);
  const aptosSemBanca = tccs.filter(
    (tcc) => tcc.status === 'APTO_BANCA' && !abertas.some((banca) => banca.tccId === tcc.id),
  );

  const proximas = abertas
    .filter((banca) => new Date(banca.dataHoraInicio) >= agora)
    .sort((a, b) => a.dataHoraInicio.localeCompare(b.dataHoraInicio))
    .slice(0, LIMITE_LISTAS)
    .map((banca): ItemProximaBanca => {
      const tcc = tccs.find((item) => item.id === banca.tccId);
      const aluno = alunos.find((item) => item.id === tcc?.alunoId);

      return {
        id: banca.id,
        titulo: usuarios.find((item) => item.id === aluno?.usuarioId)?.nome ?? '',
        detalhe: descreverLocalDaBanca(banca, salas),
        dataHora: banca.dataHoraInicio,
      };
    });

  return {
    indicadores: [
      {
        rotulo: 'Aguardando confirmação',
        valor: abertas.filter((banca) => banca.status === 'SOLICITADA').length,
        icone: 'bi-hourglass-split',
        cor: 'warning',
      },
      {
        rotulo: 'Bancas confirmadas',
        valor: abertas.filter((banca) => banca.status === 'CONFIRMADA').length,
        icone: 'bi-calendar-check',
        cor: 'primary',
      },
      {
        rotulo: 'TCCs aptos sem banca',
        valor: aptosSemBanca.length,
        icone: 'bi-journal-check',
        cor: 'info',
      },
      {
        rotulo: 'Conflitos de sala',
        valor: bancasEmConflito(bancas).size,
        icone: 'bi-exclamation-triangle',
        cor: 'danger',
      },
    ],
    proximas,
    notificacoes,
  };
};

export default function PainelCoordenador() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosPainelCoordenador | null>(null);
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    carregarPainel(usuario.id)
      .then((resultado) => {
        if (ativo) {
          setDados(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar o painel. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (mensagemErro) {
    return <Alert variant="danger">{mensagemErro}</Alert>;
  }

  if (!dados || !usuario) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Olá, {usuario.nome.split(' ')[0]}</h2>
        <p className="text-muted mb-0">Acompanhe a agenda das bancas e as pendências do período.</p>
      </div>

      <div className="d-flex flex-column gap-4">
        <Indicadores itens={dados.indicadores} />
        <div className="row g-4">
          <div className="col-lg-6">
            <ProximasBancas
              itens={dados.proximas}
              textoVazio="Não há bancas agendadas pela frente."
            />
          </div>
          <div className="col-lg-6">
            <NotificacoesRecentes notificacoes={dados.notificacoes} />
          </div>
        </div>
      </div>
    </>
  );
}
