import type { ReactNode } from "react";

interface AlertProps {
    variant: "primary" | "secondary" | "success" | "danger" | "warning" | "info";
    children: ReactNode;
}

export const Alert = ({ variant, children }: AlertProps) => {
    return (
        <div className={`alert alert-${variant}`} role="alert">
            {children}
        </div>
    );
};
