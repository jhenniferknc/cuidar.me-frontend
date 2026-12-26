import { lerValorEmReais, MENSAGEM_SEM_CENTAVOS, MENSAGEM_VALOR_INVALIDO } from './pagamento';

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
