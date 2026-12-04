import { useEffect, useState, type ChangeEvent } from 'react';
import Alert from '../components/Alert';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { rotuloTipoArquivoTcc } from '../models/ArquivoTcc';
import type { Professor } from '../models/Professor';
import { alunoService } from '../services/alunoService';
import { arquivoTccService } from '../services/arquivoTccService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import ListaDeOrientandos, { type Orientando } from './Orientandos/ListaDeOrientandos';
import ModalDeRejeicao from './Orientandos/ModalDeRejeicao';
import VersoesEnviadas, { type VersaoDoOrientando } from './Orientandos/VersoesEnviadas';

interface DadosOrientandos {
  professor: Professor | null;
  orientandos: Orientando[];
  versoes: VersaoDoOrientando[];
}

const carregarDados = async (usuarioId: number): Promise<DadosOrientandos> => {
  const professor = await professorService.buscarPorUsuario(usuarioId);

  if (!professor) {
    return { professor: null, orientandos: [], versoes: [] };
  }

  const [tccs, alunos, usuarios, arquivos] = await Promise.all([
    tccService.listarPorOrientador(professor.id),
    alunoService.listar(),
    usuarioService.listar(),
    arquivoTccService.listar(),
  ]);

  const orientandos = tccs.map((tcc): Orientando => {
    const aluno = alunos.find((item) => item.id === tcc.alunoId);
    const usuarioDoAluno = usuarios.find((item) => item.id === aluno?.usuarioId);

    return {
      tcc,
      usuarioId: usuarioDoAluno?.id ?? 0,
      nomeAluno: usuarioDoAluno?.nome ?? '',
      matricula: aluno?.matricula ?? '',
    };
  });

  const versoes = orientandos
    .flatMap((orientando) =>
      arquivos
        .filter((arquivo) => arquivo.tccId === orientando.tcc.id)
        .map((arquivo): VersaoDoOrientando => ({ arquivo, orientando })),
    )
    .sort((a, b) => b.arquivo.enviadoEm.localeCompare(a.arquivo.enviadoEm));

  return { professor, orientandos, versoes };
};

const descreverVersao = (versao: VersaoDoOrientando): string =>
  `${rotuloTipoArquivoTcc[versao.arquivo.tipo]} (versão ${versao.arquivo.versao})`;

export default function Orientandos() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosOrientandos | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [processando, setProcessando] = useState(false);
  const [versaoRejeitada, setVersaoRejeitada] = useState<VersaoDoOrientando | null>(null);
  const [observacao, setObservacao] = useState('');
  const [erroObservacao, setErroObservacao] = useState('');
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

  const avisarAluno = (versao: VersaoDoOrientando, mensagem: string) =>
    notificacaoService.criar({
      usuarioId: versao.orientando.usuarioId,
      tipo: 'ENVIO_ARQUIVO',
      mensagem,
      lida: false,
      enviadaEm: new Date().toISOString(),
    });

  const handleAprovar = async (versao: VersaoDoOrientando) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setProcessando(true);

    try {
      await arquivoTccService.atualizar(versao.arquivo.id, { status: 'APROVADO_ORIENTADOR' });

      const liberaBanca =
        versao.arquivo.tipo === 'PRE_BANCA' && versao.orientando.tcc.status === 'EM_ANDAMENTO';

      if (liberaBanca) {
        await tccService.atualizar(versao.orientando.tcc.id, { status: 'APTO_BANCA' });
      }

      await avisarAluno(
        versao,
        liberaBanca
          ? `Seu PDF pré-banca (versão ${versao.arquivo.versao}) foi aprovado. Você já pode solicitar a banca.`
          : `Seu PDF ${descreverVersao(versao)} foi aprovado pelo orientador.`,
      );

      setMensagemSucesso(`PDF de ${versao.orientando.nomeAluno} aprovado com sucesso.`);
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível aprovar o PDF. Tente novamente.');
    } finally {
      setProcessando(false);
    }
  };

  const handleAbrirRejeicao = (versao: VersaoDoOrientando) => {
    setObservacao('');
    setErroObservacao('');
    setVersaoRejeitada(versao);
  };

  const handleFecharRejeicao = () => {
    if (!processando) {
      setVersaoRejeitada(null);
    }
  };

  const handleAlterarObservacao = (evento: ChangeEvent<HTMLTextAreaElement>) => {
    setObservacao(evento.target.value);
    setErroObservacao('');
  };

  const handleConfirmarRejeicao = async () => {
    if (!versaoRejeitada) {
      return;
    }

    const motivo = observacao.trim();

    if (motivo.length < 5) {
      setErroObservacao('Informe o motivo da rejeição para o aluno.');
      return;
    }

    setMensagemSucesso('');
    setMensagemErro('');
    setProcessando(true);

    try {
      await arquivoTccService.atualizar(versaoRejeitada.arquivo.id, {
        status: 'REJEITADO',
        observacao: motivo,
      });
      await avisarAluno(
        versaoRejeitada,
        `Seu PDF ${descreverVersao(versaoRejeitada)} foi rejeitado. Motivo: ${motivo}`,
      );

      setMensagemSucesso(`PDF de ${versaoRejeitada.orientando.nomeAluno} rejeitado.`);
      setVersaoRejeitada(null);
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível rejeitar o PDF. Tente novamente.');
    } finally {
      setProcessando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Orientandos</h2>
        <p className="text-muted mb-0">
          Acompanhe os TCCs que você orienta e aprove ou rejeite os PDFs enviados.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {!dados.professor && (
        <Alert variant="warning">Este usuário não está vinculado a um professor.</Alert>
      )}

      <div className="d-flex flex-column gap-4">
        <ListaDeOrientandos orientandos={dados.orientandos} />
        <VersoesEnviadas
          versoes={dados.versoes}
          ocupado={processando}
          onAprovar={handleAprovar}
          onRejeitar={handleAbrirRejeicao}
        />
      </div>

      <ModalDeRejeicao
        show={versaoRejeitada !== null}
        descricao={
          versaoRejeitada
            ? `${versaoRejeitada.orientando.nomeAluno} · ${descreverVersao(versaoRejeitada)}`
            : ''
        }
        observacao={observacao}
        erro={erroObservacao}
        enviando={processando}
        onAlterar={handleAlterarObservacao}
        onConfirmar={handleConfirmarRejeicao}
        onClose={handleFecharRejeicao}
      />
    </>
  );
}
