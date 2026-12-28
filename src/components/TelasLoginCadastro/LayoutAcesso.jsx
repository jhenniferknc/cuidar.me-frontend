import './LoginCadastro.css';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck } from '@fortawesome/free-solid-svg-icons';
import logonome from '../../assets/logonome.webp';

const BENEFICIOS = [
    'Pacientes e prontuários organizados',
    'Agenda com lembretes pelo WhatsApp',
    'Pagamentos e recibos em um só lugar',
];

const LayoutAcesso = ({ titulo, subtitulo, rodape, children }) => (
    <div className="acesso">
        <aside className="acesso-marca">
            <NavLink to="/" className="acesso-logo-link">
                <img src={logonome} alt="Cuidar.me" className="acesso-logo" />
            </NavLink>
            <p className="acesso-slogan">A rotina do seu consultório, organizada.</p>
            <ul className="acesso-beneficios">
                {BENEFICIOS.map((beneficio) => (
                    <li key={beneficio}>
                        <FontAwesomeIcon icon={faCheck} /> {beneficio}
                    </li>
                ))}
            </ul>
        </aside>

        <main className="acesso-conteudo">
            <div className="acesso-cartao">
                <h1>{titulo}</h1>
                {subtitulo && <p className="acesso-subtitulo">{subtitulo}</p>}
                {children}
                {rodape && <p className="acesso-rodape">{rodape}</p>}
            </div>
            <NavLink to="/" className="acesso-voltar">
                <FontAwesomeIcon icon={faArrowLeft} /> Voltar à página inicial
            </NavLink>
        </main>
    </div>
);

export default LayoutAcesso;
