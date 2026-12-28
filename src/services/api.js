import axios from 'axios';
import { encerrarSessao, obterToken } from './sessao';
import { adaptadorModoTeste, modoTesteAtivo } from './modoTeste/modoTeste';

const ROTAS_PUBLICAS = ['/psicologos/login', '/psicologos/cadastrar'];

export const CAMINHO_SESSAO_EXPIRADA = '/login?sessao=expirada';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8082/cuidarme/api',
});

const ehRotaPublica = (url = '') => ROTAS_PUBLICAS.some((rota) => url.startsWith(rota));

api.interceptors.request.use((config) => {
    if (modoTesteAtivo()) {
        config.adapter = adaptadorModoTeste;
    }
    const token = obterToken();
    if (token && !ehRotaPublica(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(undefined, (error) => {
    const enviouToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && enviouToken) {
        encerrarSessao();
        window.location.assign(CAMINHO_SESSAO_EXPIRADA);
    }
    return Promise.reject(error);
});

export default api;
