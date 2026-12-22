import { act, fireEvent, render, screen } from '@testing-library/react';
import { AvisosProvider, useAvisos } from './Avisos';

const Botoes = () => {
    const { avisarSucesso, avisarErro } = useAvisos();
    return (
        <>
            <button onClick={() => avisarSucesso('Paciente salvo!')}>sucesso</button>
            <button onClick={() => avisarErro('Falha ao salvar.')}>erro</button>
        </>
    );
};

const renderizar = () => render(<AvisosProvider><Botoes /></AvisosProvider>);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('mostra o aviso de sucesso e o remove depois de alguns segundos', () => {
    renderizar();

    fireEvent.click(screen.getByText('sucesso'));
    expect(screen.getByRole('status')).toHaveTextContent('Paciente salvo!');

    act(() => jest.advanceTimersByTime(4000));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('mostra o aviso de erro como alerta e permite fechá-lo', () => {
    renderizar();

    fireEvent.click(screen.getByText('erro'));
    expect(screen.getByRole('alert')).toHaveTextContent('Falha ao salvar.');

    fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('empilha vários avisos', () => {
    renderizar();

    fireEvent.click(screen.getByText('sucesso'));
    fireEvent.click(screen.getByText('erro'));

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
});
