import type { ReactNode } from "react";

interface CardProps {
    title?: string;
    children: ReactNode;
}

export const Card = ({ title, children }: CardProps) => {
    return (
        <div className="card shadow-sm">
            <div className="card-body p-4">
                {title && <h4 className="card-title mb-4">{title}</h4>}
                {children}
            </div>
        </div>
    );
};
