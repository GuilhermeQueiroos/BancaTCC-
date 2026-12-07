import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Select from '../components/Select';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { descreverLocalDaBanca } from '../models/Banca';
import { formatarDataHora } from '../models/Datas';
import { rotuloPapelMembroBanca } from '../models/MembroBanca';
import type { UsuarioSessao } from '../models/Usuario';
import { alunoService } from '../services/alunoService';
import { ataBancaService } from '../services/ataBancaService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { cursoService } from '../services/cursoService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import DocumentoDaAta, { type DadosDaAta } from './AtaDaBanca/DocumentoDaAta';
import { gerarPdfDaAta, nomeDoArquivoDaAta } from './AtaDaBanca/gerarPdfDaAta';

interface AtaDisponivel {
  bancaId: number;
  dataHora: string;
  dados: DadosDaAta;
}

const carregarAtas = async (usuario: UsuarioSessao): Promise<AtaDisponivel[]> => {
  const [bancas, membros, avaliacoes, tccs, alunos, usuarios, professores, salas, cursos] =
    await Promise.all([
      bancaService.listar(),
      membroBancaService.listar(),
      avaliacaoService.listar(),
      tccService.listar(),
      alunoService.listar(),
      usuarioService.listar(),
      professorService.listarComUsuario(),
      salaService.listar(),
      cursoService.listar(),
    ]);

  const professor =
    usuario.perfil === 'PROFESSOR' ? await professorService.buscarPorUsuario(usuario.id) : null;

  const realizadas = bancas.filter(
    (banca) =>
      banca.status === 'REALIZADA' &&
      banca.notaFinal !== undefined &&
      banca.resultado !== undefined &&
      (usuario.perfil === 'COORDENADOR' ||
        membros.some(
          (membro) =>
            membro.bancaId === banca.id &&
            membro.professorId === professor?.id &&
            membro.statusConvite !== 'RECUSADO',
        )),
  );

  return realizadas.flatMap((banca): AtaDisponivel[] => {
    const tcc = tccs.find((item) => item.id === banca.tccId);
    const aluno = alunos.find((item) => item.id === tcc?.alunoId);

    if (!tcc || !aluno || banca.notaFinal === undefined || banca.resultado === undefined) {
      return [];
    }

    const nomeDoProfessor = (professorId: number) =>
      professores.find((item) => item.id === professorId)?.usuario.nome ?? '';

    return [
      {
        bancaId: banca.id,
        dataHora: banca.dataHoraInicio,
        dados: {
          nomeAluno: usuarios.find((item) => item.id === aluno.usuarioId)?.nome ?? '',
          matricula: aluno.matricula,
          curso: cursos.find((item) => item.id === aluno.cursoId)?.nome ?? '',
          titulo: tcc.titulo,
          orientador: nomeDoProfessor(tcc.orientadorId),
          dataHora: banca.dataHoraInicio,
          local: descreverLocalDaBanca(banca, salas),
          membros: membros
            .filter((membro) => membro.bancaId === banca.id && membro.statusConvite !== 'RECUSADO')
            .map((membro) => {
              const avaliacao = avaliacoes.find((item) => item.membroBancaId === membro.id);
              return {
                id: membro.id,
                nome: nomeDoProfessor(membro.professorId),
                papel: rotuloPapelMembroBanca[membro.papel],
                nota: avaliacao?.nota ?? null,
                parecer: avaliacao?.parecer ?? '',
              };
            }),
          notaFinal: banca.notaFinal,
          resultado: banca.resultado,
          prazoCorrecoes: banca.prazoCorrecoes,
        },
      },
    ];
  });
};

export default function AtaDaBanca() {
  const { usuario } = useUsuarioLogado();
  const [atas, setAtas] = useState<AtaDisponivel[] | null>(null);
  const [bancaEscolhida, setBancaEscolhida] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    carregarAtas(usuario)
      .then((resultado) => {
        if (ativo) {
          setAtas(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar as atas. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (!atas) {
    return mensagemErro ? (
      <Alert variant="danger">{mensagemErro}</Alert>
    ) : (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  const ata = atas.find((item) => String(item.bancaId) === bancaEscolhida) ?? atas.at(0);

  const opcoes = atas.map((item) => ({
    value: String(item.bancaId),
    label: `${item.dados.nomeAluno} · ${formatarDataHora(item.dataHora)}`,
  }));

  const handleBaixar = async (item: AtaDisponivel) => {
    setMensagemErro('');

    try {
      const existente = await ataBancaService.buscarPorBanca(item.bancaId);

      if (!existente) {
        await ataBancaService.criar({
          bancaId: item.bancaId,
          caminhoPdf: nomeDoArquivoDaAta(item.dados),
          geradaEm: new Date().toISOString(),
          assinada: false,
        });
      }

      gerarPdfDaAta(item.dados);
    } catch {
      setMensagemErro('Não foi possível gerar a ata. Tente novamente.');
    }
  };

  return (
    <>
      <div className="d-print-none">
        <div className="mb-4">
          <h2 className="mb-1">Ata da banca</h2>
          <p className="text-muted mb-0">
            Consulte a ata das bancas já realizadas e baixe o PDF para imprimir e assinar.
          </p>
        </div>

        {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
        {!ata && (
          <Alert variant="info">
            Ainda não há bancas realizadas. A ata fica disponível depois que todos os avaliadores
            registrarem as notas.
          </Alert>
        )}

        {ata && (
          <div className="row g-3 align-items-end">
            <div className="col-lg-6">
              <Select
                label="Banca"
                name="banca"
                value={String(ata.bancaId)}
                onChange={(evento) => setBancaEscolhida(evento.target.value)}
                options={opcoes}
              />
            </div>
            <div className="col-lg-3 mb-3">
              <div className="d-grid">
                <Button variant="primary" onClick={() => handleBaixar(ata)}>
                  <i className="bi bi-file-earmark-pdf me-2"></i>
                  Baixar ata em PDF
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {ata && <DocumentoDaAta dados={ata.dados} />}
    </>
  );
}
