import { useState } from 'react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Checkbox from '../../components/Checkbox';
import Input from '../../components/Input';
import TextArea from '../../components/TextArea';
import {
  criteriosAvaliacao,
  formatarNota,
  formularioAvaliacaoSchema,
  formularioAvaliacaoVazio,
  NOTA_MAXIMA_CRITERIO,
  somarNotas,
  validarAvaliacao,
  type CriterioAvaliacao,
  type ErrosAvaliacao,
  type FormularioAvaliacao,
} from '../../models/Avaliacao';

interface FormularioDeAvaliacaoProps {
  membroId: number;
  enviando: boolean;
  onRegistrar: (formulario: FormularioAvaliacao) => Promise<boolean>;
}

const lerRascunho = (chave: string): FormularioAvaliacao => {
  const texto = localStorage.getItem(chave);

  if (!texto) {
    return formularioAvaliacaoVazio;
  }

  try {
    const resultado = formularioAvaliacaoSchema.safeParse(JSON.parse(texto));
    return resultado.success ? resultado.data : formularioAvaliacaoVazio;
  } catch {
    return formularioAvaliacaoVazio;
  }
};

export default function FormularioDeAvaliacao({
  membroId,
  enviando,
  onRegistrar,
}: FormularioDeAvaliacaoProps) {
  const chaveDoRascunho = `rascunho-avaliacao-${membroId}`;
  const [formulario, setFormulario] = useState<FormularioAvaliacao>(() =>
    lerRascunho(chaveDoRascunho),
  );
  const [erros, setErros] = useState<ErrosAvaliacao>({});
  const [rascunhoSalvo, setRascunhoSalvo] = useState(false);

  const handleAlterarNota = (criterio: CriterioAvaliacao, valor: string) => {
    setFormulario((atual) => ({ ...atual, notas: { ...atual.notas, [criterio]: valor } }));
    setRascunhoSalvo(false);
  };

  const handleSalvarRascunho = () => {
    localStorage.setItem(chaveDoRascunho, JSON.stringify(formulario));
    setRascunhoSalvo(true);
  };

  const handleRegistrar = async () => {
    const novosErros = validarAvaliacao(formulario);
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    const registrada = await onRegistrar(formulario);

    if (registrada) {
      localStorage.removeItem(chaveDoRascunho);
    }
  };

  return (
    <Card title="Avaliação">
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          handleRegistrar();
        }}
      >
        <div className="row">
          {criteriosAvaliacao.map((criterio) => (
            <div key={criterio.chave} className="col-sm-6">
              <Input
                label={`${criterio.rotulo} (0 a ${String(NOTA_MAXIMA_CRITERIO).replace('.', ',')})`}
                type="number"
                name={criterio.chave}
                value={formulario.notas[criterio.chave]}
                onChange={(evento) => handleAlterarNota(criterio.chave, evento.target.value)}
                error={erros[criterio.chave]}
                disabled={enviando}
              />
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center bg-light rounded p-3 mb-3">
          <span className="text-muted">Nota atribuída</span>
          <span className="fs-4 fw-bold">{formatarNota(somarNotas(formulario.notas))} / 10,0</span>
        </div>

        <TextArea
          label="Parecer"
          name="parecer"
          value={formulario.parecer}
          onChange={(evento) => {
            setFormulario((atual) => ({ ...atual, parecer: evento.target.value }));
            setRascunhoSalvo(false);
          }}
          rows={5}
          placeholder="Descreva os pontos fortes, as fragilidades e as recomendações."
          error={erros.parecer}
          disabled={enviando}
        />

        <Checkbox
          label="Exigir correções antes da versão final"
          name="exigirCorrecoes"
          checked={formulario.exigirCorrecoes}
          onChange={(evento) => {
            setFormulario((atual) => ({ ...atual, exigirCorrecoes: evento.target.checked }));
            setRascunhoSalvo(false);
          }}
          disabled={enviando}
        />

        <div className="d-flex align-items-center gap-2">
          <Button variant="outline-secondary" onClick={handleSalvarRascunho} disabled={enviando}>
            Salvar rascunho
          </Button>
          <Button type="submit" disabled={enviando}>
            Registrar avaliação
          </Button>
          {rascunhoSalvo && (
            <small className="text-success ms-2">Rascunho salvo neste navegador.</small>
          )}
        </div>
      </form>
    </Card>
  );
}
