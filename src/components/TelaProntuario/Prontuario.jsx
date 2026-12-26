import './Prontuario.css';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faCalendar, faPlus, faRectangleList} from '@fortawesome/free-solid-svg-icons';
import { NavLink } from 'react-router-dom';
import ProntuarioList from './ProntuarioList'; 
import ModelosDeclaracoes from './ModelosDeclaracoes';
import Pagina, { Abas } from '../Pagina/Pagina';

const ABAS = [
    { id: 'prontuarios', rotulo: 'Prontuários', icone: faCalendar },
    { id: 'modelosDeclaracoes', rotulo: 'Modelos e Declarações', icone: faRectangleList },
];

const Prontuario = () => {
    const [busca, setBusca] = useState("");
    const [abaAtiva, setAbaAtiva] = useState('prontuarios'); 

    return(
        <Pagina
            className="prontuario-container"
            titulo="Prontuários"
            subtitulo="Gerencie prontuários de pacientes e gere declarações profissionais"
            acoes={
                <NavLink to='/novoProntuario' className="botao-pagina">
                    <FontAwesomeIcon icon={faPlus} /> Novo prontuário
                </NavLink>
            }
        >
            <Abas abas={ABAS} ativa={abaAtiva} onMudar={setAbaAtiva} />

            {abaAtiva === 'prontuarios' && (
                <>
                    <div className="search-wrapper">
                        <FontAwesomeIcon icon={faSearch} className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Buscar por nome do paciente"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                    <ProntuarioList busca={busca} />
                </>
            )}
            {abaAtiva === 'modelosDeclaracoes' && <ModelosDeclaracoes />}
        </Pagina>
    );
};

export default Prontuario;
