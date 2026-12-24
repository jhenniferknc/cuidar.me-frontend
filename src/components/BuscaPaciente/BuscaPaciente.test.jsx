import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { AvisosProvider } from '../Avisos/Avisos';
import BuscaPaciente from './BuscaPaciente';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        get: () => Promise.resolve({
            data: [
                { lookupId: '1', nome: 'João Araújo', cpf: '529.982.247-25' },
                { lookupId: '2', nome: 'Joana Lima', cpf: '111.444.777-35' },
                { lookupId: '3', nome: 'Maria Souza', cpf: '390.533.447-05' },
            ],
        }),
    },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi' }),
}));

const Formulario = ({ aoSelecionar = () => {}, inicial = null, bloqueado = false }) => {
    const [selecionado, setSelecionado] = useState(inicial);
    return (
        <>
            <BuscaPaciente
                id="busca"
                rotulo="Paciente"
                selecionadoId={selecionado}
                bloqueado={bloqueado}
                onSelecionar={(paciente) => { setSelecionado(paciente?.lookupId ?? null); aoSelecionar(paciente); }}
            />
            <output>{selecionado || 'nenhum'}</output>
        </>
    );
};

const renderizar = async (props) => {
    render(<AvisosProvider><Formulario {...props} /></AvisosProvider>);
    const campo = screen.getByRole('combobox', { name: 'Paciente' });
    await screen.findByText('nenhum').catch(() => {});
    return campo;
};

const digitar = async (campo, texto) => {
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: texto } });
    return screen.findAllByRole('option');
};

test('mostra os pacientes que combinam com o texto, com o CPF', async () => {
    const campo = await renderizar();
    const opcoes = await digitar(campo, 'jo');
    expect(opcoes.map(opcao => opcao.textContent)).toEqual(['João AraújoCPF 529.982.247-25', 'Joana LimaCPF 111.444.777-35']);
    expect(campo).toHaveAttribute('aria-expanded', 'true');
});

test('escolhe com as setas e o Enter, sem enviar o formulário', async () => {
    const aoSelecionar = jest.fn();
    const campo = await renderizar({ aoSelecionar });
    await digitar(campo, 'jo');
    fireEvent.keyDown(campo, { key: 'ArrowDown' });
    fireEvent.keyDown(campo, { key: 'ArrowDown' });
    expect(campo).toHaveAttribute('aria-activedescendant', 'busca-opcao-1');
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    const enter = fireEvent.keyDown(campo, { key: 'Enter' });
    expect(enter).toBe(false);
    expect(aoSelecionar).toHaveBeenCalledWith(expect.objectContaining({ lookupId: '2' }));
    expect(campo).toHaveValue('Joana Lima');
    expect(campo).toHaveAttribute('aria-expanded', 'false');
});

test('as setas dão a volta na lista', async () => {
    const campo = await renderizar();
    await digitar(campo, 'jo');
    fireEvent.keyDown(campo, { key: 'ArrowUp' });
    expect(campo).toHaveAttribute('aria-activedescendant', 'busca-opcao-1');
    fireEvent.keyDown(campo, { key: 'ArrowDown' });
    expect(campo).toHaveAttribute('aria-activedescendant', 'busca-opcao-0');
});

test('Enter escolhe direto quando só um paciente combina', async () => {
    const campo = await renderizar();
    await digitar(campo, 'maria');
    fireEvent.keyDown(campo, { key: 'Enter' });
    expect(screen.getByText('3')).toBeInTheDocument();
});

test('Esc fecha a lista e a seta reabre', async () => {
    const campo = await renderizar();
    await digitar(campo, 'jo');
    fireEvent.keyDown(campo, { key: 'Escape' });
    expect(campo).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(campo, { key: 'ArrowDown' });
    expect(campo).toHaveAttribute('aria-expanded', 'true');
});

test('escolhe com o mouse e desfaz a escolha quando o texto muda', async () => {
    const aoSelecionar = jest.fn();
    const campo = await renderizar({ aoSelecionar });
    const [joao] = await digitar(campo, 'arau');
    fireEvent.mouseDown(joao);
    fireEvent.click(joao);
    expect(screen.getByText('1')).toBeInTheDocument();
    fireEvent.change(campo, { target: { value: 'João Araúj' } });
    expect(aoSelecionar).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('nenhum')).toBeInTheDocument();
});

test('busca pelo CPF', async () => {
    const campo = await renderizar();
    const opcoes = await digitar(campo, '390.533');
    expect(opcoes).toHaveLength(1);
    expect(opcoes[0]).toHaveTextContent('Maria Souza');
});

test('avisa quando nenhum paciente combina', async () => {
    const campo = await renderizar();
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: 'pedro' } });
    expect(await screen.findByText('Nenhum paciente encontrado')).toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(campo).toHaveAttribute('aria-expanded', 'false');
});

test('bloqueado mostra o paciente escolhido e não abre a lista', async () => {
    const campo = await renderizar({ inicial: '3', bloqueado: true });
    expect(await screen.findByDisplayValue('Maria Souza')).toBe(campo);
    expect(campo).toHaveAttribute('readonly');
    fireEvent.focus(campo);
    fireEvent.keyDown(campo, { key: 'ArrowDown' });
    expect(campo).toHaveAttribute('aria-expanded', 'false');
});
