import { NavLink } from 'react-router-dom';

export interface ItemMenu {
  rotulo: string;
  caminho: string;
  icone: string;
}

interface SidebarProps {
  itens: ItemMenu[];
  onMinhaConta: () => void;
}

export default function Sidebar({ itens, onMinhaConta }: SidebarProps) {
  return (
    <aside className="menu-lateral sticky-top d-flex flex-column p-3 text-white">
      <div className="d-flex align-items-center gap-2 px-2 py-3 mb-3">
        <img src="/favicon.svg" alt="Logo BancaTCC" width={32} height={32} />
        <span className="fs-5 fw-bold">BancaTCC</span>
      </div>
      <nav className="nav nav-pills flex-column gap-1">
        {itens.map((item) => (
          <NavLink
            key={item.caminho}
            to={item.caminho}
            className={({ isActive }) =>
              `nav-link rounded-pill px-3 ${isActive ? 'active' : 'text-white-50'}`
            }
          >
            <i className={`bi ${item.icone} me-2`}></i>
            {item.rotulo}
          </NavLink>
        ))}
      </nav>
      <div className="border-top border-secondary mt-auto pt-3">
        <button
          type="button"
          className="nav-link rounded-pill px-3 text-white-50 w-100 text-start"
          onClick={onMinhaConta}
        >
          <i className="bi bi-person me-2"></i>
          Minha conta
        </button>
      </div>
    </aside>
  );
}
