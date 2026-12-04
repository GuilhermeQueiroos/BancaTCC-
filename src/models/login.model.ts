import { z } from "zod";
import type { PerfilUsuario } from "./usuario.model";

export interface ICredenciaisLogin {
    email: string;
    senha: string;
}

export type ErrosLogin = Partial<Record<keyof ICredenciaisLogin, string>>;

export const loginSchema = z.object({
    email: z.string().min(1, "O e-mail é obrigatório").email("Digite um e-mail válido"),
    senha: z.string().min(1, "A senha é obrigatória"),
});

export const rotaInicialPorPerfil = (perfil: PerfilUsuario): string => {
    switch (perfil) {
        case "ALUNO":
            return "/painel-aluno";
        case "PROFESSOR":
            return "/orientandos";
        case "COORDENADOR":
            return "/agenda-bancas";
    }
};
