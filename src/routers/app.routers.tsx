import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { useUsuarioLogado } from "../contexts/usuarioLogado.context";
import { LoginPages } from "../pages/LoginPages";

const RotaProtegida = ({ children }: { children: ReactNode }) => {
    const { usuario } = useUsuarioLogado();

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const TelaEmConstrucao = () => {
    const { usuario, sair } = useUsuarioLogado();

    return (
        <div className="container py-5">
            <Alert variant="info">
                Olá, {usuario?.nome} ({usuario?.perfil}). Esta tela ainda está em construção.
            </Alert>
            <Button variant="outline-secondary" onClick={sair}>
                Sair
            </Button>
        </div>
    );
};

export const AppRouter = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPages />} />
            <Route
                path="*"
                element={
                    <RotaProtegida>
                        <TelaEmConstrucao />
                    </RotaProtegida>
                }
            />
        </Routes>
    );
};
