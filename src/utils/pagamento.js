export const MENSAGEM_VALOR_INVALIDO = 'Informe um valor válido';

export const MENSAGEM_SEM_CENTAVOS = 'Informe o valor em reais inteiros, sem centavos.';

export const DICA_VALOR = 'Somente reais inteiros, sem centavos.';

export const lerValorEmReais = (texto) => {
    const limpo = String(texto ?? '').replace(/R\$|\s/g, '');

    if (/^\d+(?:[.,]0{1,2})?$/.test(limpo)) {
        const valor = parseInt(limpo, 10);
        return valor > 0 ? { valor } : { erro: MENSAGEM_VALOR_INVALIDO };
    }

    if (/^\d+[.,]\d{1,2}$/.test(limpo)) {
        return { erro: MENSAGEM_SEM_CENTAVOS };
    }

    return { erro: MENSAGEM_VALOR_INVALIDO };
};
