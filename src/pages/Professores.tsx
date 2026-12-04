import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import type { OpcaoSelect } from '../components/Select';
import {
  encontrarTitulacao,
  formularioDoProfessor,
  formularioProfessorVazio,
  rotuloTitulacaoProfessor,
  titulacoesProfessor,
  validarProfessor,
  type CampoTextoFormularioProfessor,
  type ErrosFormularioProfessor,
  type FormularioProfessor,
  type ProfessorComUsuario,
} from '../models/Professor';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import FormularioDeProfessor from './Professores/FormularioDeProfessor';
import ListaDeProfessores from './Professores/ListaDeProfessores';

const opcoesTitulacao: OpcaoSelect[] = titulacoesProfessor.map((titulacao) => ({
  value: titulacao,
  label: rotuloTitulacaoProfessor[titulacao],
}));

export default function Professores() {
  const [professores, setProfessores] = useState<ProfessorComUsuario[] | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioProfessor>(formularioProfessorVazio);
  const [erros, setErros] = useState<ErrosFormularioProfessor>({});
  const [editando, setEditando] = useState<ProfessorComUsuario | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    professorService
      .listarComUsuario()
      .then((resultado) => {
        if (ativo) {
          setProfessores(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os professores. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!professores) {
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
    setFormulario(formularioProfessorVazio);
    setErros({});
    setEditando(null);
  };

  const handleAlterarTexto = (campo: CampoTextoFormularioProfessor, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (professor: ProfessorComUsuario) => {
    setFormulario(formularioDoProfessor(professor));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditando(professor);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarProfessor(formulario, professores, editando?.id ?? null);
    setErros(novosErros);

    const titulacao = encontrarTitulacao(formulario.titulacao);

    if (Object.keys(novosErros).length > 0 || !titulacao) {
      return;
    }

    const dadosDoUsuario = {
      nome: formulario.nome.trim(),
      email: formulario.email.trim().toLowerCase(),
    };
    const dadosDoProfessor = {
      siape: formulario.siape.trim(),
      titulacao,
      areaAtuacao: formulario.areaAtuacao.trim(),
      externo: formulario.externo,
      instituicaoOrigem: formulario.externo ? formulario.instituicaoOrigem.trim() : '',
    };

    setSalvando(true);

    try {
      if (editando) {
        await usuarioService.atualizar(editando.usuarioId, {
          ...dadosDoUsuario,
          ...(formulario.senha ? { senha: formulario.senha } : {}),
        });
        await professorService.atualizar(editando.id, dadosDoProfessor);
        setMensagemSucesso('Professor atualizado com sucesso.');
      } else {
        const usuario = await usuarioService.criar({
          ...dadosDoUsuario,
          senha: formulario.senha,
          perfil: 'PROFESSOR',
          ativo: true,
          criadoEm: new Date().toISOString(),
        });
        await professorService.criar({ usuarioId: usuario.id, ...dadosDoProfessor });
        setMensagemSucesso('Professor cadastrado com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar o professor. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (professor: ProfessorComUsuario) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const [tccs, membros, bancas] = await Promise.all([
        tccService.listar(),
        membroBancaService.listar(),
        bancaService.listar(),
      ]);
      const orientaTcc = tccs.some(
        (tcc) => tcc.orientadorId === professor.id || tcc.coorientadorId === professor.id,
      );
      const participaDeBanca = membros.some(
        (membro) =>
          membro.professorId === professor.id &&
          bancas.some((banca) => banca.id === membro.bancaId),
      );

      if (orientaTcc || participaDeBanca) {
        setMensagemErro(
          `${professor.usuario.nome} orienta TCCs ou participa de bancas e não pode ser excluído.`,
        );
        return;
      }

      await professorService.excluir(professor.id);
      await usuarioService.excluir(professor.usuarioId);

      if (editando?.id === professor.id) {
        limparFormulario();
      }

      setMensagemSucesso('Professor excluído com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir o professor. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Professores</h2>
        <p className="text-muted mb-0">
          Cadastre os professores internos e os membros externos que podem compor as bancas.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDeProfessor
          formulario={formulario}
          erros={erros}
          opcoesTitulacao={opcoesTitulacao}
          editando={editando !== null}
          salvando={salvando}
          onAlterarTexto={handleAlterarTexto}
          onAlterarExterno={(externo) => setFormulario((atual) => ({ ...atual, externo }))}
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDeProfessores
          professores={professores}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
