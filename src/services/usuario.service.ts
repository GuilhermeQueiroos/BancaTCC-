import type { IUsuario } from "../models/usuario.model";
import { request } from "./api";

export const usuarioService = {
    autenticar: async (email: string, senha: string): Promise<IUsuario | null> => {
        const consulta = `email=${encodeURIComponent(email)}&senha=${encodeURIComponent(senha)}`;
        const usuarios = await request<IUsuario[]>(`/usuarios?${consulta}`);
        return usuarios.at(0) ?? null;
    },
};
