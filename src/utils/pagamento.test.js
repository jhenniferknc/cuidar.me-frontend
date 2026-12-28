import { lerValorEmReais, MENSAGEM_SEM_CENTAVOS, MENSAGEM_VALOR_INVALIDO, recebidoNoMes } from './pagamento';

test.each([
    ['150', 150],
    [' 150 ', 150],
    ['R$ 150', 150],
    ['150,00', 150],
    ['150.0', 150],
])('aceita "%s" como %i reais', (texto, valor) => {
    expect(lerValorEmReais(texto)).toEqual({ valor });
});

test.each(['150,50', '150.5', '0,99'])('recusa centavos em "%s"', (texto) => {
    expect(lerValorEmReais(texto)).toEqual({ erro: MENSAGEM_SEM_CENTAVOS });
});

test.each(['', '0', '0,00', 'abc', '-10', '1.500,00', '150,505'])('recusa "%s" como valor inválido', (texto) => {
    expect(lerValorEmReais(texto)).toEqual({ erro: MENSAGEM_VALOR_INVALIDO });
});

describe('recebidoNoMes', () => {
    const agora = new Date(2026, 11, 27, 10, 0);

    test('soma só os pagamentos pagos do mês e do ano atuais', () => {
        const pagamentos = [
            { valor: 150, status: 'PAGO', data: '2026-12-02T10:00:00' },
            { valor: 200, status: 'PAGO', data: '2026-12-26T18:30:00' },
            { valor: 180, status: 'PENDENTE', data: '2026-12-10T10:00:00' },
            { valor: 90, status: 'CANCELADO', data: '2026-12-11T10:00:00' },
            { valor: 120, status: 'PAGO', data: '2026-11-30T23:00:00' },
            { valor: 300, status: 'PAGO', data: '2025-12-15T10:00:00' },
        ];

        expect(recebidoNoMes(pagamentos, agora)).toBe(350);
    });

    test('sem pagamentos pagos no mês, o total é zero', () => {
        expect(recebidoNoMes([], agora)).toBe(0);
        expect(recebidoNoMes([{ valor: 180, status: 'PENDENTE', data: '2026-12-10T10:00:00' }], agora)).toBe(0);
    });
});
