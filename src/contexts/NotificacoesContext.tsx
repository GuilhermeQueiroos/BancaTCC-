import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { notificacaoService } from '../services/notificacaoService';
import { useUsuarioLogado } from './UsuarioLogadoContext';

interface NotificacoesValor {
  naoLidas: number;
  recarregar: () => void;
}

const NotificacoesContext = createContext<NotificacoesValor | null>(null);

export function NotificacoesProvider({ children }: { children: ReactNode }) {
  const { usuario } = useUsuarioLogado();
  const [naoLidas, setNaoLidas] = useState(0);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    notificacaoService
      .contarNaoLidas(usuario.id)
      .then((quantidade) => {
        if (ativo) {
          setNaoLidas(quantidade);
        }
      })
      .catch(() => undefined);

    return () => {
      ativo = false;
    };
  }, [usuario, versao]);

  const recarregar = () => setVersao((atual) => atual + 1);

  return (
    <NotificacoesContext value={{ naoLidas: usuario ? naoLidas : 0, recarregar }}>
      {children}
    </NotificacoesContext>
  );
}

export function useNotificacoes(): NotificacoesValor {
  const contexto = useContext(NotificacoesContext);

  if (!contexto) {
    throw new Error('useNotificacoes deve ser usado dentro de NotificacoesProvider');
  }

  return contexto;
}
