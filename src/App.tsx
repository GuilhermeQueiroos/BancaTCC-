import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Alert from './components/Alert';
import Navbar from './components/Navbar';
import Sidebar, { type ItemMenu } from './components/Sidebar';
import { useUsuarioLogado } from './contexts/UsuarioLogadoContext';
import { periodoAtual } from './models/PeriodoLetivo';
import { rotaInicialPorPerfil, rotuloPerfil, type PerfilUsuario } from './models/Usuario';
import Login from './pages/Login';
import PainelAluno from './pages/PainelAluno';
import { notificacaoService } from './services/notificacaoService';
import { periodoLetivoService } from './services/periodoLetivoService';

const itemNotificacoes: ItemMenu = {
  rotulo: 'Notificações',
  caminho: '/notificacoes',
  icone: 'bi-bell',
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
    { rotulo: 'Orientandos', caminho: '/orientandos', icone: 'bi-people' },
    { rotulo: 'Disponibilidade', caminho: '/disponibilidades', icone: 'bi-clock' },
    { rotulo: 'Avaliação da banca', caminho: '/avaliacao-banca', icone: 'bi-clipboard-check' },
    itemNotificacoes,
  ],
  COORDENADOR: [
    { rotulo: 'Agenda de bancas', caminho: '/agenda-bancas', icone: 'bi-calendar3' },
    { rotulo: 'Salas', caminho: '/salas', icone: 'bi-door-open' },
    { rotulo: 'Períodos', caminho: '/periodos', icone: 'bi-calendar-range' },
    { rotulo: 'Professores', caminho: '/professores', icone: 'bi-person-badge' },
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

function LayoutLogado() {
  const { usuario, sair } = useUsuarioLogado();
  const [periodo, setPeriodo] = useState('');
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    Promise.all([periodoLetivoService.listar(), notificacaoService.contarNaoLidas(usuario.id)])
      .then(([periodos, quantidade]) => {
        if (ativo) {
          setPeriodo(periodoAtual(periodos)?.descricao ?? '');
          setNotificacoesNaoLidas(quantidade);
        }
      })
      .catch(() => undefined);

    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (!usuario) {
    return null;
  }

  return (
    <div className="row g-0 min-vh-100">
      <div className="col-12 col-md-3 col-xl-2 bg-dark">
        <Sidebar itens={menuPorPerfil[usuario.perfil]} />
      </div>
      <div className="col-12 col-md-9 col-xl-10 bg-light d-flex flex-column">
        <Navbar
          periodo={periodo}
          nomeUsuario={usuario.nome}
          perfil={rotuloPerfil[usuario.perfil]}
          notificacoesNaoLidas={notificacoesNaoLidas}
          onSair={sair}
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
        <Route path="*" element={<TelaEmConstrucao />} />
      </Route>
    </Routes>
  );
}
