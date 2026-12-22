import { consultaEmAberto } from './atendimentos';
import { formatarData, formatarHorario } from './formatacao';

export const telefoneParaWhatsApp = (telefone) => {
    const digitos = String(telefone || '').replace(/\D/g, '');
    if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) return digitos;
    return null;
};

export const podeEnviarLembrete = (atendimento, agora = new Date()) =>
    consultaEmAberto(atendimento) && new Date(atendimento.data) > agora;

const descreverConsulta = (atendimento) => {
    const modalidade = atendimento.localidade === 'Online'
        ? 'online'
        : `presencial, em ${atendimento.localidade}`;
    return `no dia ${formatarData(atendimento.data)} às ${formatarHorario(atendimento.data)} (${modalidade})`;
};

const primeiroNome = (nome) => String(nome || '').trim().split(' ')[0];

export const mensagemLembrete = (atendimento, nomePsicologo) =>
    `Olá, ${primeiroNome(atendimento.pacienteNome)}! Passando para lembrar da sua consulta ${descreverConsulta(atendimento)}. `
    + `Se precisar remarcar, é só responder esta mensagem. ${nomePsicologo}`;

export const mensagemConfirmacao = (atendimento, nomePsicologo) =>
    `Olá, ${primeiroNome(atendimento.pacienteNome)}! Sua consulta foi agendada ${descreverConsulta(atendimento)}. `
    + `Se precisar remarcar, é só responder esta mensagem. ${nomePsicologo}`;

export const linkWhatsApp = (telefone, mensagem) => {
    const numero = telefoneParaWhatsApp(telefone);
    if (!numero) return null;
    return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
};
