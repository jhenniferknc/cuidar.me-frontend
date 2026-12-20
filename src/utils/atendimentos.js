const STATUS_EM_ABERTO = ['AGENDADO', 'REMARCADO'];
const DIAS_PARA_PACIENTE_ATIVO = 90;
const UM_DIA_EM_MS = 24 * 60 * 60 * 1000;

export const consultaEmAberto = (atendimento) => STATUS_EM_ABERTO.includes(atendimento.status);

export const podeConcluir = (atendimento, agora = new Date()) =>
    consultaEmAberto(atendimento) && new Date(atendimento.data) <= agora;

export const proximasConsultas = (atendimentos, agora = new Date()) =>
    atendimentos
        .filter(atendimento => consultaEmAberto(atendimento) && new Date(atendimento.data) >= agora)
        .sort((a, b) => new Date(a.data) - new Date(b.data));

export const ultimaSessao = (atendimentos, agora = new Date()) =>
    atendimentos
        .filter(atendimento => atendimento.status !== 'CANCELADO' && new Date(atendimento.data) < agora)
        .sort((a, b) => new Date(b.data) - new Date(a.data))[0];

export const pacienteEstaAtivo = (atendimentosDoPaciente, agora = new Date()) => {
    if (proximasConsultas(atendimentosDoPaciente, agora).length > 0) return true;

    const ultima = ultimaSessao(atendimentosDoPaciente, agora);
    if (!ultima) return false;

    return agora - new Date(ultima.data) <= DIAS_PARA_PACIENTE_ATIVO * UM_DIA_EM_MS;
};

export const consultasDoDia = (atendimentos, dia = new Date()) =>
    atendimentos.filter(atendimento =>
        atendimento.status !== 'CANCELADO' && new Date(atendimento.data).toDateString() === dia.toDateString()
    );

export const agruparPorPaciente = (atendimentos) =>
    atendimentos.reduce((grupos, atendimento) => {
        const lista = grupos[atendimento.pacienteId] || [];
        return { ...grupos, [atendimento.pacienteId]: [...lista, atendimento] };
    }, {});
