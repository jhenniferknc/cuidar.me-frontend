import '../TelaInicial.css';
import './Contato.css';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone } from '@fortawesome/free-solid-svg-icons';
import logonome from '../../../assets/logonome.webp';
import psicologa from '../../../assets/psicologa-contato.webp';

const Contato = () => {
  const navigate = useNavigate();
  return (
    <div className="pagina-inicial-container">
      <header className="cabecalho">
        <img src={logonome} alt="Logo Cuidar.me" className="logo" />
        <nav className="menu">
          <a href="#inicio" onClick={() => navigate('/')}>Início</a>
          <a href="#sobre" onClick={() => navigate('/sobre')}>Sobre</a>
          <a href="#contato">Contato</a>
        </nav>
      </header>

      <main className="conteudo-contato">
        <div className="texto-contato">
          <h1>Contato</h1>
          <p>
            Jhennifer Kelly Nicolau da Cunha<br></br>
            <FontAwesomeIcon icon={faEnvelope} className="icone" />jhenniferkelly@gmail.com<br></br>
            <FontAwesomeIcon icon={faPhone} className="icone" />(83) 91234-5678
          </p>
          <p>
            Joyce Gregório da Silva<br></br>
            <FontAwesomeIcon icon={faEnvelope} className="icone" />joycegregorio@gmail.com<br></br>
            <FontAwesomeIcon icon={faPhone} className="icone" />(83) 98765-4321
          </p>
        </div>
        <div className="imagem-contato">
          <img src={psicologa} alt="Psicologa" />
        </div>
      </main>
    </div>
  );
};

export default Contato;