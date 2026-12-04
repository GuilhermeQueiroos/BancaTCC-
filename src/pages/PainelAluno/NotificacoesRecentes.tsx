import Badge from '../../components/Badge';
import Card from '../../components/Card';
import { formatarDataHora } from '../../models/Datas';
import type { Notificacao } from '../../models/Notificacao';

interface NotificacoesRecentesProps {
  notificacoes: Notificacao[];
}

export default function NotificacoesRecentes({ notificacoes }: NotificacoesRecentesProps) {
  return (
    <Card title="Notificações recentes">
      {notificacoes.length === 0 ? (
        <p className="text-muted mb-0">Você não tem notificações.</p>
      ) : (
        <ul className="list-group list-group-flush">
          {notificacoes.map((notificacao) => (
            <li
              key={notificacao.id}
              className="list-group-item px-0 d-flex justify-content-between gap-3"
            >
              <div>
                <div>{notificacao.mensagem}</div>
                <small className="text-muted">{formatarDataHora(notificacao.enviadaEm)}</small>
              </div>
              {!notificacao.lida && (
                <div>
                  <Badge variant="primary">Nova</Badge>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
