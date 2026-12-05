import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Indicadores, { type Indicador } from '../components/Indicadores';
import NotificacoesRecentes from '../components/NotificacoesRecentes';
import ProximasBancas, { type ItemProximaBanca } from '../components/ProximasBancas';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { bancaEmAberto } from '../models/Banca';
import type { Notificacao } from '../models/Notificacao';
import { alunoService } from '../services/alunoService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

const LIMITE_LISTAS = 5;

interface DadosPainelProfessor {
  indicadores: Indicador[];
  proximas: ItemProximaBanca[];
  notificacoes: Notificacao[];
}

const carregarPainel = async (usuarioId: number): Promise<DadosPainelProfessor> => {
  const [professor, notificacoes] = await Promise.all([
    professorService.buscarPorUsuario(usuarioId),
    notificacaoService.listarRecentes(usuarioId, LIMITE_LISTAS),
  ]);

  const [orientandos, membros, bancas, avaliacoes, tccs, alunos, usuarios] = await Promise.all([
    professor ? tccService.listarPorOrientador(professor.id) : Promise.resolve([]),
    membroBancaService.listar(),
    bancaService.listar(),
    avaliacaoService.listar(),
    tccService.listar(),
    alunoService.listar(),
    usuarioService.listar(),
  ]);

  const meusMembros = membros.filter((membro) => membro.professorId === professor?.id);
  const bancaDe = (bancaId: number) => bancas.find((banca) => banca.id === bancaId);

  const convitesPendentes = meusMembros.filter((membro) => {
    const banca = bancaDe(membro.bancaId);
    return membro.statusConvite === 'PENDENTE' && banca !== undefined && bancaEmAberto(banca);
  });
  const confirmadas = meusMembros.filter(
    (membro) =>
      membro.statusConvite === 'ACEITO' && bancaDe(membro.bancaId)?.status === 'CONFIRMADA',
  );
  const avaliacoesPendentes = confirmadas.filter(
    (membro) =>
      membro.papel !== 'SUPLENTE' &&
      !avaliacoes.some((avaliacao) => avaliacao.membroBancaId === membro.id),
  );

  const agora = new Date();
  const proximas = confirmadas
    .flatMap((membro): ItemProximaBanca[] => {
      const banca = bancaDe(membro.bancaId);
      const tcc = tccs.find((item) => item.id === banca?.tccId);
      const aluno = alunos.find((item) => item.id === tcc?.alunoId);

      if (!banca || !tcc || new Date(banca.dataHoraInicio) < agora) {
        return [];
      }

      return [
        {
          id: banca.id,
          titulo: usuarios.find((item) => item.id === aluno?.usuarioId)?.nome ?? '',
          detalhe: tcc.titulo,
          dataHora: banca.dataHoraInicio,
        },
      ];
    })
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora))
    .slice(0, LIMITE_LISTAS);

  return {
    indicadores: [
      { rotulo: 'Orientandos', valor: orientandos.length, icone: 'bi-people', cor: 'primary' },
      {
        rotulo: 'Convites pendentes',
        valor: convitesPendentes.length,
        icone: 'bi-envelope',
        cor: 'warning',
      },
      {
        rotulo: 'Bancas confirmadas',
        valor: confirmadas.length,
        icone: 'bi-calendar-check',
        cor: 'success',
      },
      {
        rotulo: 'Avaliações pendentes',
        valor: avaliacoesPendentes.length,
        icone: 'bi-clipboard-check',
        cor: 'danger',
      },
    ],
    proximas,
    notificacoes,
  };
};

export default function PainelProfessor() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosPainelProfessor | null>(null);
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
        <p className="text-muted mb-0">Veja os seus orientandos, convites e bancas.</p>
      </div>

      <div className="d-flex flex-column gap-4">
        <Indicadores itens={dados.indicadores} />
        <div className="row g-4">
          <div className="col-lg-6">
            <ProximasBancas
              itens={dados.proximas}
              textoVazio="Você não tem bancas confirmadas pela frente."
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
