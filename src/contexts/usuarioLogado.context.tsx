import { createContext, useContext, useState, type ReactNode } from "react";
import { usuarioSessaoSchema, type IUsuario, type UsuarioSessao } from "../models/usuario.model";

const CHAVE_SESSAO = "bancatcc.usuario";

interface UsuarioLogadoValor {
    usuario: UsuarioSessao | null;
    entrar: (usuario: IUsuario, lembrar: boolean) => void;
    sair: () => void;
}

const UsuarioLogadoContext = createContext<UsuarioLogadoValor | null>(null);

const lerSessaoSalva = (): UsuarioSessao | null => {
    const texto = sessionStorage.getItem(CHAVE_SESSAO) ?? localStorage.getItem(CHAVE_SESSAO);

    if (!texto) {
        return null;
    }

    try {
        const resultado = usuarioSessaoSchema.safeParse(JSON.parse(texto));
        return resultado.success ? resultado.data : null;
    } catch {
        return null;
    }
};

export const UsuarioLogadoProvider = ({ children }: { children: ReactNode }) => {
    const [usuario, setUsuario] = useState<UsuarioSessao | null>(lerSessaoSalva);

    const entrar = (usuarioAutenticado: IUsuario, lembrar: boolean) => {
        const { senha: _senha, ...sessao } = usuarioAutenticado;
        const armazenamento = lembrar ? localStorage : sessionStorage;
        armazenamento.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
        setUsuario(sessao);
    };

    const sair = () => {
        sessionStorage.removeItem(CHAVE_SESSAO);
        localStorage.removeItem(CHAVE_SESSAO);
        setUsuario(null);
    };

    return <UsuarioLogadoContext value={{ usuario, entrar, sair }}>{children}</UsuarioLogadoContext>;
};

export const useUsuarioLogado = (): UsuarioLogadoValor => {
    const contexto = useContext(UsuarioLogadoContext);

    if (!contexto) {
        throw new Error("useUsuarioLogado deve ser usado dentro de UsuarioLogadoProvider");
    }

    return contexto;
};
