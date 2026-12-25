import api, { CAMINHO_SESSAO_EXPIRADA } from './api';
import { iniciarSessao, obterPsicologoLogado } from './sessao';

const respostaDe = (status) => (config) => {
    if (status >= 400) {
        const erro = new Error(`status ${status}`);
        erro.config = config;
        erro.response = { status, data: {}, headers: {}, config };
        return Promise.reject(erro);
    }
    return Promise.resolve({ status, data: {}, headers: {}, config });
};

const adaptadorOriginal = api.defaults.adapter;
const localizacaoOriginal = window.location;

beforeEach(() => {
    delete window.location;
    window.location = { assign: jest.fn() };
});

afterEach(() => {
    api.defaults.adapter = adaptadorOriginal;
    window.location = localizacaoOriginal;
    localStorage.clear();
});

test('envia o token do psicólogo logado', async () => {
    iniciarSessao({ lookupId: '1', token: 'abc' });
    api.defaults.adapter = respostaDe(200);

    const resposta = await api.get('/psicologos/pacientes/1');

    expect(resposta.config.headers.Authorization).toBe('Bearer abc');
});

test('não envia token no login nem no cadastro', async () => {
    iniciarSessao({ lookupId: '1', token: 'abc' });
    api.defaults.adapter = respostaDe(200);

    const login = await api.post('/psicologos/login', {});
    const cadastro = await api.post('/psicologos/cadastrar', {});

    expect(login.config.headers.Authorization).toBeUndefined();
    expect(cadastro.config.headers.Authorization).toBeUndefined();
});

test('sem sessão, não envia token', async () => {
    api.defaults.adapter = respostaDe(200);

    const resposta = await api.get('/psicologos/pacientes/1');

    expect(resposta.config.headers.Authorization).toBeUndefined();
});

test('com token recusado, encerra a sessão e volta ao login', async () => {
    iniciarSessao({ lookupId: '1', token: 'vencido' });
    api.defaults.adapter = respostaDe(401);

    await expect(api.get('/psicologos/pacientes/1')).rejects.toThrow('status 401');

    expect(obterPsicologoLogado()).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith(CAMINHO_SESSAO_EXPIRADA);
});

test('senha errada no login não encerra a sessão', async () => {
    iniciarSessao({ lookupId: '1', token: 'abc' });
    api.defaults.adapter = respostaDe(401);

    await expect(api.post('/psicologos/login', {})).rejects.toThrow('status 401');

    expect(obterPsicologoLogado()).toEqual({ lookupId: '1', token: 'abc' });
    expect(window.location.assign).not.toHaveBeenCalled();
});

test('outros erros não encerram a sessão', async () => {
    iniciarSessao({ lookupId: '1', token: 'abc' });
    api.defaults.adapter = respostaDe(403);

    await expect(api.get('/pacientes/buscar/2')).rejects.toThrow('status 403');

    expect(obterPsicologoLogado()).not.toBeNull();
    expect(window.location.assign).not.toHaveBeenCalled();
});
