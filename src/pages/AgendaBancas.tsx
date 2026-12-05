import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Indicadores from '../components/Indicadores';
import type { OpcaoSelect } from '../components/Select';
import {
  bancasEmConflito,
  descreverLocalDaBanca,
  rotuloStatusBanca,
  validarReagendamento,
  type Banca,
  type StatusBanca,
} from '../models/Banca';
import { formatarDataHora } from '../models/Datas';
import type { MembroBanca } from '../models/MembroBanca';
import { periodoAtual, type PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Sala } from '../models/Sala';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import FiltrosDaAgenda from './AgendaBancas/FiltrosDaAgenda';
import ModalDeCancelamento from './AgendaBancas/ModalDeCancelamento';
import ModalDeDetalhes from './AgendaBancas/ModalDeDetalhes';
import ModalDeReagendamento, {
  type CampoReagendamento,
  type FormularioReagendamento,
} from './AgendaBancas/ModalDeReagendamento';
import TabelaDeBancas, { type LinhaDaAgenda } from './AgendaBancas/TabelaDeBancas';

interface DadosAgenda {
  linhas: LinhaDaAgenda[];
  bancas: Banca[];
  membros: MembroBanca[];
  salas: Sala[];
  periodo: PeriodoLetivo | null;
}

type TipoModal = 'DETALHES' | 'REAGENDAR' | 'CANCELAR';

interface ModalAberto {
  tipo: TipoModal;
  bancaId: number;
}

const statusDaBanca: StatusBanca[] = [
  'SOLICITADA',
  'CONFIRMADA',
  'REALIZADA',
  'CANCELADA',
  'REAGENDADA',
];

const opcoesStatus: OpcaoSelect[] = statusDaBanca.map((status) => ({
  value: status,
  label: rotuloStatusBanca[status],
}));

const carregarDados = async (): Promise<DadosAgenda> => {
  const [bancas, membros, tccs, alunos, usuarios, salas, professores, periodos] = await Promise.all(
    [
      bancaService.listar(),
      membroBancaService.listar(),
      tccService.listar(),
      alunoService.listar(),
      usuarioService.listar(),
      salaService.listar(),
      professorService.listarComUsuario(),
      periodoLetivoService.listar(),
    ],
  );

  const conflitos = bancasEmConflito(bancas);

  const linhas = bancas
    .flatMap((banca): LinhaDaAgenda[] => {
      const tcc = tccs.find((item) => item.id === banca.tccId);

      if (!tcc) {
        return [];
      }

      const aluno = alunos.find((item) => item.id === tcc.alunoId);
      const usuarioDoAluno = usuarios.find((item) => item.id === aluno?.usuarioId);

      return [
        {
          banca,
          tcc,
          usuarioIdDoAluno: usuarioDoAluno?.id ?? 0,
          nomeAluno: usuarioDoAluno?.nome ?? '',
          local: descreverLocalDaBanca(banca, salas),
          membros: membros
            .filter((membro) => membro.bancaId === banca.id)
            .map((membro) => {
              const professor = professores.find((item) => item.id === membro.professorId);

              return {
                id: membro.id,
                usuarioId: professor?.usuarioId ?? 0,
                professorId: membro.professorId,
                nome: professor?.usuario.nome ?? '',
                papel: membro.papel,
                statusConvite: membro.statusConvite,
              };
            }),
          emConflito: conflitos.has(banca.id),
        },
      ];
    })
    .sort((a, b) => a.banca.dataHoraInicio.localeCompare(b.banca.dataHoraInicio));

  return { linhas, bancas, membros, salas, periodo: periodoAtual(periodos) };
};

const contarPorStatus = (linhas: LinhaDaAgenda[], status: StatusBanca): number =>
  linhas.filter((linha) => linha.banca.status === status).length;

const escaparCsv = (valor: string): string => `"${valor.replaceAll('"', '""')}"`;

