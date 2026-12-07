import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Alert from './components/Alert';
import DadosPessoais, { type LinhaDeDado } from './components/DadosPessoais';
import Navbar from './components/Navbar';
import Sidebar, { type ItemMenu } from './components/Sidebar';
import { useNotificacoes } from './contexts/NotificacoesContext';
import { useUsuarioLogado } from './contexts/UsuarioLogadoContext';
import { formatarDataHora } from './models/Datas';
import { periodoAtual } from './models/PeriodoLetivo';
import { rotuloTitulacaoProfessor } from './models/Professor';
import {
  rotaInicialPorPerfil,
  rotuloPerfil,
  type PerfilUsuario,
  type UsuarioSessao,
} from './models/Usuario';
import AgendaBancas from './pages/AgendaBancas';
import Alunos from './pages/Alunos';
import AtaDaBanca from './pages/AtaDaBanca';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import Cadastro from './pages/Cadastro';
import CadastrarTcc from './pages/CadastrarTcc';
import Coordenadores from './pages/Coordenadores';
import ConvitesBanca from './pages/ConvitesBanca';
import Cursos from './pages/Cursos';
import Disponibilidade from './pages/Disponibilidade';
import EnvioPdf from './pages/EnvioPdf';
import Login from './pages/Login';
import Notificacoes from './pages/Notificacoes';
import Orientandos from './pages/Orientandos';
import PainelAluno from './pages/PainelAluno';
import PainelCoordenador from './pages/PainelCoordenador';
import PainelProfessor from './pages/PainelProfessor';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Salas from './pages/Salas';
import SolicitarBanca from './pages/SolicitarBanca';
import { alunoService } from './services/alunoService';
import { cursoService } from './services/cursoService';
import { periodoLetivoService } from './services/periodoLetivoService';
import { professorService } from './services/professorService';

const itemNotificacoes: ItemMenu = {
  rotulo: 'Notificações',
  caminho: '/notificacoes',
  icone: 'bi-bell',
};

const itemAta: ItemMenu = {
  rotulo: 'Ata da banca',
  caminho: '/ata-banca',
  icone: 'bi-file-earmark-text',
};

const menuPorPerfil: Record<PerfilUsuario, ItemMenu[]> = {
  ALUNO: [
    { rotulo: 'Painel', caminho: '/painel-aluno', icone: 'bi-house' },
    { rotulo: 'Meu TCC', caminho: '/tccs', icone: 'bi-journal-text' },
    { rotulo: 'Envio do PDF', caminho: '/envio-pdf', icone: 'bi-file-earmark-arrow-up' },
    { rotulo: 'Solicitar banca', caminho: '/solicitar-banca', icone: 'bi-calendar-plus' },
    itemNotificacoes,
  ],
  PROFESSOR: [
    { rotulo: 'Painel', caminho: '/painel-professor', icone: 'bi-house' },
    { rotulo: 'Orientandos', caminho: '/orientandos', icone: 'bi-people' },
    { rotulo: 'Disponibilidade', caminho: '/disponibilidades', icone: 'bi-clock' },
    { rotulo: 'Convites', caminho: '/convites', icone: 'bi-envelope-open' },
    { rotulo: 'Avaliação da banca', caminho: '/avaliacao-banca', icone: 'bi-clipboard-check' },
    itemAta,
    itemNotificacoes,
  ],
  COORDENADOR: [
    { rotulo: 'Painel', caminho: '/painel-coordenador', icone: 'bi-house' },
    { rotulo: 'Agenda de bancas', caminho: '/agenda-bancas', icone: 'bi-calendar3' },
    itemAta,
    { rotulo: 'Salas', caminho: '/salas', icone: 'bi-door-open' },
    { rotulo: 'Períodos', caminho: '/periodos', icone: 'bi-calendar-range' },
    { rotulo: 'Professores', caminho: '/professores', icone: 'bi-person-badge' },
    { rotulo: 'Alunos', caminho: '/alunos', icone: 'bi-mortarboard' },
    { rotulo: 'Cursos', caminho: '/cursos', icone: 'bi-bookmarks' },
    { rotulo: 'Coordenadores', caminho: '/coordenadores', icone: 'bi-shield-check' },
    itemNotificacoes,
  ],
};

