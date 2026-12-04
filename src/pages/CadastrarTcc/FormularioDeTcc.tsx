import type { ChangeEvent } from 'react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select, { type OpcaoSelect } from '../../components/Select';
import TextArea from '../../components/TextArea';
import type { CampoFormularioTcc, ErrosFormularioTcc, FormularioTcc } from '../../models/Tcc';

interface FormularioDeTccProps {
  titulo: string;
  formulario: FormularioTcc;
  erros: ErrosFormularioTcc;
  opcoesOrientador: OpcaoSelect[];
  opcoesCoorientador: OpcaoSelect[];
  salvando: boolean;
  textoDoBotao: string;
  onAlterar: (campo: CampoFormularioTcc, valor: string) => void;
  onSalvar: () => void;
  onCancelar?: () => void;
}

export default function FormularioDeTcc({
  titulo,
  formulario,
  erros,
  opcoesOrientador,
  opcoesCoorientador,
  salvando,
  textoDoBotao,
  onAlterar,
  onSalvar,
  onCancelar,
}: FormularioDeTccProps) {
  const alterarCampo =
    (campo: CampoFormularioTcc) =>
    (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onAlterar(campo, evento.target.value);

  return (
    <Card title={titulo}>
      <form
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          onSalvar();
        }}
      >
        <Input
          label="Título do TCC"
          type="text"
          name="titulo"
          value={formulario.titulo}
          onChange={alterarCampo('titulo')}
          error={erros.titulo}
          disabled={salvando}
        />
        <TextArea
          label="Resumo"
          name="resumo"
          rows={5}
          value={formulario.resumo}
          onChange={alterarCampo('resumo')}
          error={erros.resumo}
          disabled={salvando}
        />
        <Input
          label="Palavras-chave"
          type="text"
          name="palavrasChave"
          placeholder="Separe por vírgulas"
          value={formulario.palavrasChave}
          onChange={alterarCampo('palavrasChave')}
          error={erros.palavrasChave}
          disabled={salvando}
        />
        <div className="row">
          <div className="col-12 col-md-6">
            <Select
              label="Orientador"
              name="orientadorId"
              placeholder="Escolha o orientador"
              options={opcoesOrientador}
              value={formulario.orientadorId}
              onChange={alterarCampo('orientadorId')}
              error={erros.orientadorId}
              disabled={salvando}
            />
          </div>
          <div className="col-12 col-md-6">
            <Select
              label="Coorientador (opcional)"
              name="coorientadorId"
              placeholder="Sem coorientador"
              options={opcoesCoorientador}
              value={formulario.coorientadorId}
              onChange={alterarCampo('coorientadorId')}
              error={erros.coorientadorId}
              disabled={salvando}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          {onCancelar && (
            <Button variant="outline-secondary" onClick={onCancelar} disabled={salvando}>
              Cancelar
            </Button>
          )}
          <Button type="submit" disabled={salvando}>
            {salvando ? 'Salvando...' : textoDoBotao}
          </Button>
        </div>
      </form>
    </Card>
  );
}
