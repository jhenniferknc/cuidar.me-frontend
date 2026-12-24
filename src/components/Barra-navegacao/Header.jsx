import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Header.css';
import { encerrarSessao } from '../../services/sessao';
import logonome from '../../assets/logonome.webp';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes, faUserFriends } from '@fortawesome/free-solid-svg-icons';

const Header = () => {
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  const fecharMenu = () => setMenuAberto(false);

  const handleLogout = () => {
    fecharMenu();
    encerrarSessao();
    navigate('/');
  };

  return (
    <header className="cabecalho-principal">
      <div className="logo-principal">
        <img src={logonome} alt="Logo Cuidar.me" className="logo" />
      </div>
      <nav className={`nav-principal ${menuAberto ? 'aberto' : ''}`}>
        <NavLink to="/principal" onClick={fecharMenu}>Início</NavLink>
        <NavLink to="/paciente" onClick={fecharMenu}>Pacientes</NavLink>
        <NavLink to="/agenda" onClick={fecharMenu}>Agenda</NavLink>
        <NavLink to="/prontuarios" onClick={fecharMenu}>Prontuários</NavLink>
        <NavLink to="/pagamentos" onClick={fecharMenu}>Pagamentos</NavLink>
        <NavLink to="/" onClick={handleLogout}>Sair</NavLink>
      </nav>

      <div className="perfil-container">
        <NavLink to="/perfil" className="perfil-button" onClick={fecharMenu}>
          <FontAwesomeIcon icon={faUserFriends}/>
        </NavLink>
        <button
          type="button"
          className="menu-toggle"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto(aberto => !aberto)}
        >
          <FontAwesomeIcon icon={menuAberto ? faTimes : faBars} />
        </button>
      </div>
    </header>
  );
};

export default Header;