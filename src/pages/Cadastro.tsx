import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import type { OpcaoSelect } from '../components/Select';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import {
  formularioAlunoVazio,
  validarAluno,
  type AlunoComUsuario,
  type CampoFormularioAluno,
  type ErrosFormularioAluno,
  type FormularioAluno,
} from '../models/Aluno';
import type { Curso } from '../models/Curso';
import {
  encontrarTitulacao,
  formularioProfessorVazio,
  rotuloTitulacaoProfessor,
  titulacoesProfessor,
  validarProfessor,
  type CampoTextoFormularioProfessor,
  type ErrosFormularioProfessor,
  type FormularioProfessor,
  type ProfessorComUsuario,
} from '../models/Professor';
import { rotaInicialPorPerfil, type Usuario } from '../models/Usuario';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { professorService } from '../services/professorService';
import { usuarioService } from '../services/usuarioService';
import CamposDeAluno from './Cadastro/CamposDeAluno';
import CamposDeProfessor from './Cadastro/CamposDeProfessor';

type PerfilCadastro = 'ALUNO' | 'PROFESSOR';

interface DadosCadastro {
  usuarios: Usuario[];
  alunos: AlunoComUsuario[];
  professores: ProfessorComUsuario[];
  cursos: Curso[];
}

const opcoesTitulacao: OpcaoSelect[] = titulacoesProfessor.map((titulacao) => ({
  value: titulacao,
  label: rotuloTitulacaoProfessor[titulacao],
}));

const fundoDegrade = { background: 'linear-gradient(135deg, #0a3d91 0%, #031a45 100%)' };

type CampoComum = 'nome' | 'email' | 'senha';

const ERRO_EMAIL_EM_USO = 'Já existe um usuário com este e-mail';

