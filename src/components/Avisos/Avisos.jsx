import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';
import './Avisos.css';

const AvisosContext = createContext(null);

const DURACAO = { sucesso: 4000, erro: 6000 };

export const AvisosProvider = ({ children }) => {
    const [avisos, setAvisos] = useState([]);
    const proximoId = useRef(0);

    const fechar = useCallback((id) => {
        setAvisos(atuais => atuais.filter(aviso => aviso.id !== id));
    }, []);

    const mostrar = useCallback((mensagem, tipo) => {
        proximoId.current += 1;
        const id = proximoId.current;
        setAvisos(atuais => [...atuais, { id, mensagem, tipo }]);
        setTimeout(() => fechar(id), DURACAO[tipo]);
    }, [fechar]);

    const valor = useMemo(() => ({
        avisarSucesso: (mensagem) => mostrar(mensagem, 'sucesso'),
        avisarErro: (mensagem) => mostrar(mensagem, 'erro'),
    }), [mostrar]);

    return (
        <AvisosContext.Provider value={valor}>
            {children}
            <div className="avisos-container">
                {avisos.map(aviso => (
                    <div
                        key={aviso.id}
                        className={`aviso aviso-${aviso.tipo}`}
                        role={aviso.tipo === 'erro' ? 'alert' : 'status'}
                    >
                        <FontAwesomeIcon
                            className="aviso-icone"
                            icon={aviso.tipo === 'erro' ? faCircleExclamation : faCircleCheck}
                        />
                        <p className="aviso-mensagem">{aviso.mensagem}</p>
                        <button
                            type="button"
                            className="aviso-fechar"
                            aria-label="Fechar aviso"
                            onClick={() => fechar(aviso.id)}
                        >
                            <FontAwesomeIcon icon={faXmark} />
                        </button>
                    </div>
                ))}
            </div>
        </AvisosContext.Provider>
    );
};

export const useAvisos = () => useContext(AvisosContext);
