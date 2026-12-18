const CHAVE_SESSAO = 'psicologo';

export const obterPsicologoLogado = () => JSON.parse(localStorage.getItem(CHAVE_SESSAO));

export const estaLogado = () => Boolean(localStorage.getItem(CHAVE_SESSAO));

export const iniciarSessao = (psicologo) => {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(psicologo));
};

export const encerrarSessao = () => {
    localStorage.removeItem(CHAVE_SESSAO);
};
