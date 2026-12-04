import Button from '../../components/Button';
import Card from '../../components/Card';

export interface LinhaDoResumo {
  rotulo: string;
  valor: string;
}

interface ResumoDaBancaProps {
  tituloDoTcc: string;
  linhas: LinhaDoResumo[];
  enviando: boolean;
  onEnviar: () => void;
}

export default function ResumoDaBanca({
  tituloDoTcc,
  linhas,
  enviando,
  onEnviar,
}: ResumoDaBancaProps) {
  return (
    <Card title="Resumo da banca">
      <p className="text-muted small mb-3">{tituloDoTcc}</p>

      <dl className="mb-4">
        {linhas.map((linha) => (
          <div
            key={linha.rotulo}
            className="d-flex justify-content-between gap-3 border-bottom py-2"
          >
            <dt className="fw-normal text-muted">{linha.rotulo}</dt>
            <dd className="mb-0 text-end">{linha.valor}</dd>
          </div>
        ))}
      </dl>

      <div className="d-grid">
        <Button size="lg" onClick={onEnviar} disabled={enviando}>
          Enviar solicitação
        </Button>
      </div>
    </Card>
  );
}
