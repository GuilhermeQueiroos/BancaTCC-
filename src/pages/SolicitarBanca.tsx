import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import EstadoVazio from '../components/EstadoVazio';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { ultimaVersaoAprovada, type ArquivoTcc } from '../models/ArquivoTcc';
import type { Aluno } from '../models/Aluno';
import {
  formularioBancaVazio,
  intervaloDaBanca,
  montarGradeHorarios,
  montarParticipantes,
  rotuloModalidadeBanca,
  temConflitoDeSala,
  validarSolicitacaoBanca,
  type Banca,
  type CampoFormularioBanca,
  type ErrosFormularioBanca,
  type FormularioBanca,
  type ModalidadeBanca,
  type NovaBanca,
} from '../models/Banca';
import { formatarData, formatarDataHora } from '../models/Datas';
import type { DisponibilidadeProfessor } from '../models/DisponibilidadeProfessor';
import { rotuloPapelMembroBanca, type MembroBanca } from '../models/MembroBanca';
import {
  diasUteisDaJanela,
  janelaDeAgendamentoAberta,
  periodoAtual,
  type PeriodoLetivo,
} from '../models/PeriodoLetivo';
import type { ProfessorComUsuario } from '../models/Professor';
import type { Sala } from '../models/Sala';
import { podeSolicitarBanca, rotuloStatusTcc, varianteStatusTcc, type Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoTccService } from '../services/arquivoTccService';
import { bancaService } from '../services/bancaService';
import { cursoService } from '../services/cursoService';
import { disponibilidadeProfessorService } from '../services/disponibilidadeProfessorService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import HorariosLivres from './SolicitarBanca/HorariosLivres';
import LocalDaBanca from './SolicitarBanca/LocalDaBanca';
import MembrosDaBanca from './SolicitarBanca/MembrosDaBanca';
import ResumoDaBanca, { type LinhaDoResumo } from './SolicitarBanca/ResumoDaBanca';

const LIMITE_DE_DIAS = 8;

interface DadosSolicitacao {
  aluno: Aluno | null;
  tcc: Tcc | null;
  periodo: PeriodoLetivo | null;
  professores: ProfessorComUsuario[];
  salas: Sala[];
  disponibilidades: DisponibilidadeProfessor[];
  bancas: Banca[];
  membros: MembroBanca[];
  arquivos: ArquivoTcc[];
  agora: Date;
}

const carregarDados = async (usuarioId: number): Promise<DadosSolicitacao> => {
  const [aluno, professores, salas, disponibilidades, bancas, membros, periodos] =
    await Promise.all([
      alunoService.buscarPorUsuario(usuarioId),
      professorService.listarComUsuario(),
      salaService.listar(),
      disponibilidadeProfessorService.listar(),
      bancaService.listar(),
      membroBancaService.listar(),
      periodoLetivoService.listar(),
    ]);
  const tcc = aluno ? await tccService.buscarPorAluno(aluno.id) : null;
  const arquivos = tcc ? await arquivoTccService.listarPorTcc(tcc.id) : [];
  const periodo = periodos.find((item) => item.id === tcc?.periodoId) ?? periodoAtual(periodos);

  return {
    aluno,
    tcc,
    periodo,
    professores,
    salas,
    disponibilidades,
    bancas,
    membros,
    arquivos,
    agora: new Date(),
  };
};

const nomeDoProfessor = (professores: ProfessorComUsuario[], id: number): string =>
  professores.find((professor) => professor.id === id)?.usuario.nome ?? '';

