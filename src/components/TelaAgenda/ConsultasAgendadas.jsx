import './ConsultasAgendadas.css';
import RemarcarAgendamento from './RemarcarAgendamento';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faMap } from '@fortawesome/free-regular-svg-icons';
import { faVideo } from '@fortawesome/free-solid-svg-icons';
import { faClock } from '@fortawesome/free-regular-svg-icons';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import { consultaEmAberto, podeConcluir } from '../../utils/atendimentos';
import { obterPsicologoLogado } from '../../services/sessao';
import { linkWhatsApp, mensagemLembrete, podeEnviarLembrete } from '../../utils/lembrete';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';
import MensagemLista from '../MensagemLista/MensagemLista';

const ConsultasAgendadas = () => {
    const { avisarSucesso, avisarErro, confirmar } = useAvisos();
    const [consultas, setConsultas] = useState([]);
    const [remarcandoConsultaId, setRemarcandoConsultaId] = useState(null);
    const [telefones, setTelefones] = useState({});
    const [carregando, setCarregando] = useState(true);
    const [falhou, setFalhou] = useState(false);

    useEffect(() => {
        const psicologoId = obterPsicologoLogado().lookupId;

        api.get(`/psicologos/atendimentos/${psicologoId}`)
            .then(response => {
                setConsultas(response.data);
            })
            .catch(error => {
                console.error("Erro ao buscar agendamentos:", error);
                setFalhou(true);
                avisarErro(ERRO_CARREGAR);
            })
            .finally(() => setCarregando(false));

        api.get(`/psicologos/pacientes/${psicologoId}`)
            .then(response => {
                setTelefones(Object.fromEntries(response.data.map(paciente => [paciente.lookupId, paciente.telefone])));
            })
            .catch(error => {
                console.error("Erro ao buscar pacientes:", error);
                avisarErro(ERRO_CARREGAR);
            });
    }, [avisarErro]);

    const handleEnviarLembrete = (consulta) => {
        const link = linkWhatsApp(telefones[consulta.pacienteId], mensagemLembrete(consulta, obterPsicologoLogado().nome));
        if (!link) {
            avisarErro("Este paciente não tem um telefone válido cadastrado.");
            return;
        }
        window.open(link, '_blank', 'noopener,noreferrer');
    };

    const handleCancelarConsulta = async (lookupId) => {
        const confirmou = await confirmar({
            mensagem: "Tem certeza que deseja cancelar esta consulta?",
            textoConfirmar: "Cancelar consulta",
            perigo: true,
        });
        if (!confirmou) return;

        const url = `/atendimentos/cancelar/${lookupId}`;

        api.patch(url)
            .then(() => {
                setConsultas(consultasAtuais =>
                    consultasAtuais.map(consulta =>
                        consulta.lookupId === lookupId
                            ? { ...consulta, status: "CANCELADO" }
                            : consulta
                    )
                );

                avisarSucesso("Consulta cancelada com sucesso!");
            })
            .catch(error => {
                console.error("Erro ao cancelar a consulta:", error);
                avisarErro("Não foi possível cancelar a consulta. Tente novamente.");
            });
    };

    const handleConcluirConsulta = async (consulta) => {
        const confirmou = await confirmar({
            mensagem: "Deseja marcar esta consulta como concluída?",
            textoConfirmar: "Concluir",
        });
        if (!confirmou) return;

        api.patch(`/atendimentos/atualizar/${consulta.lookupId}`, {
            data: consulta.data,
            localidade: consulta.localidade,
            status: "CONCLUIDO",
        })
            .then(response => {
                setConsultas(consultasAtuais =>
                    consultasAtuais.map(c =>
                        c.lookupId === consulta.lookupId ? response.data : c
                    )
                );
                setRemarcandoConsultaId(null);
                avisarSucesso("Consulta concluída com sucesso!");
            })
            .catch(error => {
                console.error("Erro ao concluir a consulta:", error);
                avisarErro("Não foi possível concluir a consulta.");
            });
    };

    const handleSalvarRemarcacao = (consultaId, novosDados) => {
        const url = `/atendimentos/remarcar/${consultaId}`;

        api.patch(url, novosDados)
            .then(response => {
                const consultaAtualizada = response.data;
                setConsultas(consultasAtuais =>
                    consultasAtuais.map(c =>
                        c.lookupId === consultaId ? consultaAtualizada : c
                    )
                );
                setRemarcandoConsultaId(null);
                avisarSucesso("Consulta remarcada com sucesso!");
            })
            .catch(error => {
                console.error("Erro ao remarcar a consulta:", error);
                avisarErro("Não foi possível remarcar a consulta.");
            });
    };

    const formatarDataHora = (dataString) => {
        if (!dataString) return { data: '-', horario: '-' };
        const dataObj = new Date(dataString);
        const dataFormatada = dataObj.toLocaleDateString('pt-BR');
        const horarioFormatado = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return { data: dataFormatada, horario: horarioFormatado };
    };

    return (
        <div className="consultas-container">
            {carregando && <MensagemLista>Carregando consultas...</MensagemLista>}
            {!carregando && falhou && <MensagemLista>Não foi possível carregar as consultas.</MensagemLista>}
            {!carregando && !falhou && consultas.length === 0 && (
                <MensagemLista>Nenhuma consulta agendada. Use a aba "Novo Agendamento" para marcar a primeira.</MensagemLista>
            )}

            <div className="consultas-lista">
                {consultas.map((consulta) => {
                    const { data, horario } = formatarDataHora(consulta.data);
                    const tipo = consulta.localidade === 'Online' ? 'Online' : 'Presencial';

                    return (
                        <div className="dadosPacientes-card" key={consulta.lookupId}>
                            <div className="card-header-agendamento">
                                <div className="paciente-info">
                                    <h2>{consulta.pacienteNome || 'Paciente não encontrado'}</h2>
                                    <span className={`status-badge-status-${consulta.status.toLowerCase()}`}>{consulta.status}</span>
                                </div>
                            </div>

                            <div className="card-body-consultas">
                                <div className="detalhes-consulta">
                                    <p><FontAwesomeIcon icon={faCalendar} /> {data}</p>
                                    <p><FontAwesomeIcon icon={faClock} /> {horario}</p>
                                    <p>
                                        {tipo === 'Online' ? <FontAwesomeIcon icon={faVideo} /> : <FontAwesomeIcon icon={faMap} />}
                                        {tipo === 'Presencial' && consulta.localidade}
                                        <span className="consulta-type-badge">{tipo}</span>
                                    </p>
                                </div>
                            </div>

                            {consultaEmAberto(consulta) && (
                                <div className="card-footer">
                                    {podeEnviarLembrete(consulta) && (
                                        <button
                                            className="footer-button"
                                            onClick={() => handleEnviarLembrete(consulta)}
                                        >
                                            Enviar Lembrete
                                        </button>
                                    )}
                                    {podeConcluir(consulta) && (
                                        <button
                                            className="footer-button"
                                            onClick={() => handleConcluirConsulta(consulta)}
                                        >
                                            Concluir
                                        </button>
                                    )}
                                    <button
                                        className="footer-button"
                                        onClick={() => setRemarcandoConsultaId(consulta.lookupId)}
                                    >
                                        Remarcar
                                    </button>
                                    <button
                                        className="footer-button"
                                        onClick={() => handleCancelarConsulta(consulta.lookupId)}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            )}

                            {remarcandoConsultaId === consulta.lookupId && (
                                <RemarcarAgendamento
                                    consulta={consulta}
                                    onSalvar={handleSalvarRemarcacao}
                                    onCancelar={() => setRemarcandoConsultaId(null)}
                                />
                            )}

                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ConsultasAgendadas;