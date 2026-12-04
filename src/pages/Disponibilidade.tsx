import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  formularioDaDisponibilidade,
  formularioDisponibilidadeVazio,
  montarIntervalo,
  validarDisponibilidade,
  type CampoFormularioDisponibilidade,
  type DisponibilidadeProfessor,
  type ErrosFormularioDisponibilidade,
  type FormularioDisponibilidade,
} from '../models/DisponibilidadeProfessor';
import type { Professor } from '../models/Professor';
import { disponibilidadeProfessorService } from '../services/disponibilidadeProfessorService';
import { professorService } from '../services/professorService';
import FormularioDeDisponibilidade from './Disponibilidade/FormularioDeDisponibilidade';
import ListaDeDisponibilidades from './Disponibilidade/ListaDeDisponibilidades';

interface DadosDisponibilidade {
  professor: Professor | null;
  disponibilidades: DisponibilidadeProfessor[];
}

const carregarDados = async (usuarioId: number): Promise<DadosDisponibilidade> => {
  const professor = await professorService.buscarPorUsuario(usuarioId);
  const disponibilidades = professor
    ? await disponibilidadeProfessorService.listarPorProfessor(professor.id)
    : [];

  return { professor, disponibilidades };
};

export default function Disponibilidade() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosDisponibilidade | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioDisponibilidade>(
    formularioDisponibilidadeVazio,
  );
  const [erros, setErros] = useState<ErrosFormularioDisponibilidade>({});
  const [editandoId, setEditandoId] = useState<number | null>(null);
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

  const { professor, disponibilidades } = dados;

  const limparFormulario = () => {
    setFormulario(formularioDisponibilidadeVazio);
    setErros({});
    setEditandoId(null);
  };

  const handleAlterar = (campo: CampoFormularioDisponibilidade, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (disponibilidade: DisponibilidadeProfessor) => {
    setFormulario(formularioDaDisponibilidade(disponibilidade));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditandoId(disponibilidade.id);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarDisponibilidade(formulario, disponibilidades, editandoId, new Date());
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0 || !professor) {
      return;
    }

    setSalvando(true);

    try {
      const intervalo = montarIntervalo(formulario);

      if (editandoId === null) {
        await disponibilidadeProfessorService.criar({ professorId: professor.id, ...intervalo });
        setMensagemSucesso('Disponibilidade adicionada com sucesso.');
      } else {
        await disponibilidadeProfessorService.atualizar(editandoId, intervalo);
        setMensagemSucesso('Disponibilidade atualizada com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar a disponibilidade. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (disponibilidade: DisponibilidadeProfessor) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      await disponibilidadeProfessorService.excluir(disponibilidade.id);

      if (editandoId === disponibilidade.id) {
        limparFormulario();
      }

      setMensagemSucesso('Disponibilidade excluída com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir a disponibilidade. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Disponibilidade</h2>
        <p className="text-muted mb-0">
          Informe os horários em que você pode participar de bancas. O aluno só enxerga horários em
          que todos os membros estão disponíveis.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {!professor && (
        <Alert variant="warning">Este usuário não está vinculado a um professor.</Alert>
      )}

      {professor && (
        <div className="d-flex flex-column gap-4">
          <FormularioDeDisponibilidade
            formulario={formulario}
            erros={erros}
            editando={editandoId !== null}
            salvando={salvando}
            onAlterar={handleAlterar}
            onSalvar={handleSalvar}
            onCancelar={limparFormulario}
          />
          <ListaDeDisponibilidades
            disponibilidades={disponibilidades}
            ocupado={salvando}
            onEditar={handleEditar}
            onExcluir={handleExcluir}
          />
        </div>
      )}
    </>
  );
}
