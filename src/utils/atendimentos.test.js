import {
    agruparPorPaciente,
    consultaEmAberto,
    consultasDoDia,
    pacienteEstaAtivo,
    podeConcluir,
    proximasConsultas,
    ultimaSessao,
} from './atendimentos';

const agora = new Date('2026-12-18T12:00:00');

const consulta = (data, status = 'AGENDADO', pacienteId = 'p1') => ({
    lookupId: `${pacienteId}-${data}`,
    data,
    status,
    pacienteId,
});

describe('consultaEmAberto', () => {
    test('considera em aberto apenas consultas agendadas ou remarcadas', () => {
        expect(consultaEmAberto(consulta('2026-12-20T10:00:00', 'AGENDADO'))).toBe(true);
        expect(consultaEmAberto(consulta('2026-12-20T10:00:00', 'REMARCADO'))).toBe(true);
        expect(consultaEmAberto(consulta('2026-12-20T10:00:00', 'CONCLUIDO'))).toBe(false);
        expect(consultaEmAberto(consulta('2026-12-20T10:00:00', 'CANCELADO'))).toBe(false);
    });
});

describe('podeConcluir', () => {
    test('permite concluir apenas consultas em aberto cujo horário já chegou', () => {
        expect(podeConcluir(consulta('2026-12-18T12:00:00', 'AGENDADO'), agora)).toBe(true);
        expect(podeConcluir(consulta('2026-12-17T09:00:00', 'REMARCADO'), agora)).toBe(true);
        expect(podeConcluir(consulta('2026-12-18T13:00:00', 'AGENDADO'), agora)).toBe(false);
        expect(podeConcluir(consulta('2026-12-17T09:00:00', 'CANCELADO'), agora)).toBe(false);
        expect(podeConcluir(consulta('2026-12-17T09:00:00', 'CONCLUIDO'), agora)).toBe(false);
    });
});

describe('proximasConsultas', () => {
    test('retorna apenas consultas futuras em aberto, da mais próxima para a mais distante', () => {
        const atendimentos = [
            consulta('2026-12-30T10:00:00'),
            consulta('2026-12-10T10:00:00'),
            consulta('2026-12-20T10:00:00', 'REMARCADO'),
            consulta('2026-12-21T10:00:00', 'CANCELADO'),
            consulta('2026-12-22T10:00:00', 'CONCLUIDO'),
        ];

        expect(proximasConsultas(atendimentos, agora).map(a => a.data)).toEqual([
            '2026-12-20T10:00:00',
            '2026-12-30T10:00:00',
        ]);
    });
});

describe('ultimaSessao', () => {
    test('retorna a sessão passada mais recente que não foi cancelada', () => {
        const atendimentos = [
            consulta('2026-12-01T10:00:00', 'CONCLUIDO'),
            consulta('2026-12-15T10:00:00', 'CANCELADO'),
            consulta('2026-12-10T10:00:00', 'AGENDADO'),
            consulta('2026-12-25T10:00:00'),
        ];

        expect(ultimaSessao(atendimentos, agora).data).toBe('2026-12-10T10:00:00');
    });

    test('retorna undefined quando não há sessões passadas', () => {
        expect(ultimaSessao([consulta('2026-12-25T10:00:00')], agora)).toBeUndefined();
    });
});

describe('pacienteEstaAtivo', () => {
    test('é ativo quando tem consulta futura', () => {
        expect(pacienteEstaAtivo([consulta('2027-03-01T10:00:00')], agora)).toBe(true);
    });

    test('é ativo quando teve sessão nos últimos 90 dias', () => {
        expect(pacienteEstaAtivo([consulta('2026-10-01T10:00:00', 'CONCLUIDO')], agora)).toBe(true);
    });

    test('é inativo quando a última sessão passou de 90 dias', () => {
        expect(pacienteEstaAtivo([consulta('2026-08-01T10:00:00', 'CONCLUIDO')], agora)).toBe(false);
    });

    test('é inativo quando só tem consultas canceladas ou nenhuma consulta', () => {
        expect(pacienteEstaAtivo([consulta('2026-12-25T10:00:00', 'CANCELADO')], agora)).toBe(false);
        expect(pacienteEstaAtivo([], agora)).toBe(false);
    });
});

describe('consultasDoDia', () => {
    test('conta as consultas do dia que não foram canceladas', () => {
        const atendimentos = [
            consulta('2026-12-18T08:00:00'),
            consulta('2026-12-18T15:00:00', 'CANCELADO'),
            consulta('2026-12-18T21:30:00', 'REMARCADO'),
            consulta('2026-12-19T08:00:00'),
        ];

        expect(consultasDoDia(atendimentos, agora)).toHaveLength(2);
    });
});

describe('agruparPorPaciente', () => {
    test('agrupa as consultas pelo id do paciente', () => {
        const atendimentos = [
            consulta('2026-12-01T10:00:00', 'AGENDADO', 'p1'),
            consulta('2026-12-02T10:00:00', 'AGENDADO', 'p2'),
            consulta('2026-12-03T10:00:00', 'AGENDADO', 'p1'),
        ];

        const grupos = agruparPorPaciente(atendimentos);

        expect(grupos.p1).toHaveLength(2);
        expect(grupos.p2).toHaveLength(1);
    });
});
