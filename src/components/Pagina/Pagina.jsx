import './Pagina.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Pagina = ({ titulo, subtitulo, acoes, className = '', children }) => (
    <div className={`pagina ${className}`.trim()}>
        <header className="pagina-cabecalho">
            <div className="pagina-textos">
                <h1 className="pagina-titulo">{titulo}</h1>
                {subtitulo && <p className="pagina-subtitulo">{subtitulo}</p>}
            </div>
            {acoes && <div className="pagina-acoes">{acoes}</div>}
        </header>
        {children}
    </div>
);

export const Abas = ({ abas, ativa, onMudar }) => (
    <div className="abas">
        {abas.map(({ id, rotulo, icone }) => (
            <button
                key={id}
                type="button"
                className={`aba ${ativa === id ? 'ativa' : ''}`.trim()}
                aria-pressed={ativa === id}
                onClick={() => onMudar(id)}
            >
                {icone && <FontAwesomeIcon icon={icone} />} {rotulo}
            </button>
        ))}
    </div>
);

export default Pagina;
