import { AxiosError } from 'axios';
import { iniciarSessao, obterPsicologoLogado } from '../sessao';
import { carregarBanco, responderTeste, restaurarBanco } from './servidor';

export const modoTesteDisponivel = (ambiente = process.env.NODE_ENV) => ambiente === 'development';

export const modoTesteAtivo = () => modoTesteDisponivel() && Boolean(obterPsicologoLogado()?.modoTeste);

export const entrarModoTeste = () => {
    if (!carregarBanco()) restaurarBanco();
    const { dados } = responderTeste({ metodo: 'post', caminho: '/psicologos/login', corpo: {} });
    iniciarSessao(dados);
    return dados;
};

export const restaurarDadosTeste = () => {
    restaurarBanco();
    entrarModoTeste();
};

const lerCorpo = (dados) => {
    if (!dados) return {};
    if (typeof dados !== 'string') return dados;
    try {
        return JSON.parse(dados);
    } catch {
        return {};
    }
};

export const adaptadorModoTeste = async (config) => {
    const caminho = (config.url || '').split('?')[0];
    const { status, dados } = responderTeste({
        metodo: (config.method || 'get').toLowerCase(),
        caminho,
        corpo: lerCorpo(config.data),
    });
    const resposta = { data: dados, status, statusText: String(status), headers: {}, config, request: {} };

    if (status >= 400) {
        throw new AxiosError(`Request failed with status code ${status}`, AxiosError.ERR_BAD_REQUEST, config, {}, resposta);
    }
    return resposta;
};