const exportarCsv = (linhas: LinhaDaAgenda[]) => {
  const cabecalho = ['Data e hora', 'Aluno', 'Título', 'Local', 'Membros', 'Status', 'Conflito'];
  const registros = linhas.map((linha) => [
    formatarDataHora(linha.banca.dataHoraInicio),
    linha.nomeAluno,
    linha.tcc.titulo,
    linha.local,
    linha.membros.map((membro) => membro.nome).join(', '),
    rotuloStatusBanca[linha.banca.status],
    linha.emConflito ? 'Sim' : 'Não',
  ]);
  const texto = [cabecalho, ...registros]
    .map((registro) => registro.map(escaparCsv).join(';'))
    .join('\r\n');

  const endereco = URL.createObjectURL(
    new Blob([`\uFEFF${texto}`], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = endereco;
  link.download = 'agenda-de-bancas.csv';
  link.click();
  URL.revokeObjectURL(endereco);
};

const formularioReagendamentoVazio: FormularioReagendamento = { data: '', hora: '', salaId: '' };

export default function AgendaBancas() {
  const [dados, setDados] = useState<DadosAgenda | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState<ModalAberto | null>(null);
  const [reagendamento, setReagendamento] = useState<FormularioReagendamento>(
    formularioReagendamentoVazio,
  );
  const [erroReagendamento, setErroReagendamento] = useState('');
  const [processando, setProcessando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    carregarDados()
      .then((resultado) => {
        if (ativo) {
          setDados(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar a agenda. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!dados) {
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

  const textoDaBusca = busca.trim().toLowerCase();
  const linhasFiltradas = dados.linhas.filter(
    (linha) =>
      (!status || linha.banca.status === status) &&
      (!textoDaBusca ||
        linha.nomeAluno.toLowerCase().includes(textoDaBusca) ||
        linha.tcc.titulo.toLowerCase().includes(textoDaBusca)),
  );
  const linhaDoModal = modal
    ? dados.linhas.find((linha) => linha.banca.id === modal.bancaId)
    : null;
  const opcoesSala: OpcaoSelect[] = dados.salas.map((sala) => ({
    value: String(sala.id),
    label: `${sala.nome} (bloco ${sala.bloco})`,
  }));

  const avisar = (linha: LinhaDaAgenda, mensagem: string) => {
    const destinatarios = new Set([
      linha.usuarioIdDoAluno,
      ...linha.membros.map((membro) => membro.usuarioId),
    ]);

    return Promise.all(
      [...destinatarios].map((usuarioId) =>
        notificacaoService.criar({
          usuarioId,
          bancaId: linha.banca.id,
          tipo: 'AGENDAMENTO',
          mensagem,
          lida: false,
          enviadaEm: new Date().toISOString(),
        }),
      ),
    );
  };

  const executar = async (acao: () => Promise<void>, sucesso: string, falha: string) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setProcessando(true);

    try {
      await acao();
      setMensagemSucesso(sucesso);
      setModal(null);
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro(falha);
    } finally {
      setProcessando(false);
    }
  };

  const handleConfirmar = async (linha: LinhaDaAgenda) => {
    if (linha.emConflito) {
      setMensagemSucesso('');
      setMensagemErro(
        'Esta banca está em conflito de sala. Reagende uma das bancas antes de confirmar.',
      );
      return;
    }

    await executar(
      async () => {
        await bancaService.atualizar(linha.banca.id, { status: 'CONFIRMADA' });
        await avisar(
          linha,
          `A banca de ${linha.nomeAluno} foi confirmada para ${formatarDataHora(linha.banca.dataHoraInicio)} em ${linha.local}.`,
        );
      },
      `Banca de ${linha.nomeAluno} confirmada com sucesso.`,
      'Não foi possível confirmar a banca. Tente novamente.',
    );
  };

  const handleAbrirReagendamento = (linha: LinhaDaAgenda) => {
    setReagendamento({
      data: linha.banca.dataHoraInicio.slice(0, 10),
      hora: linha.banca.dataHoraInicio.slice(11, 16),
      salaId: linha.banca.salaId === null ? '' : String(linha.banca.salaId),
    });
    setErroReagendamento('');
    setModal({ tipo: 'REAGENDAR', bancaId: linha.banca.id });
  };

  const handleAlterarReagendamento = (campo: CampoReagendamento, valor: string) => {
    setReagendamento((atual) => ({ ...atual, [campo]: valor }));
    setErroReagendamento('');
  };

  const handleConfirmarReagendamento = async () => {
    if (!linhaDoModal) {
      return;
    }

    const precisaDeSala = linhaDoModal.banca.modalidade !== 'REMOTA';

    if (precisaDeSala && !reagendamento.salaId) {
      setErroReagendamento('Escolha a sala.');
      return;
    }

    const salaId = precisaDeSala ? Number(reagendamento.salaId) : null;
    const erro = validarReagendamento({
      banca: linhaDoModal.banca,
      data: reagendamento.data,
      hora: reagendamento.hora,
      salaId,
      bancas: dados.bancas,
      membros: dados.membros,
      agora: new Date(),
    });

    if (erro) {
      setErroReagendamento(erro);
      return;
    }

    const dataHoraInicio = `${reagendamento.data}T${reagendamento.hora}:00`;
    const salaEscolhida = dados.salas.find((sala) => sala.id === salaId);

    await executar(
      async () => {
        await bancaService.atualizar(linhaDoModal.banca.id, { dataHoraInicio, salaId });
        await avisar(
          linhaDoModal,
          `A banca de ${linhaDoModal.nomeAluno} foi reagendada para ${formatarDataHora(dataHoraInicio)}${salaEscolhida ? ` na ${salaEscolhida.nome}` : ''}.`,
        );
      },
      `Banca de ${linhaDoModal.nomeAluno} reagendada com sucesso.`,
      'Não foi possível reagendar a banca. Tente novamente.',
    );
  };

  const handleConfirmarCancelamento = async () => {
    if (!linhaDoModal) {
      return;
    }

    await executar(
      async () => {
        await bancaService.atualizar(linhaDoModal.banca.id, { status: 'CANCELADA' });

        if (linhaDoModal.tcc.status === 'AGENDADO') {
          await tccService.atualizar(linhaDoModal.tcc.id, { status: 'APTO_BANCA' });
        }

        await avisar(
          linhaDoModal,
          `A banca de ${linhaDoModal.nomeAluno} marcada para ${formatarDataHora(linhaDoModal.banca.dataHoraInicio)} foi cancelada.`,
        );
      },
      `Banca de ${linhaDoModal.nomeAluno} cancelada.`,
      'Não foi possível cancelar a banca. Tente novamente.',
    );
  };

  const fecharModal = () => {
    if (!processando) {
      setModal(null);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">
          Agenda de bancas{dados.periodo ? ` · ${dados.periodo.descricao}` : ''}
        </h2>
        <p className="text-muted mb-0">
          Confirme, reagende ou cancele as bancas solicitadas pelos alunos.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <Indicadores
          itens={[
            {
              rotulo: 'Solicitadas',
              valor: contarPorStatus(dados.linhas, 'SOLICITADA'),
              icone: 'bi-hourglass-split',
              cor: 'warning',
            },
            {
              rotulo: 'Confirmadas',
              valor: contarPorStatus(dados.linhas, 'CONFIRMADA'),
              icone: 'bi-calendar-check',
              cor: 'primary',
            },
            {
              rotulo: 'Realizadas',
              valor: contarPorStatus(dados.linhas, 'REALIZADA'),
              icone: 'bi-patch-check',
              cor: 'success',
            },
            {
              rotulo: 'Conflitos',
              valor: dados.linhas.filter((linha) => linha.emConflito).length,
              icone: 'bi-exclamation-triangle',
              cor: 'danger',
            },
          ]}
        />
        <FiltrosDaAgenda
          busca={busca}
          status={status}
          opcoesStatus={opcoesStatus}
          podeExportar={linhasFiltradas.length > 0}
          onAlterarBusca={(evento) => setBusca(evento.target.value)}
          onAlterarStatus={(evento) => setStatus(evento.target.value)}
          onExportar={() => exportarCsv(linhasFiltradas)}
        />
        <TabelaDeBancas
          linhas={linhasFiltradas}
          ocupado={processando}
          onConfirmar={handleConfirmar}
          onReagendar={handleAbrirReagendamento}
          onDetalhes={(linha) => setModal({ tipo: 'DETALHES', bancaId: linha.banca.id })}
        />
      </div>

      <ModalDeDetalhes
        linha={modal?.tipo === 'DETALHES' ? (linhaDoModal ?? null) : null}
        onCancelarBanca={() => modal && setModal({ tipo: 'CANCELAR', bancaId: modal.bancaId })}
        onClose={fecharModal}
      />
      <ModalDeReagendamento
        show={modal?.tipo === 'REAGENDAR' && !!linhaDoModal}
        descricao={linhaDoModal ? `${linhaDoModal.nomeAluno} · ${linhaDoModal.tcc.titulo}` : ''}
        formulario={reagendamento}
        opcoesSala={opcoesSala}
        mostrarSala={linhaDoModal?.banca.modalidade !== 'REMOTA'}
        erro={erroReagendamento}
        enviando={processando}
        onAlterar={handleAlterarReagendamento}
        onConfirmar={handleConfirmarReagendamento}
        onClose={fecharModal}
      />
      <ModalDeCancelamento
        show={modal?.tipo === 'CANCELAR' && !!linhaDoModal}
        descricao={
          linhaDoModal
            ? `Deseja cancelar a banca de ${linhaDoModal.nomeAluno} em ${formatarDataHora(linhaDoModal.banca.dataHoraInicio)}?`
            : ''
        }
        enviando={processando}
        onConfirmar={handleConfirmarCancelamento}
        onClose={fecharModal}
      />
    </>
  );
}