interface RotaProtegidaProps {
  perfis?: PerfilUsuario[];
  children: ReactNode;
}

function RotaProtegida({ perfis, children }: RotaProtegidaProps) {
  const { usuario } = useUsuarioLogado();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (perfis && !perfis.includes(usuario.perfil)) {
    return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
  }

  return children;
}

function RedirecionarParaInicio() {
  const { usuario } = useUsuarioLogado();

  return <Navigate to={usuario ? rotaInicialPorPerfil(usuario.perfil) : '/login'} replace />;
}

function TelaEmConstrucao() {
  return <Alert variant="info">Esta tela ainda está em construção.</Alert>;
}

async function carregarDadosPessoais(usuario: UsuarioSessao): Promise<LinhaDeDado[]> {
  const linhas: LinhaDeDado[] = [{ rotulo: 'E-mail', valor: usuario.email, icone: 'bi-envelope' }];

  if (usuario.perfil === 'ALUNO') {
    const aluno = await alunoService.buscarPorUsuario(usuario.id);
    if (aluno) {
      const curso = await cursoService.buscarPorId(aluno.cursoId);
      linhas.push({ rotulo: 'Matrícula', valor: aluno.matricula, icone: 'bi-person-badge' });
      linhas.push({ rotulo: 'Curso', valor: curso.nome, icone: 'bi-mortarboard' });
    }
  }

  if (usuario.perfil === 'PROFESSOR') {
    const professor = await professorService.buscarPorUsuario(usuario.id);
    if (professor) {
      linhas.push({ rotulo: 'SIAPE', valor: professor.siape, icone: 'bi-person-badge' });
      linhas.push({
        rotulo: 'Titulação',
        valor: rotuloTitulacaoProfessor[professor.titulacao],
        icone: 'bi-award',
      });
      linhas.push({
        rotulo: 'Área de atuação',
        valor: professor.areaAtuacao,
        icone: 'bi-journal-code',
      });
      if (professor.instituicaoOrigem) {
        linhas.push({
          rotulo: 'Instituição de origem',
          valor: professor.instituicaoOrigem,
          icone: 'bi-building',
        });
      }
    }
  }

  linhas.push({
    rotulo: 'Cadastrado em',
    valor: formatarDataHora(usuario.criadoEm),
    icone: 'bi-calendar-check',
  });
  return linhas;
}

