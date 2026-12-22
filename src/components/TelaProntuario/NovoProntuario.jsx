import './NovoProntuario.css';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { useNavigate, useParams } from 'react-router-dom';
import { useAvisos } from '../Avisos/Avisos';

const NovoProntuario = () => {
    const { avisarSucesso, avisarErro } = useAvisos();
    const navigate = useNavigate();
    const { lookupId } = useParams();
    const emEdicao = Boolean(lookupId);

    const [dataRegistro, setDataRegistro] = useState('');
    const [horario, setHorario] = useState('');
    const [anotacoes, setAnotacoes] = useState('');
    const [busca, setBusca] = useState("");
    const [pacientes, setPacientes] = useState([]);
    const [pacienteSelecionadoId, setPacienteSelecionadoId] = useState(null);
    const [mostrarSugestoes, setMostrarSugestoes] = useState(false);

    useEffect(() => {
        const psicologo = obterPsicologoLogado();
        const url = `/psicologos/pacientes/${psicologo.lookupId}`;

        api.get(url)
            .then(response => {
                setPacientes(response.data);
            })
            .catch(error => {
                console.error('Erro ao buscar pacientes:', error);
                avisarErro('Não foi possível carregar a lista de pacientes.');
            });
    }, [avisarErro]);

    useEffect(() => {
        if (!lookupId) return;

        api.get(`/prontuarios/buscar/${lookupId}`)
            .then(response => {
                const [data = '', hora = ''] = (response.data.dataRegistro || '').split('T');
                setDataRegistro(data);
                setHorario(hora.slice(0, 5));
                setAnotacoes(response.data.descricao || '');
                setPacienteSelecionadoId(response.data.pacienteIdDTO?.lookupId || null);
            })
            .catch(error => {
                console.error('Erro ao buscar prontuário:', error);
                avisarErro('Não foi possível carregar o prontuário.');
                navigate('/prontuarios');
            });
    }, [lookupId, navigate, avisarErro]);

    const pacienteDoProntuario = pacientes.find(paciente => paciente.lookupId === pacienteSelecionadoId);

    const selecionarPaciente = (paciente) => {
        setBusca(paciente.nome);
        setPacienteSelecionadoId(paciente.lookupId);
        setMostrarSugestoes(false);
    };
    
    const pacientesFiltrados = busca.length > 0
        ? pacientes.filter(paciente =>
            paciente.nome.toLowerCase().includes(busca.toLowerCase())
          )
        : [];

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!pacienteSelecionadoId) {
            avisarErro("Por favor, selecione um paciente da lista.");
            return;
        }
        if (!dataRegistro || !horario || !anotacoes) {
            avisarErro("Por favor, preencha todos os campos: data, horário e anotações.");
            return;
        }

        const dataHoraFormatada = `${dataRegistro}T${horario}:00`;

        const novoProntuario = {
            paciente: { lookupId: pacienteSelecionadoId },
            dataRegistro: dataHoraFormatada,
            descricao: anotacoes
        };

        try {
            if (emEdicao) {
                await api.patch(`/prontuarios/atualizar/${lookupId}`, novoProntuario);
                avisarSucesso('Prontuário atualizado com sucesso!');
            } else {
                await api.post(`/pacientes/cadastrar-prontuarios/${pacienteSelecionadoId}`, novoProntuario);
                avisarSucesso('Prontuário criado com sucesso!');
            }
            navigate('/prontuarios');
        } catch (error) {
            console.error("Erro ao salvar prontuário:", error.response?.data || error.message);
            avisarErro("Falha ao salvar o prontuário. Verifique os dados e tente novamente.");
        }
    };

    return (
        <div className="novoProntuario-container">
            <div className="novoProntuario-card">
                <div className="novoProntuario-header">
                    <h1>{emEdicao ? 'Editar Prontuário' : 'Novo Prontuário'}</h1>
                    <p>{emEdicao ? 'Altere os dados do registro do paciente.' : 'Preencha os dados para criar um novo registro para o paciente.'}</p>
                </div>

                <form className="novoProntuario-form" onSubmit={handleSubmit}>
                    
                    <div className="form-field input-busca-container">
                        <label htmlFor="busca-paciente">{emEdicao ? 'Paciente' : 'Buscar Paciente'}</label>
                        <input
                            type="text"
                            id="busca-paciente"
                            placeholder="Digite o nome do paciente"
                            value={emEdicao ? (pacienteDoProntuario?.nome || '') : busca}
                            readOnly={emEdicao}
                            onChange={(e) => {
                                setBusca(e.target.value);
                                setMostrarSugestoes(true);
                                setPacienteSelecionadoId(null);
                            }}
                            autoComplete="off"
                        />
                        {mostrarSugestoes && busca.length > 0 && (
                            <ul className="resultado-busca">
                                {pacientesFiltrados.length > 0 ? (
                                    pacientesFiltrados.map(paciente => ( 
                                        <li key={paciente.lookupId} onClick={() => selecionarPaciente(paciente)}>
                                            {paciente.nome}
                                        </li>
                                    ))
                                ) : (
                                    <li className="sem-resultados">Nenhum paciente encontrado</li>
                                )}
                            </ul>
                        )}
                    </div>

                    <div className="input-group">
                        <div className="form-field">
                            <label htmlFor="data">Data do Registro</label>
                            <input
                                type="date"
                                id="data"
                                value={dataRegistro}
                                onChange={(e) => setDataRegistro(e.target.value)}
                            />
                        </div>
                        <div className="form-field">
                            <label htmlFor="horario">Horário</label>
                            <input
                                type="time"
                                id="horario"
                                value={horario}
                                onChange={(e) => setHorario(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="anotacoes">Anotações do Dia</label>
                        <textarea
                            id="anotacoes"
                            rows="8"
                            placeholder="Descreva a sessão, observações e progresso do paciente..."
                            value={anotacoes}
                            onChange={(e) => setAnotacoes(e.target.value)}
                        ></textarea>
                    </div>
                    
                    <button type="submit" className="submit-button">
                        {emEdicao ? 'Salvar Alterações' : 'Criar Prontuário'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NovoProntuario;