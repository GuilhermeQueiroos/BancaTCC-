import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
}

export default function Card({ title, children }: CardProps) {
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body p-4">
        {title && <h4 className="card-title mb-4">{title}</h4>}
        {children}
      </div>
    </div>
  );
}
