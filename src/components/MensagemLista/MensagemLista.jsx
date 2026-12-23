import './MensagemLista.css';

const MensagemLista = ({ children }) => (
    <p className="mensagem-lista" role="status">{children}</p>
);

export default MensagemLista;
