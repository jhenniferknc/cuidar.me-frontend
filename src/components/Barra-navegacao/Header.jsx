import { NavLink, useNavigate } from 'react-router-dom';
import './Header.css';
import { encerrarSessao } from '../../services/sessao';
import logonome from '../../assets/logonome.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserFriends } from '@fortawesome/free-solid-svg-icons';

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    encerrarSessao();
    navigate('/');
  };

  return (
    <header className="cabecalho-principal">
      <div className="logo-principal">
        <img src={logonome} alt="Logo Cuidar.me" className="logo" />
      </div>
      <nav className="nav-principal">
        <NavLink to="/principal">Início</NavLink>
        <NavLink to="/paciente">Pacientes</NavLink>
        <NavLink to="/agenda">Agenda</NavLink>
        <NavLink to="/prontuarios">Prontuários</NavLink>
        <NavLink to="/pagamentos">Pagamentos</NavLink>
        <NavLink to="/" onClick={handleLogout}>Sair</NavLink>
      </nav>

      <div className="perfil-container">
        <NavLink to="/perfil" className="perfil-button">
          <FontAwesomeIcon icon={faUserFriends}/>
        </NavLink>
      </div>
    </header>
  );
};

export default Header;