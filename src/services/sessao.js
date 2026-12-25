const CHAVE_SESSAO = 'psicologo';

export const obterPsicologoLogado = () => JSON.parse(localStorage.getItem(CHAVE_SESSAO));

export const obterToken = () => obterPsicologoLogado()?.token ?? null;

export const estaLogado = () => Boolean(obterToken());

export const iniciarSessao = (psicologo) => {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(psicologo));
};

export const atualizarSessao = (dados) => {
    iniciarSessao({ ...obterPsicologoLogado(), ...dados });
};

export const encerrarSessao = () => {
    localStorage.removeItem(CHAVE_SESSAO);
};
