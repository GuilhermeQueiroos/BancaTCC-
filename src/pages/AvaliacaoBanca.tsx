import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Select from '../components/Select';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  calcularNotaFinal,
  definirResultado,
  formatarNota,
  somarNotas,
  type Avaliacao,
  type FormularioAvaliacao,
} from '../models/Avaliacao';
import type { Banca } from '../models/Banca';
import { formatarDataHora } from '../models/Datas';
import { rotuloPapelMembroBanca } from '../models/MembroBanca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Professor } from '../models/Professor';
import type { Sala } from '../models/Sala';
import { rotuloStatusTcc, type Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { arquivoTccService } from '../services/arquivoTccService';
import AvaliacaoRegistrada from './AvaliacaoBanca/AvaliacaoRegistrada';
import DadosDaBanca, { type MembroDaComposicao } from './AvaliacaoBanca/DadosDaBanca';
import FormularioDeAvaliacao from './AvaliacaoBanca/FormularioDeAvaliacao';

interface BancaParaAvaliar {
  banca: Banca;
  tcc: Tcc;
  usuarioIdDoAluno: number;
  nomeAluno: string;
  nomeDoArquivo: string;
  local: string;
  composicao: MembroDaComposicao[];
  meuMembro: MembroBanca;
  minhaAvaliacao: Avaliacao | null;
}

interface DadosAvaliacao {
  professor: Professor | null;
  bancas: BancaParaAvaliar[];
}

const descreverLocal = (banca: Banca, salas: Sala[]): string => {
  const sala = salas.find((item) => item.id === banca.salaId);
  const partes = [sala?.nome, banca.linkRemoto].filter((parte): parte is string => !!parte);
  return partes.length > 0 ? partes.join(' · ') : 'Local não informado';
};

const carregarDados = async (usuarioId: number): Promise<DadosAvaliacao> => {
  const professor = await professorService.buscarPorUsuario(usuarioId);

  if (!professor) {
    return { professor: null, bancas: [] };
  }

  const [membros, bancas, tccs, alunos, usuarios, arquivos, salas, professores, avaliacoes] =
    await Promise.all([
      membroBancaService.listar(),
      bancaService.listar(),
      tccService.listar(),
      alunoService.listar(),
      usuarioService.listar(),
      arquivoTccService.listar(),
      salaService.listar(),
      professorService.listarComUsuario(),
      avaliacaoService.listar(),
    ]);

  const meusMembros = membros.filter(
    (membro) =>
      membro.professorId === professor.id &&
      membro.papel !== 'SUPLENTE' &&
      membro.statusConvite === 'ACEITO',
  );

  const bancasParaAvaliar = meusMembros.flatMap((meuMembro): BancaParaAvaliar[] => {
    const banca = bancas.find((item) => item.id === meuMembro.bancaId);
    const tcc = tccs.find((item) => item.id === banca?.tccId);

    if (!banca || !tcc || (banca.status !== 'CONFIRMADA' && banca.status !== 'REALIZADA')) {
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
        nomeDoArquivo:
          arquivos.find((item) => item.id === banca.arquivoAvaliadoId)?.nomeOriginal ?? '',
        local: descreverLocal(banca, salas),
        composicao: membros
          .filter((membro) => membro.bancaId === banca.id)
          .map((membro) => ({
            id: membro.id,
            nome: professores.find((item) => item.id === membro.professorId)?.usuario.nome ?? '',
            papel: rotuloPapelMembroBanca[membro.papel],
          })),
        meuMembro,
        minhaAvaliacao: avaliacoes.find((item) => item.membroBancaId === meuMembro.id) ?? null,
      },
    ];
  });

  return { professor, bancas: bancasParaAvaliar };
};

