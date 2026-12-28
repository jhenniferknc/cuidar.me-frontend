import { Navigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFlask, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { entrarModoTeste, modoTesteAtivo, restaurarDadosTeste } from '../../services/modoTeste/modoTeste';
import './ModoTeste.css';

export const EntrarModoTeste = () => {
    entrarModoTeste();
    return <Navigate to="/principal" replace />;
};

export const AvisoModoTeste = () => {
    if (!modoTesteAtivo()) return null;

    const restaurar = () => {
        if (!window.confirm('Restaurar os dados de teste? O que você criou ou alterou no modo teste será descartado.')) return;
        restaurarDadosTeste();
        window.location.reload();
    };

    return (
        <div className="aviso-modo-teste" role="status">
            <p>
                <FontAwesomeIcon icon={faFlask} /> <strong>Modo teste:</strong> dados fictícios, salvos só neste navegador.
            </p>
            <button type="button" onClick={restaurar}>
                <FontAwesomeIcon icon={faRotateLeft} /> Restaurar dados
            </button>
        </div>
    );
};
