import { atualizarSessao, estaLogado, iniciarSessao, obterPsicologoLogado, obterToken } from './sessao';

afterEach(() => localStorage.clear());

test('atualizar o perfil mantém o token da sessão', () => {
    iniciarSessao({ lookupId: '1', nome: 'Ana', email: 'ana@exemplo.com', token: 'abc' });

    atualizarSessao({ lookupId: '1', nome: 'Ana Souza', email: 'ana.souza@exemplo.com' });

    expect(obterPsicologoLogado()).toEqual({
        lookupId: '1', nome: 'Ana Souza', email: 'ana.souza@exemplo.com', token: 'abc',
    });
    expect(obterToken()).toBe('abc');
});

test('só está logado quem tem token', () => {
    expect(estaLogado()).toBe(false);

    iniciarSessao({ lookupId: '1', nome: 'Ana' });
    expect(estaLogado()).toBe(false);

    iniciarSessao({ lookupId: '1', nome: 'Ana', token: 'abc' });
    expect(estaLogado()).toBe(true);
});
