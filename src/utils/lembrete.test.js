import { linkWhatsApp, mensagemConfirmacao, mensagemLembrete, podeEnviarLembrete, telefoneParaWhatsApp } from './lembrete';

const agora = new Date('2026-12-21T12:00:00');

describe('telefoneParaWhatsApp', () => {
    test('acrescenta o código do Brasil a telefones com DDD', () => {
        expect(telefoneParaWhatsApp('(83) 99999-0000')).toBe('5583999990000');
        expect(telefoneParaWhatsApp('83 3333-4444')).toBe('558333334444');
    });

    test('mantém números que já têm o código do país', () => {
        expect(telefoneParaWhatsApp('+55 (83) 99999-0000')).toBe('5583999990000');
    });

    test('recusa telefones vazios ou incompletos', () => {
        expect(telefoneParaWhatsApp('')).toBeNull();
        expect(telefoneParaWhatsApp(undefined)).toBeNull();
        expect(telefoneParaWhatsApp('99999-0000')).toBeNull();
    });
});

describe('podeEnviarLembrete', () => {
    test('permite lembrete apenas para consultas futuras em aberto', () => {
        expect(podeEnviarLembrete({ data: '2026-12-22T10:00:00', status: 'AGENDADO' }, agora)).toBe(true);
        expect(podeEnviarLembrete({ data: '2026-12-22T10:00:00', status: 'REMARCADO' }, agora)).toBe(true);
        expect(podeEnviarLembrete({ data: '2026-12-20T10:00:00', status: 'AGENDADO' }, agora)).toBe(false);
        expect(podeEnviarLembrete({ data: '2026-12-22T10:00:00', status: 'CANCELADO' }, agora)).toBe(false);
    });
});

describe('mensagens', () => {
    const online = { pacienteNome: 'Maria Souza', data: '2026-12-22T14:00:00', localidade: 'Online' };
    const presencial = { pacienteNome: 'João Lima', data: '2026-12-23T09:00:00', localidade: 'Sala 2' };

    test('lembrete traz primeiro nome, data, horário, modalidade e psicólogo', () => {
        expect(mensagemLembrete(online, 'Ana Costa')).toBe(
            'Olá, Maria! Passando para lembrar da sua consulta no dia 22/12/2026 às 14:00 (online). '
            + 'Se precisar remarcar, é só responder esta mensagem. Ana Costa'
        );
    });

    test('confirmação descreve consulta presencial com o local', () => {
        expect(mensagemConfirmacao(presencial, 'Ana Costa')).toContain('agendada no dia 23/12/2026 às 09:00 (presencial, em Sala 2)');
    });
});

describe('linkWhatsApp', () => {
    test('monta o link com o número e a mensagem codificada', () => {
        expect(linkWhatsApp('(83) 99999-0000', 'Olá, tudo bem?')).toBe('https://wa.me/5583999990000?text=Ol%C3%A1%2C%20tudo%20bem%3F');
    });

    test('retorna nulo quando o telefone é inválido', () => {
        expect(linkWhatsApp('123', 'Olá')).toBeNull();
    });
});
