import { useEffect, useState, type ChangeEvent } from 'react';
import Alert from '../components/Alert';
import EstadoVazio from '../components/EstadoVazio';
import type { OpcaoSelect } from '../components/Select';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  proximaVersao,
  rotuloTipoArquivoTcc,
  tiposArquivoTcc,
  validarArquivoPdf,
  type ArquivoTcc,
  type NovoArquivoTcc,
  type TipoArquivoTcc,
} from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoTccService } from '../services/arquivoTccService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import FormularioDeEnvio from './EnvioPdf/FormularioDeEnvio';
import HistoricoDeVersoes from './EnvioPdf/HistoricoDeVersoes';

interface DadosEnvioPdf {
  tcc: Tcc | null;
  arquivos: ArquivoTcc[];
}

const opcoesTipo: OpcaoSelect[] = tiposArquivoTcc.map((tipo) => ({
  value: tipo,
  label: rotuloTipoArquivoTcc[tipo],
}));

const carregarDados = async (usuarioId: number): Promise<DadosEnvioPdf> => {
  const aluno = await alunoService.buscarPorUsuario(usuarioId);
  const tcc = aluno ? await tccService.buscarPorAluno(aluno.id) : null;
  const arquivos = tcc ? await arquivoTccService.listarPorTcc(tcc.id) : [];

  return { tcc, arquivos };
};

const lerArquivo = (
  arquivo: File,
  aoProgredir: (percentual: number) => void,
): Promise<ArrayBuffer> =>
  new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();

    leitor.onprogress = (evento) => {
      if (evento.lengthComputable) {
        aoProgredir(Math.round((evento.loaded / evento.total) * 100));
      }
    };
    leitor.onload = () => {
      if (leitor.result instanceof ArrayBuffer) {
        resolver(leitor.result);
      } else {
        rejeitar(new Error('Conteúdo do arquivo inválido'));
      }
    };
    leitor.onerror = () => rejeitar(new Error('Falha ao ler o arquivo'));
    leitor.readAsArrayBuffer(arquivo);
  });

const calcularHashSha256 = async (conteudo: ArrayBuffer): Promise<string> => {
  const resumo = await crypto.subtle.digest('SHA-256', conteudo);
  return Array.from(new Uint8Array(resumo), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

export default function EnvioPdf() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosEnvioPdf | null>(null);
  const [tipo, setTipo] = useState<TipoArquivoTcc>('PRE_BANCA');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [observacao, setObservacao] = useState('');
  const [erroArquivo, setErroArquivo] = useState('');
  const [progresso, setProgresso] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [chaveDoFormulario, setChaveDoFormulario] = useState(0);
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

  const { tcc, arquivos } = dados;

  const handleAlterarTipo = (evento: ChangeEvent<HTMLSelectElement>) => {
    const escolhido = tiposArquivoTcc.find((opcao) => opcao === evento.target.value);
    if (escolhido) {
      setTipo(escolhido);
    }
  };

  const handleAlterarArquivo = (selecionado: File | null) => {
    setArquivo(selecionado);
    setMensagemSucesso('');
    setErroArquivo(selecionado ? validarArquivoPdf(selecionado) : '');
  };

  const registrarEnvio = async (tccAtual: Tcc, selecionado: File, hashSha256: string) => {
    const versao = proximaVersao(arquivos);
    const novoArquivo: NovoArquivoTcc = {
      tccId: tccAtual.id,
      enviadoPorId: usuario.id,
      tipo,
      versao,
      nomeOriginal: selecionado.name,
      caminhoStorage: `uploads/tcc-${tccAtual.id}/v${versao}-${selecionado.name}`,
      mimeType: selecionado.type,
      tamanhoBytes: selecionado.size,
      hashSha256,
      enviadoEm: new Date().toISOString(),
      status: 'PENDENTE',
      ...(observacao.trim() ? { observacao: observacao.trim() } : {}),
    };

    const criado = await arquivoTccService.criar(novoArquivo);
    const orientador = await professorService.buscarComUsuario(tccAtual.orientadorId);

    await notificacaoService.criar({
      usuarioId: orientador.usuario.id,
      tipo: 'ENVIO_ARQUIVO',
      mensagem: `${usuario.nome} enviou a versão ${versao} do PDF (${rotuloTipoArquivoTcc[tipo]}) para aprovação.`,
      lida: false,
      enviadaEm: new Date().toISOString(),
    });

    return criado;
  };

  const handleEnviar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    if (!tcc) {
      return;
    }

    if (!arquivo) {
      setErroArquivo('Escolha um arquivo PDF para enviar.');
      return;
    }

    const erroDeValidacao = validarArquivoPdf(arquivo);
    setErroArquivo(erroDeValidacao);

    if (erroDeValidacao) {
      return;
    }

    setEnviando(true);
    setProgresso(0);

    try {
      const conteudo = await lerArquivo(arquivo, setProgresso);
      const hashSha256 = await calcularHashSha256(conteudo);
      const criado = await registrarEnvio(tcc, arquivo, hashSha256);

      setDados({ ...dados, arquivos: [criado, ...arquivos] });
      setMensagemSucesso(
        `Versão ${criado.versao} enviada com sucesso. Agora aguarde a análise do orientador.`,
      );
      setArquivo(null);
      setObservacao('');
      setChaveDoFormulario((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível enviar o arquivo. Tente novamente.');
    } finally {
      setEnviando(false);
      setProgresso(null);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Envio do PDF</h2>
        <p className="text-muted mb-0">
          Envie as versões do seu trabalho e acompanhe a análise do orientador.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      {tcc ? (
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <FormularioDeEnvio
              key={chaveDoFormulario}
              opcoesTipo={opcoesTipo}
              tipo={tipo}
              arquivo={arquivo}
              observacao={observacao}
              erroArquivo={erroArquivo}
              progresso={progresso}
              enviando={enviando}
              onAlterarTipo={handleAlterarTipo}
              onAlterarArquivo={handleAlterarArquivo}
              onAlterarObservacao={(evento) => setObservacao(evento.target.value)}
              onEnviar={handleEnviar}
            />
          </div>
          <div className="col-12 col-lg-7">
            <HistoricoDeVersoes arquivos={arquivos} />
          </div>
        </div>
      ) : (
        <EstadoVazio
          icone="bi-file-earmark-pdf"
          titulo="Cadastre o seu TCC primeiro"
          texto="Para enviar o PDF, o seu trabalho precisa estar cadastrado com título, resumo e orientador."
          acao={{ rotulo: 'Cadastrar TCC', caminho: '/tccs' }}
        />
      )}
    </>
  );
}
