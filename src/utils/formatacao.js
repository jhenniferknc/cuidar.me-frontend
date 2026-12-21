export const metodoPagamentoLabel = {
    PIX: 'PIX',
    CARTAO: 'Cartão de Crédito',
    ESPECIE: 'Dinheiro',
};

export const formatarValor = (valor) =>
    Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarData = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR');
};

export const formatarHorario = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};

export const formatarDataPorExtenso = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
};

export const formatarDataCompleta = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const formatarDataSemHorario = (data) => {
    if (!data) return '-';
    return data.split('-').reverse().join('/');
};
