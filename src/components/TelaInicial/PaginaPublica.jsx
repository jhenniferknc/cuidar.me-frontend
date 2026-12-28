import './PaginaPublica.css';
import { NavLink } from 'react-router-dom';
import logonome from '../../assets/logonome.webp';

const PaginaPublica = ({ imagem, descricaoImagem, children }) => (
  <div className="publica">
    <header className="publica-cabecalho">
      <NavLink to="/" className="publica-logo-link">
        <img src={logonome} alt="Cuidar.me" className="publica-logo" />
      </NavLink>
      <nav className="publica-menu" aria-label="Principal">
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/sobre">Sobre</NavLink>
        <NavLink to="/contato">Contato</NavLink>
      </nav>
      <NavLink to="/login" className="publica-entrar">Entrar</NavLink>
    </header>

    <main className="publica-conteudo">
      <div className="publica-texto">{children}</div>
      <div className="publica-imagem">
        <img src={imagem} alt={descricaoImagem} />
      </div>
    </main>
  </div>
);

export default PaginaPublica;
