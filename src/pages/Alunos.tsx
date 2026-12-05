import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import type { OpcaoSelect } from '../components/Select';
import {
  formularioAlunoVazio,
  formularioDoAluno,
  validarAluno,
  type AlunoComUsuario,
  type CampoFormularioAluno,
  type ErrosFormularioAluno,
  type FormularioAluno,
} from '../models/Aluno';
import type { Curso } from '../models/Curso';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import FormularioDeAluno from './Alunos/FormularioDeAluno';
import ListaDeAlunos from './Alunos/ListaDeAlunos';

interface DadosAlunos {
  alunos: AlunoComUsuario[];
  cursos: Curso[];
}

export default function Alunos() {
  const [dados, setDados] = useState<DadosAlunos | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioAluno>(formularioAlunoVazio);
  const [erros, setErros] = useState<ErrosFormularioAluno>({});
  const [editando, setEditando] = useState<AlunoComUsuario | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    Promise.all([alunoService.listarComUsuario(), cursoService.listar()])
      .then(([alunos, cursos]) => {
        if (ativo) {
          setDados({ alunos, cursos });
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os alunos. Verifique se o comando npm run api está em execução.',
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

  const opcoesCurso: OpcaoSelect[] = dados.cursos.map((curso) => ({
    value: String(curso.id),
    label: curso.nome,
  }));

  const limparFormulario = () => {
    setFormulario(formularioAlunoVazio);
    setErros({});
    setEditando(null);
  };

  const handleAlterar = (campo: CampoFormularioAluno, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (aluno: AlunoComUsuario) => {
    setFormulario(formularioDoAluno(aluno));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditando(aluno);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarAluno(formulario, dados.alunos, editando?.id ?? null);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const dadosDoUsuario = {
      nome: formulario.nome.trim(),
      email: formulario.email.trim().toLowerCase(),
    };
    const dadosDoAluno = {
      matricula: formulario.matricula.trim(),
      cursoId: Number(formulario.cursoId),
    };

    setSalvando(true);

    try {
      if (editando) {
        await usuarioService.atualizar(editando.usuarioId, {
          ...dadosDoUsuario,
          ...(formulario.senha ? { senha: formulario.senha } : {}),
        });
        await alunoService.atualizar(editando.id, dadosDoAluno);
        setMensagemSucesso('Aluno atualizado com sucesso.');
      } else {
        const usuario = await usuarioService.criar({
          ...dadosDoUsuario,
          senha: formulario.senha,
          perfil: 'ALUNO',
          ativo: true,
          criadoEm: new Date().toISOString(),
        });
        await alunoService.criar({ usuarioId: usuario.id, ...dadosDoAluno });
        setMensagemSucesso('Aluno cadastrado com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar o aluno. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (aluno: AlunoComUsuario) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const tcc = await tccService.buscarPorAluno(aluno.id);

      if (tcc) {
        setMensagemErro(`${aluno.usuario.nome} já tem um TCC cadastrado e não pode ser excluído.`);
        return;
      }

      await alunoService.excluir(aluno.id);
      await usuarioService.excluir(aluno.usuarioId);

      if (editando?.id === aluno.id) {
        limparFormulario();
      }

      setMensagemSucesso('Aluno excluído com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir o aluno. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Alunos</h2>
        <p className="text-muted mb-0">
          Cadastre os alunos e o curso de cada um. Eles entram no sistema com o e-mail e a senha
          informados aqui.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDeAluno
          formulario={formulario}
          erros={erros}
          opcoesCurso={opcoesCurso}
          editando={editando !== null}
          salvando={salvando}
          onAlterar={handleAlterar}
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDeAlunos
          alunos={dados.alunos}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
