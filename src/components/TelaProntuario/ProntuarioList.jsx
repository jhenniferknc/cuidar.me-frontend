import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { obterPsicologoLogado } from '../../services/sessao';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faFileLines } from '@fortawesome/free-solid-svg-icons';
import './ProntuarioList.css';
import { useAvisos } from '../Avisos/Avisos';

const ProntuarioList = ({ busca }) => {
    const { avisarSucesso, avisarErro, confirmar } = useAvisos();
    const navigate = useNavigate();
    const [pacientes, setPacientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pacienteAbertoId, setPacienteAbertoId] = useState(null);
    const [prontuarioAbertoId, setProntuarioAbertoId] = useState(null);

    useEffect(() => {
        const url = `/psicologos/pacientes/${obterPsicologoLogado().lookupId}`;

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

    const excluirProntuario = async (prontuarioId) => {
        const confirmou = await confirmar({
            mensagem: 'Tem certeza que deseja excluir este prontuário?',
            textoConfirmar: 'Excluir',
            perigo: true,
        });
        if (!confirmou) return;

        api.delete(`/prontuarios/remover/${prontuarioId}`)
            .then(() => {
                setPacientes(pacientesAtuais => pacientesAtuais.map(paciente => ({
                    ...paciente,
                    prontuarios: paciente.prontuarios.filter(prontuario => prontuario.lookupId !== prontuarioId)
                })));
                avisarSucesso('Prontuário excluído com sucesso!');
            })
            .catch(error => {
                console.error('Erro ao excluir prontuário:', error);
                avisarErro('Não foi possível excluir o prontuário.');
            });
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
                    <div key={paciente.lookupId} className={`paciente-card ${pacienteAbertoId === paciente.lookupId ? 'aberto' : ''}`.trim()}>
                        <h3 className="paciente-card-titulo">
                            <button
                                type="button"
                                className="paciente-card-header"
                                aria-expanded={pacienteAbertoId === paciente.lookupId}
                                aria-controls={`prontuarios-${paciente.lookupId}`}
                                onClick={() => toggleProntuarios(paciente.lookupId)}
                            >
                                <span className="paciente-info">
                                    <span className="paciente-nome">{paciente.nome}</span>
                                    <span className="paciente-registros">{paciente.prontuarios.length} registro(s)</span>
                                </span>
                                <FontAwesomeIcon
                                    icon={faChevronDown}
                                    aria-hidden="true"
                                    className={`toggle-icon ${pacienteAbertoId === paciente.lookupId ? 'aberto' : ''}`}
                                />
                            </button>
                        </h3>

                        {pacienteAbertoId === paciente.lookupId && (
                            <div className="prontuarios-lista" id={`prontuarios-${paciente.lookupId}`}>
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
                                            <div className="prontuario-item-acoes">
                                                <button
                                                    type="button"
                                                    className="btn-ver-detalhes"
                                                    aria-expanded={prontuarioAbertoId === prontuario.lookupId}
                                                    onClick={() => toggleDetalhesProntuario(prontuario.lookupId)}
                                                >
                                                    {prontuarioAbertoId === prontuario.lookupId ? 'Ocultar Detalhes' : 'Ver Detalhes'}
                                                </button>
                                                <button
                                                    className="btn-ver-detalhes"
                                                    onClick={() => navigate(`/editarProntuario/${prontuario.lookupId}`)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    className="btn-ver-detalhes btn-excluir-prontuario"
                                                    onClick={() => excluirProntuario(prontuario.lookupId)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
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