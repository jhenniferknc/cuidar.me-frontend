import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../../services/api';
import { AvisosProvider } from '../Avisos/Avisos';
import ProntuarioList from './ProntuarioList';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), delete: jest.fn() },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi' }),
}));

const descricaoLonga = 'Paciente relatou melhora no sono e na ansiedade ao longo da semana, com menos episódios de insônia e mais disposição durante o dia.';

const pacientes = [
    {
        lookupId: 'p1',
        nome: 'Ana Souza',
        prontuarios: [
            { lookupId: 'r1', dataRegistro: '2026-12-01T10:00:00', descricao: 'Primeira sessão.' },
            { lookupId: 'r2', dataRegistro: '2026-12-15T10:00:00', descricao: descricaoLonga },
        ],
    },
    { lookupId: 'p2', nome: 'Bruno Lima', prontuarios: [] },
];

const renderizar = (busca = '') => render(
    <MemoryRouter>
        <AvisosProvider>
            <ProntuarioList busca={busca} />
        </AvisosProvider>
    </MemoryRouter>
);

beforeEach(() => {
    api.get.mockResolvedValue({ data: pacientes });
    api.delete.mockResolvedValue({});
});

test('abre e fecha os prontuários do paciente por um botão que anuncia o estado', async () => {
    renderizar();
    const ana = await screen.findByRole('button', { name: /Ana Souza/ });
    expect(ana).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('heading', { name: /Ana Souza/ })).toContainElement(ana);

    fireEvent.click(ana);
    expect(ana).toHaveAttribute('aria-expanded', 'true');
    const lista = document.getElementById(ana.getAttribute('aria-controls'));
    expect(lista).toBeInTheDocument();
    expect(within(lista).getAllByText(/^Data:/).map(item => item.textContent)).toEqual(['Data: 15/12/2026', 'Data: 01/12/2026']);

    fireEvent.click(ana);
    expect(ana).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Primeira sessão.')).not.toBeInTheDocument();
});

test('mostra o texto inteiro só ao pedir os detalhes', async () => {
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Ana Souza/ }));
    expect(screen.queryByText(descricaoLonga)).not.toBeInTheDocument();

    const [detalhes] = screen.getAllByRole('button', { name: 'Ver Detalhes' });
    fireEvent.click(detalhes);
    expect(detalhes).toHaveAttribute('aria-expanded', 'true');
    expect(detalhes).toHaveTextContent('Ocultar Detalhes');
    expect(screen.getByText(descricaoLonga)).toBeInTheDocument();
});

test('avisa quando o paciente não tem prontuários', async () => {
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Bruno Lima/ }));
    expect(screen.getByText('Nenhum prontuário registrado para este paciente.')).toBeInTheDocument();
});

test('exclui o prontuário só depois de confirmar', async () => {
    renderizar();
    fireEvent.click(await screen.findByRole('button', { name: /Ana Souza/ }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Excluir' })[1]);

    const janela = screen.getByRole('alertdialog');
    fireEvent.click(within(janela).getByRole('button', { name: 'Voltar' }));
    expect(api.delete).not.toHaveBeenCalled();

    fireEvent.click(screen.getAllByRole('button', { name: 'Excluir' })[1]);
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Prontuário excluído com sucesso!')).toBeInTheDocument();
    expect(api.delete).toHaveBeenCalledWith('/prontuarios/remover/r1');
    expect(screen.queryByText('Primeira sessão.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ana Souza/ })).toHaveTextContent('1 registro(s)');
});

test('filtra pela busca e avisa quando ninguém combina', async () => {
    const { unmount } = renderizar('bru');
    expect(await screen.findByRole('button', { name: /Bruno Lima/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ana Souza/ })).not.toBeInTheDocument();
    unmount();

    renderizar('zzz');
    expect(await screen.findByText('Nenhum paciente encontrado.')).toBeInTheDocument();
});

test('mostra o erro quando não consegue carregar', async () => {
    api.get.mockRejectedValue(new Error('rede'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    renderizar();
    expect(await screen.findByText('Não foi possível carregar os dados.')).toBeInTheDocument();
});
