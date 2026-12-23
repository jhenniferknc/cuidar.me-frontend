import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';
import './Avisos.css';

const AvisosContext = createContext(null);

const DURACAO = { sucesso: 4000, erro: 6000 };

export const ERRO_CARREGAR = 'Não foi possível carregar os dados. Verifique sua conexão e tente novamente.';

const Confirmacao = ({ mensagem, textoConfirmar, perigo, onResponder }) => {
    const caixaRef = useRef(null);
    const voltarRef = useRef(null);

    useEffect(() => {
        const focoAnterior = document.activeElement;
        voltarRef.current.focus();
        const aoTeclar = (evento) => {
            if (evento.key === 'Escape') {
                onResponder(false);
                return;
            }
            if (evento.key !== 'Tab') return;
            const botoes = caixaRef.current.querySelectorAll('button');
            const primeiro = botoes[0];
            const ultimo = botoes[botoes.length - 1];
            if (evento.shiftKey && document.activeElement === primeiro) {
                evento.preventDefault();
                ultimo.focus();
            } else if (!evento.shiftKey && document.activeElement === ultimo) {
                evento.preventDefault();
                primeiro.focus();
            } else if (!caixaRef.current.contains(document.activeElement)) {
                evento.preventDefault();
                primeiro.focus();
            }
        };
        document.addEventListener('keydown', aoTeclar);
        return () => {
            document.removeEventListener('keydown', aoTeclar);
            if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
        };
    }, [onResponder]);

    return (
        <div className="confirmacao-fundo" onClick={() => onResponder(false)}>
            <div
                ref={caixaRef}
                className="confirmacao-caixa"
                role="alertdialog"
                aria-modal="true"
                aria-describedby="confirmacao-mensagem"
                onClick={(evento) => evento.stopPropagation()}
            >
                <p id="confirmacao-mensagem" className="confirmacao-mensagem">{mensagem}</p>
                <div className="confirmacao-acoes">
                    <button ref={voltarRef} type="button" className="confirmacao-voltar" onClick={() => onResponder(false)}>
                        Voltar
                    </button>
                    <button
                        type="button"
                        className={`confirmacao-confirmar ${perigo ? 'confirmacao-perigo' : ''}`}
                        onClick={() => onResponder(true)}
                    >
                        {textoConfirmar}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const AvisosProvider = ({ children }) => {
    const [avisos, setAvisos] = useState([]);
    const [confirmacao, setConfirmacao] = useState(null);
    const proximoId = useRef(0);
    const resolverConfirmacao = useRef(null);

    const fechar = useCallback((id) => {
        setAvisos(atuais => atuais.filter(aviso => aviso.id !== id));
    }, []);

    const mostrar = useCallback((mensagem, tipo) => {
        proximoId.current += 1;
        const id = proximoId.current;
        setAvisos(atuais => (
            atuais.some(aviso => aviso.mensagem === mensagem && aviso.tipo === tipo)
                ? atuais
                : [...atuais, { id, mensagem, tipo }]
        ));
        setTimeout(() => fechar(id), DURACAO[tipo]);
    }, [fechar]);

    const responder = useCallback((resposta) => {
        if (resolverConfirmacao.current) resolverConfirmacao.current(resposta);
        resolverConfirmacao.current = null;
        setConfirmacao(null);
    }, []);

    const confirmar = useCallback(({ mensagem, textoConfirmar = 'Confirmar', perigo = false }) => {
        if (resolverConfirmacao.current) resolverConfirmacao.current(false);
        return new Promise(resolve => {
            resolverConfirmacao.current = resolve;
            setConfirmacao({ mensagem, textoConfirmar, perigo });
        });
    }, []);

    const valor = useMemo(() => ({
        avisarSucesso: (mensagem) => mostrar(mensagem, 'sucesso'),
        avisarErro: (mensagem) => mostrar(mensagem, 'erro'),
        confirmar,
    }), [mostrar, confirmar]);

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
            {confirmacao && (
                <Confirmacao
                    mensagem={confirmacao.mensagem}
                    textoConfirmar={confirmacao.textoConfirmar}
                    perigo={confirmacao.perigo}
                    onResponder={responder}
                />
            )}
        </AvisosContext.Provider>
    );
};

export const useAvisos = () => useContext(AvisosContext);
