import { fireEvent, screen, within } from '@testing-library/react';
import Perfil from './Perfil';
import { renderizarTela } from '../../testes/ajudantes';

const sessao = { lookupId: 'p1', nome: 'Ana Teste', email: 'ana@exemplo.com', token: 't', expiraEm: '2026-12-29T18:30:00Z' };

beforeEach(() => {
    localStorage.setItem('psicologo', JSON.stringify(sessao));
});

afterEach(() => {
    localStorage.clear();
});

test('mostra os dados da conta fora do modo de edição', () => {
    renderizarTela(<Perfil />);

    const dados = within(screen.getByRole('region', { name: 'Dados da conta' }));
    expect(dados.getByText('Ana Teste')).toBeInTheDocument();
    expect(dados.getByText('ana@exemplo.com')).toBeInTheDocument();
    expect(dados.getByText('Sessão válida até')).toBeInTheDocument();
});

test('troca os dados da conta pelo formulário ao editar', () => {
    renderizarTela(<Perfil />);
    fireEvent.click(screen.getByRole('button', { name: /editar perfil/i }));

    expect(screen.queryByRole('region', { name: 'Dados da conta' })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/senha atual/i)).toBeInTheDocument();
});
