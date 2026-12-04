import type { ButtonHTMLAttributes, ReactNode } from "react";

type VarianteBotao =
    | "primary"
    | "secondary"
    | "success"
    | "danger"
    | "warning"
    | "info"
    | "light"
    | "dark"
    | "outline-primary"
    | "outline-secondary"
    | "outline-success"
    | "outline-danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: VarianteBotao;
    size?: "sm" | "lg";
}

export const Button = ({ children, variant = "primary", size, type = "button", ...props }: ButtonProps) => {
    const classeTamanho = size ? `btn-${size}` : "";

    return (
        <button type={type} className={`btn btn-${variant} ${classeTamanho}`} {...props}>
            {children}
        </button>
    );
};
