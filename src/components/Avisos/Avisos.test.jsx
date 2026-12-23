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

const Pergunta = ({ aoResponder }) => {
    const { confirmar } = useAvisos();
    return (
        <button onClick={async () => aoResponder(await confirmar({ mensagem: 'Excluir paciente?', textoConfirmar: 'Excluir', perigo: true }))}>
            perguntar
        </button>
    );
};

const renderizar = () => render(<AvisosProvider><Botoes /></AvisosProvider>);

const renderizarPergunta = () => {
    const aoResponder = jest.fn();
    render(<AvisosProvider><Pergunta aoResponder={aoResponder} /></AvisosProvider>);
    fireEvent.click(screen.getByText('perguntar'));
    return aoResponder;
};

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

test('confirmação resolve verdadeiro ao confirmar e fecha a janela', async () => {
    const aoResponder = renderizarPergunta();

    expect(screen.getByRole('alertdialog')).toHaveTextContent('Excluir paciente?');
    expect(screen.getByRole('button', { name: 'Voltar' })).toHaveFocus();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Excluir' })));

    expect(aoResponder).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

test('confirmação resolve falso ao voltar, ao apertar Esc ou ao clicar fora', async () => {
    const aoVoltar = renderizarPergunta();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Voltar' })));
    expect(aoVoltar).toHaveBeenCalledWith(false);

    fireEvent.click(screen.getByText('perguntar'));
    await act(async () => fireEvent.keyDown(document, { key: 'Escape' }));
    expect(aoVoltar).toHaveBeenLastCalledWith(false);

    fireEvent.click(screen.getByText('perguntar'));
    await act(async () => fireEvent.click(document.querySelector('.confirmacao-fundo')));
    expect(aoVoltar).toHaveBeenLastCalledWith(false);
    expect(aoVoltar).toHaveBeenCalledTimes(3);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

test('não repete o mesmo aviso enquanto ele está na tela', () => {
    renderizar();

    fireEvent.click(screen.getByText('erro'));
    fireEvent.click(screen.getByText('erro'));
    fireEvent.click(screen.getByText('erro'));

    expect(screen.getAllByRole('alert')).toHaveLength(1);
});
