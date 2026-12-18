import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faFileLines } from '@fortawesome/free-solid-svg-icons';
import './ProntuarioList.css';

const ProntuarioList = ({ busca }) => {
    const [pacientes, setPacientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pacienteAbertoId, setPacienteAbertoId] = useState(null);
    const [prontuarioAbertoId, setProntuarioAbertoId] = useState(null);

    useEffect(() => {
        const psicologoSalvo = localStorage.getItem('psicologo');
        if (!psicologoSalvo) {
            setError("Sessão expirada. Faça o login novamente.");
            setLoading(false);
            return;
        }

        const psicologo = JSON.parse(psicologoSalvo);
    
        const url = `/psicologos/pacientes/${psicologo.lookupId}`;

        api.get(url)
            .then(response => {
                const pacientesComProntuariosOrdenados = response.data.map(paciente => ({
                    ...paciente,
                    prontuarios: [...(paciente.prontuarios || [])].sort((a, b) => new Date(b.dataRegistro) - new Date(a.dataRegistro))
                }));
                setPacientes(pacientesComProntuariosOrdenados);
            })
            .catch(err => {
                console.error('Erro ao buscar pacientes e prontuários:', err);
                setError('Não foi possível carregar os dados.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const toggleProntuarios = (pacienteId) => {
        setPacienteAbertoId(pacienteAbertoId === pacienteId ? null : pacienteId);
    };

    const toggleDetalhesProntuario = (prontuarioId) => {
        setProntuarioAbertoId(prontuarioAbertoId === prontuarioId ? null : prontuarioId);
    };

    const resumirDescricao = (descricao = '') =>
        descricao.length > 100 ? `${descricao.substring(0, 100)}...` : descricao;

    const pacientesFiltrados = pacientes.filter(p => 
        p.nome.toLowerCase().includes(busca.toLowerCase())
    );
    
    if (loading) return <p className="mensagem-feedback">Carregando prontuários...</p>;
    if (error) return <p className="mensagem-feedback erro">{error}</p>;

    return (
        <div className="lista-pacientes-container">
            {pacientesFiltrados.length > 0 ? (
                pacientesFiltrados.map((paciente) => (
                    <div key={paciente.lookupId} className="paciente-card">
                        <div className="paciente-card-header" onClick={() => toggleProntuarios(paciente.lookupId)}>
                            <div className="paciente-info">
                                <h3>{paciente.nome}</h3>
                                <span>{paciente.prontuarios.length} registro(s)</span>
                            </div>
                            <FontAwesomeIcon 
                                icon={faChevronDown} 
                                className={`toggle-icon ${pacienteAbertoId === paciente.lookupId ? 'aberto' : ''}`} 
                            />
                        </div>

                        {pacienteAbertoId === paciente.lookupId && (
                            <div className="prontuarios-lista">
                                {paciente.prontuarios.length > 0 ? (
                                    paciente.prontuarios.map(prontuario => (
                                        <div key={prontuario.lookupId} className="prontuario-item">
                                            <div className="prontuario-item-info">
                                                <FontAwesomeIcon icon={faFileLines} />
                                                <div>
                                                    <strong>Data: {new Date(prontuario.dataRegistro).toLocaleDateString('pt-BR')}</strong>
                                                    {prontuarioAbertoId === prontuario.lookupId ? (
                                                        <p className="descricao-completa">{prontuario.descricao}</p>
                                                    ) : (
                                                        <p>{resumirDescricao(prontuario.descricao)}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <button 
                                                className="btn-ver-detalhes" 
                                                onClick={() => toggleDetalhesProntuario(prontuario.lookupId)}
                                            >
                                                {prontuarioAbertoId === prontuario.lookupId ? 'Ocultar Detalhes' : 'Ver Detalhes'}
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p className="sem-prontuarios">Nenhum prontuário registrado para este paciente.</p>
                                )}
                            </div>
                        )}
                    </div>
                ))
            ) : (
                <p className="mensagem-feedback">Nenhum paciente encontrado.</p>
            )}
        </div>
    );
};

export default ProntuarioList;