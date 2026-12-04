import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import {
  formularioDoPeriodo,
  formularioPeriodoVazio,
  validarPeriodo,
  type CampoFormularioPeriodo,
  type ErrosFormularioPeriodo,
  type FormularioPeriodo,
  type PeriodoLetivo,
} from '../models/PeriodoLetivo';
import { periodoLetivoService } from '../services/periodoLetivoService';
import { tccService } from '../services/tccService';
import FormularioDePeriodo from './Periodos/FormularioDePeriodo';
import ListaDePeriodos from './Periodos/ListaDePeriodos';

export default function Periodos() {
  const [periodos, setPeriodos] = useState<PeriodoLetivo[] | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioPeriodo>(formularioPeriodoVazio);
  const [erros, setErros] = useState<ErrosFormularioPeriodo>({});
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    periodoLetivoService
      .listar()
      .then((resultado) => {
        if (ativo) {
          setPeriodos(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os períodos. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!periodos) {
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
    setFormulario(formularioPeriodoVazio);
    setErros({});
    setEditandoId(null);
  };

  const handleAlterar = (campo: CampoFormularioPeriodo, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleEditar = (periodo: PeriodoLetivo) => {
    setFormulario(formularioDoPeriodo(periodo));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditandoId(periodo.id);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarPeriodo(formulario, periodos, editandoId);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const dados = { ...formulario, descricao: formulario.descricao.trim() };

    setSalvando(true);

    try {
      if (editandoId === null) {
        await periodoLetivoService.criar(dados);
        setMensagemSucesso('Período letivo cadastrado com sucesso.');
      } else {
        await periodoLetivoService.atualizar(editandoId, dados);
        setMensagemSucesso('Período letivo atualizado com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar o período. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (periodo: PeriodoLetivo) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const tccs = await tccService.listar();

      if (tccs.some((tcc) => tcc.periodoId === periodo.id)) {
        setMensagemErro(
          `O período ${periodo.descricao} já tem TCCs cadastrados e não pode ser excluído.`,
        );
        return;
      }

      await periodoLetivoService.excluir(periodo.id);

      if (editandoId === periodo.id) {
        limparFormulario();
      }

      setMensagemSucesso('Período letivo excluído com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir o período. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Períodos letivos</h2>
        <p className="text-muted mb-0">
          Defina a janela de agendamento das bancas e os prazos de envio dos PDFs. O período com
          prazo final mais distante é o período atual.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDePeriodo
          formulario={formulario}
          erros={erros}
          editando={editandoId !== null}
          salvando={salvando}
          onAlterar={handleAlterar}
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDePeriodos
          periodos={periodos}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
