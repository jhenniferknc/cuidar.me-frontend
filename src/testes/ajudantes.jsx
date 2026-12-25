import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AvisosProvider } from '../components/Avisos/Avisos';

export const renderizarTela = (elemento, { rota = '/', caminho = '*', destinos = [] } = {}) => render(
    <MemoryRouter initialEntries={[rota]}>
        <AvisosProvider>
            <Routes>
                <Route path={caminho} element={elemento} />
                {destinos.map(destino => (
                    <Route key={destino} path={destino} element={<p>Página {destino}</p>} />
                ))}
            </Routes>
        </AvisosProvider>
    </MemoryRouter>
);

export const respostasPorUrl = (mapa) => (url) => {
    const trecho = Object.keys(mapa).find(chave => url.includes(chave));
    if (trecho === undefined) return Promise.reject(new Error(`URL inesperada: ${url}`));
    const resposta = mapa[trecho];
    return resposta instanceof Error ? Promise.reject(resposta) : Promise.resolve({ data: resposta });
};

export const escolherPaciente = async (rotulo, texto, nome) => {
    const campo = screen.getByRole('combobox', { name: rotulo });
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: texto } });
    const opcao = await screen.findByRole('option', { name: new RegExp(nome) });
    await act(async () => {
        fireEvent.click(opcao);
    });
    return campo;
};

export const preencher = (seletor, valor) => {
    const campo = typeof seletor === 'string' ? document.getElementById(seletor) : seletor;
    if (!campo) throw new Error(`Campo não encontrado: ${seletor}`);
    fireEvent.change(campo, { target: { value: valor } });
    return campo;
};

export const silenciarErrosDoConsole = () => jest.spyOn(console, 'error').mockImplementation(() => {});
