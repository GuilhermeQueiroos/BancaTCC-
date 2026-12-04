import { z } from "zod";

export const perfisUsuario = ["ALUNO", "PROFESSOR", "COORDENADOR"] as const;

export type PerfilUsuario = (typeof perfisUsuario)[number];

export interface IUsuario {
    id: number;
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
    ativo: boolean;
    criadoEm: string;
}

export type UsuarioSessao = Omit<IUsuario, "senha">;

export const usuarioSessaoSchema = z.object({
    id: z.number(),
    nome: z.string(),
    email: z.string(),
    perfil: z.enum(perfisUsuario),
    ativo: z.boolean(),
    criadoEm: z.string(),
});
