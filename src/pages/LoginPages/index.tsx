import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { useUsuarioLogado } from "../../contexts/usuarioLogado.context";
import { loginSchema, rotaInicialPorPerfil, type ErrosLogin } from "../../models/login.model";
import { usuarioService } from "../../services/usuario.service";

const vantagens = [
    { icone: "bi-file-earmark-pdf", texto: "Envio versionado do PDF" },
    { icone: "bi-calendar-check", texto: "Agendamento com checagem de conflitos" },
    { icone: "bi-clipboard-check", texto: "Avaliação e ata digitais" },
];

const fundoDegrade = { background: "linear-gradient(135deg, #0d6efd 0%, #052c65 100%)" };

export const LoginPages = () => {
    const { usuario, entrar } = useUsuarioLogado();
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [lembrar, setLembrar] = useState(false);
    const [erros, setErros] = useState<ErrosLogin>({});
    const [mensagemErro, setMensagemErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    if (usuario) {
        return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
    }

    const validar = (): boolean => {
        const resultado = loginSchema.safeParse({ email: email.trim(), senha });
        const novosErros: ErrosLogin = {};

        if (!resultado.success) {
            resultado.error.issues.forEach((problema) => {
                const campo = problema.path[0];
                if (campo === "email" || campo === "senha") {
                    novosErros[campo] = problema.message;
                }
            });
        }

        setErros(novosErros);
        return resultado.success;
    };

    const handleSubmit = async (evento: FormEvent<HTMLFormElement>) => {
        evento.preventDefault();
        setMensagemErro("");

        if (!validar()) {
            return;
        }

        setCarregando(true);

        try {
            const encontrado = await usuarioService.autenticar(email.trim().toLowerCase(), senha);

            if (!encontrado) {
                setMensagemErro("E-mail ou senha inválidos.");
            } else if (!encontrado.ativo) {
                setMensagemErro("Este usuário está inativo. Procure a coordenação.");
            } else {
                entrar(encontrado, lembrar);
            }
        } catch {
            setMensagemErro("Não foi possível conectar à API. Verifique se o comando npm run api está em execução.");
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row min-vh-100">
                <div
                    className="col-lg-6 d-none d-lg-flex flex-column justify-content-center text-white p-5"
                    style={fundoDegrade}
                >
                    <div className="mx-auto" style={{ maxWidth: 440 }}>
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <img src="/favicon.svg" alt="Logo BancaTCC" width={56} height={56} />
                            <h1 className="h2 fw-bold mb-0">BancaTCC</h1>
                        </div>
                        <p className="fs-4 mb-5">
                            Da versão final do PDF à ata da banca, todo o fim do TCC em um só lugar.
                        </p>
                        <ul className="list-unstyled d-grid gap-3 mb-0">
                            {vantagens.map((vantagem) => (
                                <li key={vantagem.texto} className="d-flex align-items-center gap-3 fs-5">
                                    <i className={`bi ${vantagem.icone} fs-3`}></i>
                                    {vantagem.texto}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="col-12 col-lg-6 d-flex flex-column align-items-center justify-content-center bg-white p-4">
                    <div className="d-flex d-lg-none align-items-center gap-2 mb-4">
                        <img src="/favicon.svg" alt="Logo BancaTCC" width={40} height={40} />
                        <span className="h3 fw-bold mb-0 text-primary">BancaTCC</span>
                    </div>

                    <div className="w-100" style={{ maxWidth: 420 }}>
                        <Card title="Entrar">
                            <form onSubmit={handleSubmit} noValidate>
                                {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}

                                <Input
                                    id="email"
                                    label="E-mail"
                                    type="email"
                                    placeholder="seu.nome@pucgo.edu.br"
                                    autoComplete="username"
                                    size="lg"
                                    value={email}
                                    onChange={setEmail}
                                    error={erros.email}
                                    disabled={carregando}
                                />
                                <Input
                                    id="senha"
                                    label="Senha"
                                    type="password"
                                    placeholder="Digite sua senha"
                                    autoComplete="current-password"
                                    size="lg"
                                    value={senha}
                                    onChange={setSenha}
                                    error={erros.senha}
                                    disabled={carregando}
                                />

                                <div className="form-check mb-4">
                                    <input
                                        id="lembrar"
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={lembrar}
                                        onChange={(evento) => setLembrar(evento.target.checked)}
                                    />
                                    <label htmlFor="lembrar" className="form-check-label">
                                        Lembrar-me
                                    </label>
                                </div>

                                <div className="d-grid">
                                    <Button type="submit" size="lg" disabled={carregando}>
                                        {carregando ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                                Entrando...
                                            </>
                                        ) : (
                                            "Entrar"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
