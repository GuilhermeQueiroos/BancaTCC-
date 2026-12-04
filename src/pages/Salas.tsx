import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import {
  formularioDaSala,
  formularioSalaVazio,
  validarSala,
  type CampoTextoFormularioSala,
  type ErrosFormularioSala,
  type FormularioSala,
  type Sala,
} from '../models/Sala';
import { bancaService } from '../services/bancaService';
import { salaService } from '../services/salaService';
import FormularioDeSala from './Salas/FormularioDeSala';
import ListaDeSalas from './Salas/ListaDeSalas';

export default function Salas() {
  const [salas, setSalas] = useState<Sala[] | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [formulario, setFormulario] = useState<FormularioSala>(formularioSalaVazio);
  const [erros, setErros] = useState<ErrosFormularioSala>({});
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    salaService
      .listar()
      .then((resultado) => {
        if (ativo) {
          setSalas(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar as salas. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  if (!salas) {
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
    setFormulario(formularioSalaVazio);
    setErros({});
    setEditandoId(null);
  };

  const handleEditar = (sala: Sala) => {
    setFormulario(formularioDaSala(sala));
    setErros({});
    setMensagemSucesso('');
    setMensagemErro('');
    setEditandoId(sala.id);
  };

  const handleSalvar = async () => {
    setMensagemSucesso('');
    setMensagemErro('');

    const novosErros = validarSala(formulario, salas, editandoId);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const dados = {
      nome: formulario.nome.trim(),
      bloco: formulario.bloco.trim(),
      capacidade: Number(formulario.capacidade),
      possuiProjetor: formulario.possuiProjetor,
    };

    setSalvando(true);

    try {
      if (editandoId === null) {
        await salaService.criar(dados);
        setMensagemSucesso('Sala cadastrada com sucesso.');
      } else {
        await salaService.atualizar(editandoId, dados);
        setMensagemSucesso('Sala atualizada com sucesso.');
      }

      limparFormulario();
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível salvar a sala. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (sala: Sala) => {
    setMensagemSucesso('');
    setMensagemErro('');
    setSalvando(true);

    try {
      const bancas = await bancaService.listar();

      if (bancas.some((banca) => banca.salaId === sala.id)) {
        setMensagemErro(`A ${sala.nome} já foi usada em bancas e não pode ser excluída.`);
        return;
      }

      await salaService.excluir(sala.id);

      if (editandoId === sala.id) {
        limparFormulario();
      }

      setMensagemSucesso('Sala excluída com sucesso.');
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível excluir a sala. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleAlterarTexto = (campo: CampoTextoFormularioSala, valor: string) => {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Salas</h2>
        <p className="text-muted mb-0">Cadastre os locais onde as bancas podem acontecer.</p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

      <div className="d-flex flex-column gap-4">
        <FormularioDeSala
          formulario={formulario}
          erros={erros}
          editando={editandoId !== null}
          salvando={salvando}
          onAlterarTexto={handleAlterarTexto}
          onAlterarProjetor={(possuiProjetor) =>
            setFormulario((atual) => ({ ...atual, possuiProjetor }))
          }
          onSalvar={handleSalvar}
          onCancelar={limparFormulario}
        />
        <ListaDeSalas
          salas={salas}
          ocupado={salvando}
          onEditar={handleEditar}
          onExcluir={handleExcluir}
        />
      </div>
    </>
  );
}
