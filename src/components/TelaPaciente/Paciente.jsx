import './Paciente.css';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserFriends, faCalendarDay, faClock, faSearch, faFilter, faPlus } from '@fortawesome/free-solid-svg-icons';
import CardPaciente from './CardPaciente';
import { NavLink } from 'react-router-dom';
import { agruparPorPaciente, consultasDoDia, pacienteEstaAtivo } from '../../utils/atendimentos';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';
import MensagemLista from '../MensagemLista/MensagemLista';

const Paciente = () => {
    const { avisarErro } = useAvisos();
    const [pacientes, setPacientes] = useState([]);
    const [busca, setBusca] = useState("");
    const [atendimentos, setAtendimentos] = useState([]);
    const [statusFiltro, setStatusFiltro] = useState("todos");
    const [carregando, setCarregando] = useState(true);
    const [falhou, setFalhou] = useState(false);

    useEffect(() => {
        const psicologoLookupId = obterPsicologoLogado().lookupId;

        api.get(`/psicologos/pacientes/${psicologoLookupId}`)
            .then(response => {
                setPacientes(response.data);
            })
            .catch(error => {
                console.error('Erro ao buscar pacientes do psicólogo:', error);
                setFalhou(true);
                avisarErro(ERRO_CARREGAR);
            })
            .finally(() => setCarregando(false));

        api.get(`/psicologos/atendimentos/${psicologoLookupId}`)
            .then(response => {
                setAtendimentos(response.data);
            })
            .catch(error => {
                console.error('Erro ao buscar consultas do psicólogo:', error);
                avisarErro(ERRO_CARREGAR);
            });
    }, [avisarErro]);

    const atendimentosPorPaciente = agruparPorPaciente(atendimentos);
    const atendimentosDoPaciente = (paciente) => atendimentosPorPaciente[paciente.lookupId] || [];
    const estaAtivo = (paciente) => pacienteEstaAtivo(atendimentosDoPaciente(paciente));

    const totalAtivos = pacientes.filter(estaAtivo).length;
    const totalConsultasHoje = consultasDoDia(atendimentos).length;

    const pacientesFiltrados = pacientes
        .filter(paciente => paciente.nome.toLowerCase().includes(busca.toLowerCase()))
        .filter(paciente => {
            if (statusFiltro === 'ativo') return estaAtivo(paciente);
            if (statusFiltro === 'inativo') return !estaAtivo(paciente);
            return true;
        });

    const mensagemLista = carregando ? 'Carregando pacientes...'
        : falhou ? 'Não foi possível carregar os pacientes.'
        : pacientes.length === 0 ? 'Nenhum paciente cadastrado ainda. Use o botão "Novo Paciente" para começar.'
        : pacientesFiltrados.length === 0 ? 'Nenhum paciente encontrado com essa busca ou filtro.'
        : null;
    const contagem = (valor) => (carregando ? '…' : valor);

    return (
        <div className="pagina-pacientes">
            <header className="header-pacientes-gradiente">
                <h1>Meus Pacientes</h1>
                <p>Gerencie e acompanhe seus pacientes.</p>
                <div className="add-paciente-container">
                    <NavLink to="/addPaciente" className="btn-novo-paciente">
                        <FontAwesomeIcon icon={faPlus} /> Novo Paciente
                    </NavLink>
                </div>
            </header>

            <main className="conteudo-principal">
                <section className="stats-container">
                    <div className="stat-card">
                        <div className="stat-info">
                            <p>Total de Pacientes</p>
                            <span>{contagem(pacientes.length)}</span>
                        </div>
                        <FontAwesomeIcon icon={faUserFriends} className="stat-icon" />
                    </div>

                    <div className="stat-card">
                        <div className="stat-info">
                            <p>Pacientes Ativos</p>
                            <span>{contagem(totalAtivos)}</span>
                        </div>
                        <FontAwesomeIcon icon={faCalendarDay} className="stat-icon" />
                    </div>

                    <div className="stat-card">
                        <div className="stat-info">
                            <p>Consultas Hoje</p>
                            <span>{contagem(totalConsultasHoje)}</span>
                        </div>
                        <FontAwesomeIcon icon={faClock} className="stat-icon" />
                    </div>
                </section>

                <section className="filtro-container">
                    <div className="input-busca">
                        <FontAwesomeIcon icon={faSearch} />
                        <input
                            type="text"
                            placeholder="Buscar pacientes"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>

                    <div className="input-filtro">
                        <FontAwesomeIcon icon={faFilter} />
                        <select value={statusFiltro} onChange={(e) => setStatusFiltro(e.target.value)}>
                            <option value="todos">Todos os status</option>
                            <option value="ativo">Ativo</option>
                            <option value="inativo">Inativo</option>
                        </select>
                    </div>
                </section>

                {mensagemLista && <MensagemLista>{mensagemLista}</MensagemLista>}

                <section className="lista-pacientes">
                    {pacientesFiltrados.map(paciente => (
                        <CardPaciente
                            key={paciente.lookupId}
                            paciente={paciente}
                            atendimentos={atendimentosDoPaciente(paciente)}
                        />
                    ))}
                </section>
            </main>
        </div>
    );
};

export default Paciente;