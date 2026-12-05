import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  formularioCoordenadorVazio,
  formularioDoCoordenador,
  validarCoordenador,
  type CampoFormularioCoordenador,
  type ErrosFormularioCoordenador,
  type FormularioCoordenador,
  type Usuario,
} from '../models/Usuario';
import { cursoService } from '../services/cursoService';
import { usuarioService } from '../services/usuarioService';
import FormularioDeCoordenador from './Coordenadores/FormularioDeCoordenador';
import ListaDeCoordenadores from './Coordenadores/ListaDeCoordenadores';

export default function Coordenadores() {
  const { usuario } = useUsuarioLogado();
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioCoordenador>(formularioCoordenadorVazio);
  const [erros, setErros] = useState<ErrosFormularioCoordenador>({});
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    usuarioService
      .listar()
      .then((resultado) => {
        if (ativo) {
          setUsuarios(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os coordenadores. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!usuarios || !usuario) {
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

  const coordenadores = usuarios.filter((item) => item.perfil === 'COORDENADOR');

  const limparFormulario = () => {
    setFormulario(formularioCoordenadorVazio);
    setErros({});
    setEditandoId(null);
  };

  const handleAlterar = (campo: CampoFormularioCoordenador, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (coordenador: Usuario) => {
    setFormulario(formularioDoCoordenador(coordenador));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditandoId(coordenador.id);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarCoordenador(formulario, usuarios, editandoId);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const dados = {
      nome: formulario.nome.trim(),
      email: formulario.email.trim().toLowerCase(),
    };

    setSalvando(true);

    try {
      if (editandoId === null) {
        await usuarioService.criar({
          ...dados,
          senha: formulario.senha,
          perfil: 'COORDENADOR',
          ativo: true,
          criadoEm: new Date().toISOString(),
        });
        setMensagemSucesso('Coordenador cadastrado com sucesso.');
      } else {
        await usuarioService.atualizar(editandoId, {
          ...dados,
          ...(formulario.senha ? { senha: formulario.senha } : {}),
        });
        setMensagemSucesso('Coordenador atualizado com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar o coordenador. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (coordenador: Usuario) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const cursos = await cursoService.listar();

      if (cursos.some((curso) => curso.coordenadorId === coordenador.id)) {
        setMensagemErro(
          `${coordenador.nome} coordena cursos e não pode ser excluído. Cadastre os cursos com outro coordenador antes.`,
        );
        return;
      }

      await usuarioService.excluir(coordenador.id);

      if (editandoId === coordenador.id) {
        limparFormulario();
      }

      setMensagemSucesso('Coordenador excluído com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir o coordenador. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Coordenadores</h2>
        <p className="text-muted mb-0">
          Cadastre outros coordenadores. Só quem já é coordenador pode criar novos acessos.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDeCoordenador
          formulario={formulario}
          erros={erros}
          editando={editandoId !== null}
          salvando={salvando}
          onAlterar={handleAlterar}
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDeCoordenadores
          coordenadores={coordenadores}
          usuarioLogadoId={usuario.id}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