export default function Cadastro() {
  const { usuario } = useUsuarioLogado();
  const navigate = useNavigate();
  const [dados, setDados] = useState<DadosCadastro | null>(null);
  const [perfil, setPerfil] = useState<PerfilCadastro>('ALUNO');
  const [formAluno, setFormAluno] = useState<FormularioAluno>(formularioAlunoVazio);
  const [formProfessor, setFormProfessor] = useState<FormularioProfessor>(formularioProfessorVazio);
  const [errosAluno, setErrosAluno] = useState<ErrosFormularioAluno>({});
  const [errosProfessor, setErrosProfessor] = useState<ErrosFormularioProfessor>({});
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    let ativo = true;

    Promise.all([
      usuarioService.listar(),
      alunoService.listarComUsuario(),
      professorService.listarComUsuario(),
      cursoService.listar(),
    ])
      .then(([usuarios, alunos, professores, cursos]) => {
        if (ativo) {
          setDados({ usuarios, alunos, professores, cursos });
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível conectar à API. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  if (usuario) {
    return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
  }

  const formularioAtual = perfil === 'ALUNO' ? formAluno : formProfessor;
  const errosAtuais = perfil === 'ALUNO' ? errosAluno : errosProfessor;

  const opcoesCurso: OpcaoSelect[] = (dados?.cursos ?? []).map((curso) => ({
    value: String(curso.id),
    label: curso.nome,
  }));

  const handleAlterarComum = (campo: CampoComum, valor: string) => {
    setFormAluno((atual) => ({ ...atual, [campo]: valor }));
    setFormProfessor((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleAlterarAluno = (campo: CampoFormularioAluno, valor: string) => {
    setFormAluno((atual) => ({ ...atual, [campo]: valor }));
  };

  const handleAlterarProfessor = (campo: CampoTextoFormularioProfessor, valor: string) => {
    setFormProfessor((atual) => ({ ...atual, [campo]: valor }));
  };

  const emailEmUso = (email: string): boolean =>
    (dados?.usuarios ?? []).some((existente) => existente.email.toLowerCase() === email);

  const cadastrar = async (): Promise<boolean> => {
    if (!dados) {
      return false;
    }

    const dadosDoUsuario = {
      nome: formularioAtual.nome.trim(),
      email: formularioAtual.email.trim().toLowerCase(),
      senha: formularioAtual.senha,
      perfil,
      ativo: true,
      criadoEm: new Date().toISOString(),
    };

    if (perfil === 'ALUNO') {
      const erros = validarAluno(formAluno, dados.alunos, null);
      if (!erros.email && emailEmUso(dadosDoUsuario.email)) {
        erros.email = ERRO_EMAIL_EM_USO;
      }
      setErrosAluno(erros);

      if (Object.keys(erros).length > 0) {
        return false;
      }

      const novoUsuario = await usuarioService.criar(dadosDoUsuario);
      await alunoService.criar({
        usuarioId: novoUsuario.id,
        cursoId: Number(formAluno.cursoId),
        matricula: formAluno.matricula.trim(),
      });
      return true;
    }

    const erros = validarProfessor(formProfessor, dados.professores, null);
    if (!erros.email && emailEmUso(dadosDoUsuario.email)) {
      erros.email = ERRO_EMAIL_EM_USO;
    }
    setErrosProfessor(erros);

    const titulacao = encontrarTitulacao(formProfessor.titulacao);

    if (Object.keys(erros).length > 0 || !titulacao) {
      return false;
    }

    const novoUsuario = await usuarioService.criar(dadosDoUsuario);
    await professorService.criar({
      usuarioId: novoUsuario.id,
      siape: formProfessor.siape.trim(),
      titulacao,
      areaAtuacao: formProfessor.areaAtuacao.trim(),
      externo: formProfessor.externo,
      instituicaoOrigem: formProfessor.externo ? formProfessor.instituicaoOrigem.trim() : '',
    });
    return true;
  };

  const handleSubmit = async () => {
    setMensagemErro('');
    setSalvando(true);

    try {
      if (await cadastrar()) {
        navigate('/login', { state: { cadastrado: true } });
      }
    } catch {
      setMensagemErro('Não foi possível criar a conta. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">
        <div
          className="col-lg-5 d-none d-lg-flex flex-column justify-content-center text-white p-5"
          style={fundoDegrade}
        >
          <div className="mx-auto" style={{ maxWidth: 380 }}>
            <div className="d-flex align-items-center gap-3 mb-4">
              <img src="/favicon.svg" alt="Logo BancaTCC" width={56} height={56} />
              <h1 className="h2 fw-bold mb-0">BancaTCC</h1>
            </div>
            <p className="fs-4 mb-0">
              Crie a sua conta de aluno ou de professor e comece a usar o sistema.
            </p>
          </div>
        </div>

        <div className="col-12 col-lg-7 d-flex flex-column align-items-center justify-content-center bg-white p-4">
          <div className="w-100" style={{ maxWidth: 520 }}>
            <Card title="Criar conta">
              <ul className="nav nav-pills mb-4">
                {(['ALUNO', 'PROFESSOR'] as const).map((opcao) => (
                  <li key={opcao} className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${perfil === opcao ? 'active' : ''}`}
                      onClick={() => setPerfil(opcao)}
                      disabled={salvando}
                    >
                      {opcao === 'ALUNO' ? 'Sou aluno' : 'Sou professor'}
                    </button>
                  </li>
                ))}
              </ul>

              {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
              {!dados && !mensagemErro && (
                <div className="d-flex justify-content-center py-3">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Carregando...</span>
                  </div>
                </div>
              )}
              {dados && perfil === 'ALUNO' && dados.cursos.length === 0 && (
                <Alert variant="warning">
                  Ainda não há cursos cadastrados. Peça ao coordenador para cadastrar o seu curso.
                </Alert>
              )}

              {dados && (
                <form
                  noValidate
                  onSubmit={(evento) => {
                    evento.preventDefault();
                    handleSubmit();
                  }}
                >
                  <Input
                    label="Nome completo"
                    type="text"
                    name="nome"
                    value={formularioAtual.nome}
                    onChange={(evento) => handleAlterarComum('nome', evento.target.value)}
                    error={errosAtuais.nome}
                    disabled={salvando}
                  />
                  <Input
                    label="E-mail"
                    type="email"
                    name="email"
                    value={formularioAtual.email}
                    onChange={(evento) => handleAlterarComum('email', evento.target.value)}
                    autoComplete="off"
                    error={errosAtuais.email}
                    disabled={salvando}
                  />
                  <Input
                    label="Senha"
                    type="password"
                    name="senha"
                    value={formularioAtual.senha}
                    onChange={(evento) => handleAlterarComum('senha', evento.target.value)}
                    autoComplete="new-password"
                    error={errosAtuais.senha}
                    disabled={salvando}
                  />

                  {perfil === 'ALUNO' ? (
                    <CamposDeAluno
                      formulario={formAluno}
                      erros={errosAluno}
                      opcoesCurso={opcoesCurso}
                      disabled={salvando}
                      onAlterar={handleAlterarAluno}
                    />
                  ) : (
                    <CamposDeProfessor
                      formulario={formProfessor}
                      erros={errosProfessor}
                      opcoesTitulacao={opcoesTitulacao}
                      disabled={salvando}
                      onAlterarTexto={handleAlterarProfessor}
                      onAlterarExterno={(externo) =>
                        setFormProfessor((atual) => ({ ...atual, externo }))
                      }
                    />
                  )}

                  <div className="d-grid mb-3">
                    <Button type="submit" size="lg" disabled={salvando}>
                      {salvando ? 'Criando conta...' : 'Criar conta'}
                    </Button>
                  </div>
                </form>
              )}

              <p className="text-center text-muted mb-0">
                Já tem conta? <Link to="/login">Entrar</Link>
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
