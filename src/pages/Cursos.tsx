import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  formularioCursoVazio,
  formularioDoCurso,
  validarCurso,
  type CampoFormularioCurso,
  type Curso,
  type ErrosFormularioCurso,
  type FormularioCurso,
} from '../models/Curso';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import FormularioDeCurso from './Cursos/FormularioDeCurso';
import ListaDeCursos from './Cursos/ListaDeCursos';

export default function Cursos() {
  const { usuario } = useUsuarioLogado();
  const [cursos, setCursos] = useState<Curso[] | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioCurso>(formularioCursoVazio);
  const [erros, setErros] = useState<ErrosFormularioCurso>({});
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    cursoService
      .listar()
      .then((resultado) => {
        if (ativo) {
          setCursos(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os cursos. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!cursos || !usuario) {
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

  const limparFormulario = () => {
    setFormulario(formularioCursoVazio);
    setErros({});
    setEditandoId(null);
  };

  const handleAlterar = (campo: CampoFormularioCurso, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (curso: Curso) => {
    setFormulario(formularioDoCurso(curso));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditandoId(curso.id);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarCurso(formulario, cursos, editandoId);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const dados = { nome: formulario.nome.trim(), codigo: formulario.codigo.trim().toUpperCase() };

    setSalvando(true);

    try {
      if (editandoId === null) {
        await cursoService.criar({ ...dados, coordenadorId: usuario.id });
        setMensagemSucesso('Curso cadastrado com sucesso.');
      } else {
        await cursoService.atualizar(editandoId, dados);
        setMensagemSucesso('Curso atualizado com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar o curso. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (curso: Curso) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const alunos = await alunoService.listar();

      if (alunos.some((aluno) => aluno.cursoId === curso.id)) {
        setMensagemErro(`O curso ${curso.nome} já tem alunos e não pode ser excluído.`);
        return;
      }

      await cursoService.excluir(curso.id);

      if (editandoId === curso.id) {
        limparFormulario();
      }

      setMensagemSucesso('Curso excluído com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir o curso. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Cursos</h2>
        <p className="text-muted mb-0">
          Cadastre os cursos. Os alunos escolhem um deles ao criar a conta.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDeCurso
          formulario={formulario}
          erros={erros}
          editando={editandoId !== null}
          salvando={salvando}
          onAlterar={handleAlterar}
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDeCursos
          cursos={cursos}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
