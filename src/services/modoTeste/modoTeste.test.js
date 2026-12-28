import { adaptadorModoTeste, entrarModoTeste, modoTesteDisponivel } from './modoTeste';
import { obterPsicologoLogado } from '../sessao';

afterEach(() => {
    localStorage.clear();
});

test('fica disponível só no ambiente de desenvolvimento', () => {
    expect(modoTesteDisponivel('development')).toBe(true);
    expect(modoTesteDisponivel('production')).toBe(false);
    expect(modoTesteDisponivel('test')).toBe(false);
});

test('entra como Jhennifer Kelly sem pedir senha', () => {
    entrarModoTeste();

    expect(obterPsicologoLogado()).toMatchObject({ nome: 'Jhennifer Kelly', modoTeste: true });
});

test('responde às chamadas da API sem usar a rede', async () => {
    entrarModoTeste();
    const resposta = await adaptadorModoTeste({ method: 'get', url: '/psicologos/pacientes/teste-psicologo' });

    expect(resposta.status).toBe(200);
    expect(resposta.data.length).toBeGreaterThanOrEqual(3);
});

test('devolve erro do axios quando o registro não existe', async () => {
    entrarModoTeste();

    await expect(adaptadorModoTeste({ method: 'get', url: '/pacientes/buscar/nao-existe' }))
        .rejects.toMatchObject({ response: { status: 404 } });
});
