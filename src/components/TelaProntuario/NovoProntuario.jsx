import './NovoProntuario.css';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNavigate, useParams } from 'react-router-dom';
import { useAvisos } from '../Avisos/Avisos';
import BuscaPaciente from '../BuscaPaciente/BuscaPaciente';
import Pagina from '../Pagina/Pagina';

const NovoProntuario = () => {
    const { avisarSucesso, avisarErro } = useAvisos();
    const navigate = useNavigate();
    const { lookupId } = useParams();
    const emEdicao = Boolean(lookupId);

    const [dataRegistro, setDataRegistro] = useState('');
    const [horario, setHorario] = useState('');
    const [anotacoes, setAnotacoes] = useState('');
    const [pacienteSelecionadoId, setPacienteSelecionadoId] = useState(null);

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
        <Pagina
            className="novoProntuario-container"
            titulo={emEdicao ? 'Editar Prontuário' : 'Novo Prontuário'}
            subtitulo={emEdicao ? 'Altere os dados do registro do paciente.' : 'Preencha os dados para criar um novo registro para o paciente.'}
        >
            <div className="novoProntuario-card">
                <form className="novoProntuario-form" onSubmit={handleSubmit}>
                    <div className="novoProntuario-dados">
                        <BuscaPaciente
                            id="busca-paciente"
                            rotulo={emEdicao ? 'Paciente' : 'Buscar paciente'}
                            selecionadoId={pacienteSelecionadoId}
                            onSelecionar={(paciente) => setPacienteSelecionadoId(paciente?.lookupId ?? null)}
                            bloqueado={emEdicao}
                        />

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
                    </div>

                    <div className="form-field novoProntuario-anotacoes">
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
        </Pagina>
    );
};

export default NovoProntuario;