function LayoutLogado() {
  const { usuario, sair } = useUsuarioLogado();
  const { naoLidas } = useNotificacoes();
  const [periodo, setPeriodo] = useState('');
  const [dadosPessoais, setDadosPessoais] = useState<LinhaDeDado[] | null>(null);

  useEffect(() => {
    let ativo = true;

    periodoLetivoService
      .listar()
      .then((periodos) => {
        if (ativo) {
          setPeriodo(periodoAtual(periodos)?.descricao ?? '');
        }
      })
      .catch(() => undefined);

    return () => {
      ativo = false;
    };
  }, []);

  if (!usuario) {
    return null;
  }

  const abrirDadosPessoais = () => {
    carregarDadosPessoais(usuario)
      .then(setDadosPessoais)
      .catch(() =>
        setDadosPessoais([
          {
            rotulo: 'Erro',
            valor: 'Não foi possível carregar os dados.',
            icone: 'bi-exclamation-triangle',
          },
        ]),
      );
  };

  return (
    <div className="row g-0 min-vh-100">
      <div className="col-12 col-md-3 col-xl-2 bg-dark d-print-none">
        <Sidebar itens={menuPorPerfil[usuario.perfil]} onMinhaConta={abrirDadosPessoais} />
      </div>
      <div className="col-12 col-md-9 col-xl-10 bg-light d-flex flex-column conteudo-principal">
        <Navbar
          periodo={periodo}
          nomeUsuario={usuario.nome}
          perfil={rotuloPerfil[usuario.perfil]}
          notificacoesNaoLidas={naoLidas}
          onAbrirDadosPessoais={abrirDadosPessoais}
          onSair={sair}
        />
        <DadosPessoais
          show={dadosPessoais !== null}
          nome={usuario.nome}
          perfil={rotuloPerfil[usuario.perfil]}
          linhas={dadosPessoais ?? []}
          onClose={() => setDadosPessoais(null)}
        />
        <main className="flex-grow-1 p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/" element={<RedirecionarParaInicio />} />
      <Route
        element={
          <RotaProtegida>
            <LayoutLogado />
          </RotaProtegida>
        }
      >
        <Route
          path="/painel-aluno"
          element={
            <RotaProtegida perfis={['ALUNO']}>
              <PainelAluno />
            </RotaProtegida>
          }
        />
        <Route
          path="/tccs"
          element={
            <RotaProtegida perfis={['ALUNO']}>
              <CadastrarTcc />
            </RotaProtegida>
          }
        />
        <Route
          path="/envio-pdf"
          element={
            <RotaProtegida perfis={['ALUNO']}>
              <EnvioPdf />
            </RotaProtegida>
          }
        />
        <Route
          path="/solicitar-banca"
          element={
            <RotaProtegida perfis={['ALUNO']}>
              <SolicitarBanca />
            </RotaProtegida>
          }
        />
        <Route
          path="/painel-professor"
          element={
            <RotaProtegida perfis={['PROFESSOR']}>
              <PainelProfessor />
            </RotaProtegida>
          }
        />
        <Route
          path="/painel-coordenador"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <PainelCoordenador />
            </RotaProtegida>
          }
        />
        <Route
          path="/ata-banca"
          element={
            <RotaProtegida perfis={['PROFESSOR', 'COORDENADOR']}>
              <AtaDaBanca />
            </RotaProtegida>
          }
        />
        <Route
          path="/orientandos"
          element={
            <RotaProtegida perfis={['PROFESSOR']}>
              <Orientandos />
            </RotaProtegida>
          }
        />
        <Route
          path="/disponibilidades"
          element={
            <RotaProtegida perfis={['PROFESSOR']}>
              <Disponibilidade />
            </RotaProtegida>
          }
        />
        <Route
          path="/avaliacao-banca"
          element={
            <RotaProtegida perfis={['PROFESSOR']}>
              <AvaliacaoBanca />
            </RotaProtegida>
          }
        />
        <Route
          path="/agenda-bancas"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <AgendaBancas />
            </RotaProtegida>
          }
        />
        <Route
          path="/salas"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Salas />
            </RotaProtegida>
          }
        />
        <Route
          path="/periodos"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Periodos />
            </RotaProtegida>
          }
        />
        <Route
          path="/professores"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Professores />
            </RotaProtegida>
          }
        />
        <Route
          path="/alunos"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Alunos />
            </RotaProtegida>
          }
        />
        <Route
          path="/cursos"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Cursos />
            </RotaProtegida>
          }
        />
        <Route
          path="/coordenadores"
          element={
            <RotaProtegida perfis={['COORDENADOR']}>
              <Coordenadores />
            </RotaProtegida>
          }
        />
        <Route
          path="/convites"
          element={
            <RotaProtegida perfis={['PROFESSOR']}>
              <ConvitesBanca />
            </RotaProtegida>
          }
        />
        <Route path="/notificacoes" element={<Notificacoes />} />
        <Route path="*" element={<TelaEmConstrucao />} />
      </Route>
    </Routes>
  );
}
