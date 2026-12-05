import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import EstadoVazio from '../components/EstadoVazio';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { bancaVigente, descreverLocalDaBanca, type Banca } from '../models/Banca';
import type { Notificacao } from '../models/Notificacao';
import { montarPrazos, type PrazoPeriodo } from '../models/PeriodoLetivo';
import { montarEtapas, type Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import CartaoDePrazo from './PainelAluno/CartaoDePrazo';
import EtapasDoTcc from './PainelAluno/EtapasDoTcc';
import NotificacoesRecentes from '../components/NotificacoesRecentes';
import ResumoDaBanca from './PainelAluno/ResumoDaBanca';
import ResumoDoTcc from './PainelAluno/ResumoDoTcc';

const LIMITE_NOTIFICACOES = 5;

interface DadosPainelAluno {
  tcc: Tcc | null;
  nomeOrientador: string;
  banca: Banca | null;
  localDaBanca: string;
  prazos: PrazoPeriodo[];
  notificacoes: Notificacao[];
}

const carregarPainel = async (usuarioId: number): Promise<DadosPainelAluno> => {
  const [aluno, notificacoes] = await Promise.all([
    alunoService.buscarPorUsuario(usuarioId),
    notificacaoService.listarRecentes(usuarioId, LIMITE_NOTIFICACOES),
  ]);
  const tcc = aluno ? await tccService.buscarPorAluno(aluno.id) : null;

  if (!tcc) {
    return {
      tcc: null,
      nomeOrientador: '',
      banca: null,
      localDaBanca: '',
      prazos: [],
      notificacoes,
    };
  }

  const [orientador, periodo, bancas, salas] = await Promise.all([
    professorService.buscarComUsuario(tcc.orientadorId),
    periodoLetivoService.buscarPorId(tcc.periodoId),
    bancaService.listarPorTcc(tcc.id),
    salaService.listar(),
  ]);
  const banca = bancaVigente(bancas);

  return {
    tcc,
    nomeOrientador: orientador.usuario.nome,
    banca,
    localDaBanca: banca ? descreverLocalDaBanca(banca, salas) : '',
    prazos: montarPrazos(periodo, new Date()),
    notificacoes,
  };
};

export default function PainelAluno() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosPainelAluno | null>(null);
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

  const primeiroNome = usuario.nome.split(' ')[0];

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Olá, {primeiroNome}</h2>
        <p className="text-muted mb-0">Acompanhe o andamento do seu TCC e os próximos prazos.</p>
      </div>

      <div className="row g-4">
        {dados.tcc ? (
          <>
            <div className="col-12">
              <ResumoDoTcc
                titulo={dados.tcc.titulo}
                nomeOrientador={dados.nomeOrientador}
                status={dados.tcc.status}
              />
            </div>
            <div className="col-12">
              <EtapasDoTcc etapas={montarEtapas(dados.tcc.status)} />
            </div>
            {dados.banca && (
              <div className="col-12">
                <ResumoDaBanca banca={dados.banca} local={dados.localDaBanca} />
              </div>
            )}
          </>
        ) : (
          <div className="col-12">
            <EstadoVazio
              icone="bi-journal-plus"
              titulo="Você ainda não cadastrou o seu TCC"
              texto="Cadastre o seu trabalho para acompanhar as etapas, os prazos e a banca por aqui."
              acao={{ rotulo: 'Cadastrar TCC', caminho: '/tccs' }}
            />
          </div>
        )}

        {dados.prazos.map((prazo) => (
          <div key={prazo.titulo} className="col-12 col-md-4">
            <CartaoDePrazo prazo={prazo} />
          </div>
        ))}

        <div className="col-12">
          <NotificacoesRecentes notificacoes={dados.notificacoes} />
        </div>
      </div>
    </>
  );
}
