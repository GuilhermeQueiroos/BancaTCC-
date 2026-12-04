import type { ChangeEvent } from 'react';
import Badge from '../../components/Badge';
import Card from '../../components/Card';
import Select, { type OpcaoSelect } from '../../components/Select';
import type {
  CampoFormularioBanca,
  ErrosFormularioBanca,
  FormularioBanca,
} from '../../models/Banca';
import type { ProfessorComUsuario } from '../../models/Professor';

type CampoDeMembro = 'presidenteId' | 'avaliadorUmId' | 'avaliadorDoisId' | 'suplenteId';

interface MembrosDaBancaProps {
  formulario: FormularioBanca;
  erros: ErrosFormularioBanca;
  professores: ProfessorComUsuario[];
  orientadorId: number;
  onAlterar: (campo: CampoFormularioBanca, valor: string) => void;
}

const camposDeMembro: { campo: CampoDeMembro; rotulo: string }[] = [
  { campo: 'presidenteId', rotulo: 'Presidente' },
  { campo: 'avaliadorUmId', rotulo: 'Avaliador 1' },
  { campo: 'avaliadorDoisId', rotulo: 'Avaliador 2' },
  { campo: 'suplenteId', rotulo: 'Suplente (opcional)' },
];

export default function MembrosDaBanca({
  formulario,
  erros,
  professores,
  orientadorId,
  onAlterar,
}: MembrosDaBancaProps) {
  const opcoesPara = (campoAtual: CampoDeMembro): OpcaoSelect[] => {
    const escolhidosEmOutrosPapeis = camposDeMembro
      .filter((membro) => membro.campo !== campoAtual)
      .map((membro) => formulario[membro.campo]);

    return professores
      .filter((professor) => !escolhidosEmOutrosPapeis.includes(String(professor.id)))
      .map((professor) => ({
        value: String(professor.id),
        label: professor.externo ? `${professor.usuario.nome} (externo)` : professor.usuario.nome,
      }));
  };

  return (
    <Card title="1. Membros da banca">
      {camposDeMembro.map(({ campo, rotulo }) => {
        const escolhido = formulario[campo];

        return (
          <div key={campo} className="row align-items-start">
            <div className="col-12 col-md-8">
              <Select
                label={rotulo}
                name={campo}
                placeholder="Escolha o professor"
                options={opcoesPara(campo)}
                value={escolhido}
                onChange={(evento: ChangeEvent<HTMLSelectElement>) =>
                  onAlterar(campo, evento.target.value)
                }
                error={erros[campo]}
              />
            </div>
            <div className="col-12 col-md-4 pb-3 pt-md-4">
              {escolhido !== '' &&
                (Number(escolhido) === orientadorId ? (
                  <Badge variant="info">Orientador</Badge>
                ) : (
                  <Badge variant="warning">Convite pendente</Badge>
                ))}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