const concluirBancaSeCompleta = async (item: BancaParaAvaliar): Promise<string> => {
  const [membros, avaliacoes, banca] = await Promise.all([
    membroBancaService.listar(),
    avaliacaoService.listar(),
    bancaService.buscarPorId(item.banca.id),
  ]);

  const avaliadores = membros.filter(
    (membro) =>
      membro.bancaId === banca.id &&
      membro.papel !== 'SUPLENTE' &&
      membro.statusConvite === 'ACEITO',
  );
  const notas = avaliadores.flatMap((membro) => {
    const avaliacao = avaliacoes.find((registro) => registro.membroBancaId === membro.id);
    return avaliacao ? [avaliacao.nota] : [];
  });

  if (notas.length < avaliadores.length) {
    return '';
  }

  const notaFinal = calcularNotaFinal(notas);
  const resultado = definirResultado(notaFinal, banca.prazoCorrecoes !== undefined);
  const resumo = `${rotuloStatusTcc[resultado]} com nota final ${formatarNota(notaFinal)}`;

  await bancaService.atualizar(banca.id, { status: 'REALIZADA', notaFinal, resultado });
  await tccService.atualizar(item.tcc.id, { status: resultado });
  await notificacaoService.criar({
    usuarioId: item.usuarioIdDoAluno,
    bancaId: banca.id,
    tipo: 'RESULTADO',
    mensagem: `Resultado da sua banca: ${resumo}.`,
    lida: false,
    enviadaEm: new Date().toISOString(),
  });

  return resumo;
};

export default function AvaliacaoBanca() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosAvaliacao | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [bancaEscolhida, setBancaEscolhida] = useState('');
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
  }, [usuario, atualizacao]);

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

  const item =
    dados.bancas.find((registro) => String(registro.banca.id) === bancaEscolhida) ??
    dados.bancas.at(0);

  const opcoesBanca = dados.bancas.map((registro) => ({
    value: String(registro.banca.id),
    label: `${registro.nomeAluno} · ${formatarDataHora(registro.banca.dataHoraInicio)}`,
  }));

  const handleRegistrar = async (
    registro: BancaParaAvaliar,
    formulario: FormularioAvaliacao,
  ): Promise<boolean> => {
    setMensagemSucesso('');
    setMensagemErro('');
    setEnviando(true);

    try {
      await avaliacaoService.criar({
        membroBancaId: registro.meuMembro.id,
        nota: somarNotas(formulario.notas),
        parecer: formulario.parecer.trim(),
        registradaEm: new Date().toISOString(),
      });

      if (formulario.exigirCorrecoes) {
        const periodo = await periodoLetivoService.buscarPorId(registro.tcc.periodoId);
        await bancaService.atualizar(registro.banca.id, {
          prazoCorrecoes: periodo.prazoEnvioVersaoFinal,
        });
      }

      const resultado = await concluirBancaSeCompleta(registro);

      setMensagemSucesso(
        resultado
          ? `Avaliação registrada. Todos os avaliadores já votaram: ${resultado}.`
          : 'Avaliação registrada. O resultado sai quando todos os avaliadores registrarem a nota.',
      );
      setAtualizacao((atual) => atual + 1);
      return true;
    } catch {
      setMensagemErro('Não foi possível registrar a avaliação. Tente novamente.');
      return false;
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Avaliação da banca</h2>
        <p className="text-muted mb-0">
          Atribua as notas por critério, escreva o parecer e registre a sua avaliação.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {!dados.professor && (
        <Alert variant="warning">Este usuário não está vinculado a um professor.</Alert>
      )}
      {dados.professor && !item && (
        <Alert variant="info">
          Você não tem bancas confirmadas para avaliar. Elas aparecem aqui depois que o coordenador
          confirmar o agendamento e você aceitar o convite.
        </Alert>
      )}

      {item && (
        <>
          <div className="col-lg-6">
            <Select
              label="Banca"
              name="banca"
              value={String(item.banca.id)}
              onChange={(evento) => setBancaEscolhida(evento.target.value)}
              options={opcoesBanca}
            />
          </div>

          <div className="row g-4">
            <div className="col-lg-5">
              <DadosDaBanca
                nomeAluno={item.nomeAluno}
                tituloDoTcc={item.tcc.titulo}
                nomeDoArquivo={item.nomeDoArquivo}
                dataHora={formatarDataHora(item.banca.dataHoraInicio)}
                local={item.local}
                membros={item.composicao}
              />
            </div>
            <div className="col-lg-7">
              {item.minhaAvaliacao ? (
                <AvaliacaoRegistrada avaliacao={item.minhaAvaliacao} />
              ) : (
                <FormularioDeAvaliacao
                  key={item.meuMembro.id}
                  membroId={item.meuMembro.id}
                  enviando={enviando}
                  onRegistrar={(formulario) => handleRegistrar(item, formulario)}
                />
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
