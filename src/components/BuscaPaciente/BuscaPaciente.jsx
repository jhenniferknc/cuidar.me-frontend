import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { filtrarPacientes } from '../../utils/paciente';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';
import './BuscaPaciente.css';

const BuscaPaciente = ({ id, rotulo, placeholder = 'Digite o nome ou o CPF do paciente', selecionadoId = null, onSelecionar, bloqueado = false }) => {
    const { avisarErro } = useAvisos();
    const [pacientes, setPacientes] = useState([]);
    const [texto, setTexto] = useState('');
    const [aberto, setAberto] = useState(false);
    const [ativo, setAtivo] = useState(-1);
    const lista = useRef(null);

    useEffect(() => {
        api.get(`/psicologos/pacientes/${obterPsicologoLogado().lookupId}`)
            .then(response => setPacientes(response.data))
            .catch(error => {
                console.error('Erro ao buscar pacientes:', error);
                avisarErro(ERRO_CARREGAR);
            });
    }, [avisarErro]);

    const selecionado = pacientes.find(paciente => paciente.lookupId === selecionadoId);
    const valor = selecionado ? selecionado.nome : texto;
    const resultados = selecionado ? [] : filtrarPacientes(pacientes, texto);
    const buscando = aberto && !bloqueado && texto.trim() !== '' && !selecionado;
    const listaVisivel = buscando && resultados.length > 0;
    const idLista = `${id}-lista`;
    const idOpcao = (indice) => `${id}-opcao-${indice}`;

    useEffect(() => {
        if (ativo < 0 || !lista.current) return;
        lista.current.querySelector(`[data-indice="${ativo}"]`)?.scrollIntoView?.({ block: 'nearest' });
    }, [ativo]);

    const escolher = (paciente) => {
        setTexto(paciente.nome);
        setAberto(false);
        setAtivo(-1);
        onSelecionar(paciente);
    };

    const digitar = (evento) => {
        setTexto(evento.target.value);
        setAberto(true);
        setAtivo(-1);
        if (selecionadoId) onSelecionar(null);
    };

    const teclar = (evento) => {
        if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
            evento.preventDefault();
            if (!resultados.length) return;
            setAberto(true);
            const total = resultados.length;
            const descer = evento.key === 'ArrowDown';
            setAtivo(atual => {
                if (atual < 0) return descer ? 0 : total - 1;
                return (atual + (descer ? 1 : -1) + total) % total;
            });
        } else if (evento.key === 'Enter' && listaVisivel) {
            evento.preventDefault();
            const paciente = resultados[ativo] || (resultados.length === 1 ? resultados[0] : null);
            if (paciente) escolher(paciente);
        } else if (evento.key === 'Escape' && listaVisivel) {
            evento.preventDefault();
            setAberto(false);
            setAtivo(-1);
        }
    };

    return (
        <div className="busca-paciente">
            <label htmlFor={id}>{rotulo}</label>
            <div className="busca-paciente-campo">
                <FontAwesomeIcon icon={faSearch} className="busca-paciente-icone" aria-hidden="true" />
                <input
                    id={id}
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={listaVisivel}
                    aria-controls={idLista}
                    aria-activedescendant={listaVisivel && ativo >= 0 ? idOpcao(ativo) : undefined}
                    placeholder={placeholder}
                    value={valor}
                    readOnly={bloqueado}
                    autoComplete="off"
                    onChange={digitar}
                    onKeyDown={teclar}
                    onFocus={() => setAberto(true)}
                    onBlur={() => { setAberto(false); setAtivo(-1); }}
                />
            </div>
            <ul id={idLista} ref={lista} role="listbox" aria-label="Pacientes encontrados" className="busca-paciente-lista" hidden={!listaVisivel}>
                {resultados.map((paciente, indice) => (
                    <li
                        key={paciente.lookupId}
                        id={idOpcao(indice)}
                        data-indice={indice}
                        role="option"
                        aria-selected={indice === ativo}
                        className={indice === ativo ? 'ativo' : ''}
                        onMouseDown={(evento) => evento.preventDefault()}
                        onMouseEnter={() => setAtivo(indice)}
                        onClick={() => escolher(paciente)}
                    >
                        <span className="busca-paciente-nome">{paciente.nome}</span>
                        {paciente.cpf && <span className="busca-paciente-cpf">CPF {paciente.cpf}</span>}
                    </li>
                ))}
            </ul>
            {buscando && resultados.length === 0 && (
                <p className="busca-paciente-vazio" role="status">Nenhum paciente encontrado</p>
            )}
        </div>
    );
};

export default BuscaPaciente;
