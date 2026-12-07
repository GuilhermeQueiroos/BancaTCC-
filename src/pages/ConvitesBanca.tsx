import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { useUsuarioLogado } from '../contexts/UsuarioLogadoContext';
import { bancaEmAberto, descreverLocalDaBanca } from '../models/Banca';
import { rotuloPapelMembroBanca, type StatusConvite } from '../models/MembroBanca';
import type { UsuarioSessao } from '../models/Usuario';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import ListaDeConvites, { type ConviteDaBanca } from './ConvitesBanca/ListaDeConvites';

interface DadosConvites {
  vinculado: boolean;
  convites: ConviteDaBanca[];
}

const carregarConvites = async (usuarioId: number): Promise<DadosConvites> => {
  const professor = await professorService.buscarPorUsuario(usuarioId);

  if (!professor) {
    return { vinculado: false, convites: [] };
  }

  const [membros, bancas, tccs, alunos, usuarios, salas] = await Promise.all([
    membroBancaService.listar(),
    bancaService.listar(),
    tccService.listar(),
    alunoService.listar(),
    usuarioService.listar(),
    salaService.listar(),
  ]);

  const convites = membros
    .filter((membro) => membro.professorId === professor.id && membro.statusConvite === 'PENDENTE')
    .flatMap((membro): ConviteDaBanca[] => {
      const banca = bancas.find((item) => item.id === membro.bancaId);
      const tcc = tccs.find((item) => item.id === banca?.tccId);
      const aluno = alunos.find((item) => item.id === tcc?.alunoId);

      if (!banca || !tcc || !bancaEmAberto(banca)) {
        return [];
      }

      return [
        {
          membroId: membro.id,
          bancaId: banca.id,
          nomeAluno: usuarios.find((item) => item.id === aluno?.usuarioId)?.nome ?? '',
          tituloDoTcc: tcc.titulo,
          dataHora: banca.dataHoraInicio,
          local: descreverLocalDaBanca(banca, salas),
          papel: rotuloPapelMembroBanca[membro.papel],
        },
      ];
    })
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora));

  return { vinculado: true, convites };
};

const avisarCoordenadores = async (
  resposta: string,
  convite: ConviteDaBanca,
  usuario: UsuarioSessao,
): Promise<void> => {
  const usuarios = await usuarioService.listar();

  await Promise.all(
    usuarios
      .filter((item) => item.perfil === 'COORDENADOR')
      .map((coordenador) =>
        notificacaoService.criar({
          usuarioId: coordenador.id,
          bancaId: convite.bancaId,
          tipo: 'CONVITE',
          mensagem: `${usuario.nome} ${resposta} o convite para a banca de ${convite.nomeAluno}.`,
          lida: false,
          enviadaEm: new Date().toISOString(),
        }),
      ),
  );
};

export default function ConvitesBanca() {
  const { usuario } = useUsuarioLogado();
  const [dados, setDados] = useState<DadosConvites | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  useEffect(() => {
    if (!usuario) {
      return;
    }

    let ativo = true;

    carregarConvites(usuario.id)
      .then((resultado) => {
        if (ativo) {
          setDados(resultado);
        }
      })
      .catch(() => {
        if (ativo) {
          setMensagemErro(
            'Não foi possível carregar os convites. Verifique se o comando npm run api está em execução.',
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [usuario, atualizacao]);

  if (!dados || !usuario) {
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

  const responder = async (convite: ConviteDaBanca, status: StatusConvite) => {
    const aceito = status === 'ACEITO';

    setMensagemSucesso('');
    setMensagemErro('');
    setEnviando(true);

    try {
      await membroBancaService.atualizar(convite.membroId, {
        statusConvite: status,
        respondidoEm: new Date().toISOString(),
      });
      await avisarCoordenadores(aceito ? 'aceitou' : 'recusou', convite, usuario);
      setMensagemSucesso(
        aceito
          ? `Convite aceito. Você avalia a banca de ${convite.nomeAluno} na tela Avaliação da banca.`
          : `Convite recusado. O coordenador foi avisado.`,
      );
      setAtualizacao((atual) => atual + 1);
    } catch {
      setMensagemErro('Não foi possível responder ao convite. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Convites para bancas</h2>
        <p className="text-muted mb-0">
          Aceite ou recuse os convites para participar de bancas. O coordenador é avisado da sua
          resposta.
        </p>
      </div>

      {mensagemSucesso && <Alert variant="success">{mensagemSucesso}</Alert>}
      {mensagemErro && <Alert variant="danger">{mensagemErro}</Alert>}
      {!dados.vinculado && (
        <Alert variant="warning">Este usuário não está vinculado a um professor.</Alert>
      )}

      <ListaDeConvites
        convites={dados.convites}
        ocupado={enviando}
        onAceitar={(convite) => responder(convite, 'ACEITO')}
        onRecusar={(convite) => responder(convite, 'RECUSADO')}
      />
    </>
  );
}