export default function SolicitarBanca() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosSolicitacao | null>(null);
  const [formulario, setFormulario] = useState<FormularioBanca>(formularioBancaVazio);
  const [erros, setErros] = useState<ErrosFormularioBanca>({});
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    carregarDados(usuario.id)
      .then((resultado) => {
        if (ativo) {
          setDados(resultado);
          setFormulario((atual) => ({
            ...atual,
            presidenteId: resultado.tcc ? String(resultado.tcc.orientadorId) : '',
          }));
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os dados. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (!dados || !usuario) {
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

  const { aluno, tcc, periodo, professores, salas, arquivos, agora } = dados;

  const cabecalho = (
    <div className="mb-4">
      <h2 className="mb-1">Solicitar banca</h2>
      <p className="text-muted mb-0">
        Escolha os membros, um horário livre em comum e o local da sua defesa.
      </p>
    </div>
  );

  if (!tcc) {
    return (
      <>
        {cabecalho}
        <EstadoVazio
          icone="bi-calendar-plus"
          titulo="Cadastre o seu TCC primeiro"
          texto="Para solicitar a banca, o seu trabalho precisa estar cadastrado e ter o PDF pré-banca aprovado."
          acao={{ rotulo: 'Cadastrar TCC', caminho: '/tccs' }}
        />
      </>
    );
  }

  if (!podeSolicitarBanca(tcc.status)) {
    return (
      <>
        {cabecalho}
        {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
        <EstadoVazio
          icone="bi-hourglass-split"
          titulo="A banca ainda não pode ser solicitada"
          texto="Ela é liberada quando o orientador aprova o PDF pré-banca e o TCC fica apto para banca."
          acao={{ rotulo: 'Ir para o envio do PDF', caminho: '/envio-pdf' }}
        >
          <p className="mb-4">
            Situação atual do seu TCC:{' '}
            <Badge variant={varianteStatusTcc[tcc.status]}>{rotuloStatusTcc[tcc.status]}</Badge>
          </p>
        </EstadoVazio>
      </>
    );
  }

  const duracaoMinutos = Number(formulario.duracaoMinutos);
  const titularesIds = [
    formulario.presidenteId,
    formulario.avaliadorUmId,
    formulario.avaliadorDoisId,
  ]
    .filter((id) => id !== '')
    .map(Number);
  const titularesCompletos = titularesIds.length === 3;
  const salaId =
    formulario.modalidade === 'REMOTA' || formulario.salaId === ''
      ? null
      : Number(formulario.salaId);
  const janelaAberta = periodo ? janelaDeAgendamentoAberta(periodo, agora) : false;
  const dias = periodo ? diasUteisDaJanela(periodo, agora, LIMITE_DE_DIAS) : [];

  const celulas = titularesCompletos
    ? montarGradeHorarios({
        dias,
        duracaoMinutos,
        agora,
        professorIds: titularesIds,
        salaId,
        disponibilidades: dados.disponibilidades,
        bancas: dados.bancas,
        membros: dados.membros,
      })
    : [];

  const horarioEscolhido = celulas.find((celula) => celula.inicio === formulario.horario);
  const horarioLivre = horarioEscolhido?.situacao === 'LIVRE' ? formulario.horario : '';

  const mensagemDaGrade = !titularesCompletos
    ? 'Escolha o presidente e os dois avaliadores para ver os horários livres em comum.'
    : dias.length === 0
      ? 'Não há dias disponíveis dentro da janela de agendamento.'
      : '';

  const handleAlterar = (campo: CampoFormularioBanca, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleAlterarModalidade = (modalidade: ModalidadeBanca) => {
    setFormulario((atual) => ({ ...atual, modalidade }));
  };

  const participantes = montarParticipantes(formulario);
  const nomeDaSala = salas.find((sala) => sala.id === salaId)?.nome ?? '';

  const linhasDoResumo: LinhaDoResumo[] = [
    ...participantes.map((participante) => ({
      rotulo: rotuloPapelMembroBanca[participante.papel],
      valor: nomeDoProfessor(professores, participante.professorId),
    })),
    {
      rotulo: 'data e hora',
      valor: horarioLivre ? formatarDataHora(horarioLivre) : 'não escolhido',
    },
    { rotulo: 'modalidade', valor: rotuloModalidadeBanca[formulario.modalidade] },
    ...(formulario.modalidade === 'REMOTA'
      ? []
      : [{ rotulo: 'sala', valor: nomeDaSala || 'não escolhida' }]),
    ...(formulario.modalidade === 'PRESENCIAL'
      ? []
      : [{ rotulo: 'link', valor: formulario.linkRemoto.trim() || 'não informado' }]),
    { rotulo: 'duração', valor: `${duracaoMinutos} minutos` },
  ];

  const handleSolicitar = () => {
    setMensagemErro('');
    const novosErros = validarSolicitacaoBanca({ ...formulario, horario: horarioLivre });
    setErros(novosErros);

    if (Object.keys(novosErros).length === 0) {
      setConfirmando(true);
    }
  };

  const registrarSolicitacao = async (alunoAtual: Aluno, tccAtual: Tcc) => {
    const arquivoAvaliado = ultimaVersaoAprovada(arquivos);

    if (!arquivoAvaliado) {
      throw new Error('Nenhuma versão aprovada do PDF');
    }

    const bancasAtuais = await bancaService.listar();
    const intervalo = intervaloDaBanca({
      dataHoraInicio: horarioLivre,
      duracaoMinutos,
    });

    if (salaId !== null && temConflitoDeSala(intervalo, salaId, bancasAtuais)) {
      return false;
    }

    const novaBanca: NovaBanca = {
      tccId: tccAtual.id,
      salaId,
      arquivoAvaliadoId: arquivoAvaliado.id,
      dataHoraInicio: horarioLivre,
      duracaoMinutos,
      modalidade: formulario.modalidade,
      ...(formulario.modalidade === 'PRESENCIAL'
        ? {}
        : { linkRemoto: formulario.linkRemoto.trim() }),
      status: 'SOLICITADA',
      criadoEm: new Date().toISOString(),
    };
    const banca = await bancaService.criar(novaBanca);
    const dataFormatada = formatarDataHora(horarioLivre);
    const enviadaEm = new Date().toISOString();

    await Promise.all(
      participantes.map((participante) =>
        membroBancaService.criar({
          bancaId: banca.id,
          professorId: participante.professorId,
          papel: participante.papel,
          statusConvite: 'PENDENTE',
        }),
      ),
    );

    const convites = participantes.flatMap((participante) => {
      const professor = professores.find((item) => item.id === participante.professorId);
      return professor
        ? [
            notificacaoService.criar({
              usuarioId: professor.usuario.id,
              bancaId: banca.id,
              tipo: 'CONVITE',
              mensagem: `${usuario.nome} solicitou uma banca em ${dataFormatada}. Você foi convidado como ${rotuloPapelMembroBanca[participante.papel]}.`,
              lida: false,
              enviadaEm,
            }),
          ]
        : [];
    });

    const curso = await cursoService.buscarPorId(alunoAtual.cursoId);
    const avisoAoCoordenador = notificacaoService.criar({
      usuarioId: curso.coordenadorId,
      bancaId: banca.id,
      tipo: 'AGENDAMENTO',
      mensagem: `${usuario.nome} solicitou uma banca para ${dataFormatada}. Confirme o agendamento na agenda de bancas.`,
      lida: false,
      enviadaEm,
    });

    await Promise.all([...convites, avisoAoCoordenador]);
    await tccService.atualizar(tccAtual.id, { status: 'AGENDADO' });

    return true;
  };

  const handleConfirmar = async () => {
    if (!aluno) {
      return;
    }

    setEnviando(true);
    setMensagemErro('');

    try {
      const registrada = await registrarSolicitacao(aluno, tcc);
      setConfirmando(false);

      if (registrada) {
        setMensagemSucesso(
          'Solicitação enviada com sucesso. Os professores foram convidados e o coordenador vai confirmar o agendamento.',
        );
        setDados({ ...dados, tcc: { ...tcc, status: 'AGENDADO' } });
      } else {
        setMensagemErro(
          'Conflito de sala: outra banca acabou de ocupar esta sala neste horário. Escolha outro horário.',
        );
      }
    } catch {
      setConfirmando(false);
      setMensagemErro('Não foi possível enviar a solicitação. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      {cabecalho}

      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {periodo && !janelaAberta && (
        <Alert variant="warning">
          A janela de agendamento está fechada. Ela vai de {formatarData(periodo.inicioAgendamento)}{' '}
          a {formatarData(periodo.fimAgendamento)}.
        </Alert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="d-grid gap-4">
            <MembrosDaBanca
              formulario={formulario}
              erros={erros}
              professores={professores}
              orientadorId={tcc.orientadorId}
              onAlterar={handleAlterar}
            />
            <HorariosLivres
              dias={dias}
              celulas={celulas}
              selecionado={horarioLivre}
              mensagem={mensagemDaGrade}
              erro={erros.horario}
              onSelecionar={(inicio) => handleAlterar('horario', inicio)}
            />
          </div>
        </div>
        <div className="col-12 col-xl-5">
          <div className="d-grid gap-4">
            <LocalDaBanca
              formulario={formulario}
              erros={erros}
              salas={salas}
              onAlterar={handleAlterar}
              onAlterarModalidade={handleAlterarModalidade}
            />
            <ResumoDaBanca
              tituloDoTcc={tcc.titulo}
              linhas={linhasDoResumo}
              enviando={enviando}
              onEnviar={handleSolicitar}
            />
          </div>
        </div>
      </div>

      <Modal
        show={confirmando}
        title="Confirmar solicitação de banca"
        onClose={() => setConfirmando(false)}
        footer={
          <>
            <Button
              variant="outline-secondary"
              onClick={() => setConfirmando(false)}
              disabled={enviando}
            >
              Voltar
            </Button>
            <Button onClick={handleConfirmar} disabled={enviando}>
              {enviando ? 'Enviando...' : 'Confirmar solicitação'}
            </Button>
          </>
        }
      >
        <p className="mb-2">Você está solicitando a banca para:</p>
        <p className="fw-semibold mb-2">{horarioLivre ? formatarDataHora(horarioLivre) : ''}</p>
        <p className="text-muted mb-0">
          Os professores escolhidos receberão um convite e o coordenador confirmará o agendamento.
        </p>
      </Modal>
    </>
  );
}
