import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import type { OpcaoSelect } from '../components/Select';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import type { Aluno } from '../models/Aluno';
import { periodoAtual, type PeriodoLetivo } from '../models/PeriodoLetivo';
import type { ProfessorComUsuario } from '../models/Professor';
import {
  camposFormularioTcc,
  formularioDoTcc,
  formularioTccSchema,
  formularioTccVazio,
  podeEditarTcc,
  type CampoFormularioTcc,
  type ErrosFormularioTcc,
  type FormularioTcc,
  type NovoTcc,
  type Tcc,
} from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import DadosDoTcc from './CadastrarTcc/DadosDoTcc';
import FormularioDeTcc from './CadastrarTcc/FormularioDeTcc';

interface DadosCadastroTcc {
  aluno: Aluno | null;
  tcc: Tcc | null;
  periodo: PeriodoLetivo | null;
  professores: ProfessorComUsuario[];
}

const carregarDados = async (usuarioId: number): Promise<DadosCadastroTcc> => {
  const [aluno, professores, periodos] = await Promise.all([
    alunoService.buscarPorUsuario(usuarioId),
    professorService.listarComUsuario(),
    periodoLetivoService.listar(),
  ]);
  const tcc = aluno ? await tccService.buscarPorAluno(aluno.id) : null;

  return { aluno, tcc, periodo: periodoAtual(periodos), professores };
};

const nomeDoProfessor = (professores: ProfessorComUsuario[], id?: number | null): string =>
  professores.find((professor) => professor.id === id)?.usuario.nome ?? '';

export default function CadastrarTcc() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosCadastroTcc | null>(null);
  const [formulario, setFormulario] = useState<FormularioTcc>(formularioTccVazio);
  const [erros, setErros] = useState<ErrosFormularioTcc>({});
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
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

  const { aluno, tcc, periodo, professores } = dados;

  const opcoesOrientador: OpcaoSelect[] = professores
    .filter((professor) => !professor.externo)
    .map((professor) => ({
      value: String(professor.id),
      label: `${professor.usuario.nome} (${professor.areaAtuacao})`,
    }));

  const opcoesCoorientador: OpcaoSelect[] = professores
    .filter((professor) => String(professor.id) !== formulario.orientadorId)
    .map((professor) => ({
      value: String(professor.id),
      label: `${professor.usuario.nome} (${professor.areaAtuacao})`,
    }));

  const handleAlterar = (campo: CampoFormularioTcc, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = () => {
    if (tcc) {
      setFormulario(formularioDoTcc(tcc));
      setErros({});
      setMensagemSucesso('');
      setEditando(true);
    }
  };

  const handleCancelar = () => {
    setErros({});
    setEditando(false);
  };

  const validar = (): boolean => {
    const resultado = formularioTccSchema.safeParse(formulario);
    const novosErros: ErrosFormularioTcc = {};

    if (!resultado.success) {
      resultado.error.issues.forEach((problema) => {
        const campo = camposFormularioTcc.find((nome) => nome === problema.path[0]);
        if (campo && !novosErros[campo]) {
          novosErros[campo] = problema.message;
        }
      });
    }

    setErros(novosErros);
    return resultado.success;
  };

  const handleSalvar = async () => {
    setMensagemErro('');
    setMensagemSucesso('');

    if (!validar()) {
      return;
    }

    if (!aluno || !periodo) {
      setMensagemErro('Não foi possível identificar o aluno ou o período letivo.');
      return;
    }

    const coorientadorId = formulario.coorientadorId ? Number(formulario.coorientadorId) : null;
    const dadosDoFormulario = {
      titulo: formulario.titulo.trim(),
      resumo: formulario.resumo.trim(),
      palavrasChave: formulario.palavrasChave.trim(),
      orientadorId: Number(formulario.orientadorId),
    };

    setSalvando(true);

    try {
      if (tcc) {
        const atualizado = await tccService.atualizar(tcc.id, {
          ...dadosDoFormulario,
          coorientadorId,
        });
        setDados({ ...dados, tcc: atualizado });
        setMensagemSucesso('Dados do TCC atualizados com sucesso.');
        setEditando(false);
      } else {
        const novoTcc: NovoTcc = {
          ...dadosDoFormulario,
          ...(coorientadorId === null ? {} : { coorientadorId }),
          alunoId: aluno.id,
          periodoId: periodo.id,
          status: 'EM_ANDAMENTO',
          criadoEm: new Date().toISOString(),
        };
        const criado = await tccService.criar(novoTcc);
        setDados({ ...dados, tcc: criado });
        setMensagemSucesso(
          'TCC cadastrado com sucesso. Agora você já pode enviar o PDF pré-banca.',
        );
      }
    } catch {
      setMensagemErro('Não foi possível salvar o TCC. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const mostrarFormulario = !tcc || editando;

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Meu TCC</h2>
        <p className="text-muted mb-0">Cadastre o seu trabalho e acompanhe os dados informados.</p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {!aluno && <Alert variant="warning">Este usuário não está vinculado a um aluno.</Alert>}

      {aluno && mostrarFormulario && (
        <FormularioDeTcc
          titulo={tcc ? 'Editar dados do TCC' : 'Cadastrar TCC'}
          formulario={formulario}
          erros={erros}
          opcoesOrientador={opcoesOrientador}
          opcoesCoorientador={opcoesCoorientador}
          salvando={salvando}
          textoDoBotao={tcc ? 'Salvar alterações' : 'Cadastrar TCC'}
          onAlterar={handleAlterar}
          onSalvar={handleSalvar}
          onCancelar={tcc ? handleCancelar : undefined}
        />
      )}

      {tcc && !editando && (
        <DadosDoTcc
          tcc={tcc}
          nomeOrientador={nomeDoProfessor(professores, tcc.orientadorId)}
          nomeCoorientador={nomeDoProfessor(professores, tcc.coorientadorId)}
          editavel={podeEditarTcc(tcc.status)}
          onEditar={handleEditar}
        />
      )}
    </>
  );
}
