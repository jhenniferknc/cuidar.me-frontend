import { fireEvent, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import { escolherPaciente, preencher, renderizarTela, respostasPorUrl, silenciarErrosDoConsole } from '../../testes/ajudantes';
import NovoProntuario from './NovoProntuario';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi' }),
}));

const pacientes = [
    { lookupId: 'p1', nome: 'Ana Souza', cpf: '529.982.247-25' },
    { lookupId: 'p2', nome: 'Bruno Lima', cpf: '111.444.777-35' },
];

const prontuario = {
    lookupId: 'r1',
    dataRegistro: '2026-12-20T09:30:00',
    descricao: 'Sessão de acompanhamento.',
    pacienteIdDTO: { lookupId: 'p2' },
};

const destinos = ['/prontuarios'];

const renderizarNovo = () => renderizarTela(<NovoProntuario />, { rota: '/novoProntuario', caminho: '/novoProntuario', destinos });

const renderizarEdicao = () => renderizarTela(<NovoProntuario />, { rota: '/editarProntuario/r1', caminho: '/editarProntuario/:lookupId', destinos });

beforeEach(() => {
    api.get.mockImplementation(respostasPorUrl({
        '/psicologos/pacientes/psi': pacientes,
        '/prontuarios/buscar/r1': prontuario,
    }));
    api.post.mockResolvedValue({});
    api.patch.mockResolvedValue({});
});

test('cria o prontuário para o paciente escolhido pelo CPF', async () => {
    renderizarNovo();
    expect(screen.getByRole('heading', { name: 'Novo Prontuário' })).toBeInTheDocument();
    await escolherPaciente('Buscar paciente', '111.444', 'Bruno Lima');
    preencher('data', '2026-12-22');
    preencher('horario', '16:00');
    preencher('anotacoes', 'Primeira sessão.');
    fireEvent.click(screen.getByRole('button', { name: 'Criar Prontuário' }));

    expect(await screen.findByText('Página /prontuarios')).toBeInTheDocument();
    expect(screen.getByText('Prontuário criado com sucesso!')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/pacientes/cadastrar-prontuarios/p2', {
        paciente: { lookupId: 'p2' },
        dataRegistro: '2026-12-22T16:00:00',
        descricao: 'Primeira sessão.',
    });
});

test('pede o paciente e os campos que faltam antes de enviar', async () => {
    renderizarNovo();
    const formulario = screen.getByRole('button', { name: 'Criar Prontuário' }).closest('form');
    fireEvent.submit(formulario);
    expect(await screen.findByText('Por favor, selecione um paciente da lista.')).toBeInTheDocument();

    await escolherPaciente('Buscar paciente', 'ana', 'Ana Souza');
    fireEvent.submit(formulario);
    expect(await screen.findByText('Por favor, preencha todos os campos: data, horário e anotações.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
});

test('edita o prontuário com os dados carregados e o paciente travado', async () => {
    renderizarEdicao();
    expect(screen.getByRole('heading', { name: 'Editar Prontuário' })).toBeInTheDocument();
    const paciente = screen.getByRole('combobox', { name: 'Paciente' });
    await waitFor(() => expect(paciente).toHaveValue('Bruno Lima'));
    expect(paciente).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Data do Registro')).toHaveValue('2026-12-20');
    expect(screen.getByLabelText('Horário')).toHaveValue('09:30');
    expect(screen.getByDisplayValue('Sessão de acompanhamento.')).toBeInTheDocument();

    preencher('anotacoes', 'Sessão de acompanhamento, com melhora.');
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    expect(await screen.findByText('Página /prontuarios')).toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledWith('/prontuarios/atualizar/r1', {
        paciente: { lookupId: 'p2' },
        dataRegistro: '2026-12-20T09:30:00',
        descricao: 'Sessão de acompanhamento, com melhora.',
    });
    expect(api.post).not.toHaveBeenCalled();
});

test('volta para a lista quando o prontuário não carrega', async () => {
    silenciarErrosDoConsole();
    api.get.mockImplementation(respostasPorUrl({
        '/psicologos/pacientes/psi': pacientes,
        '/prontuarios/buscar/r1': new Error('não encontrado'),
    }));
    renderizarEdicao();
    expect(await screen.findByText('Página /prontuarios')).toBeInTheDocument();
    expect(screen.getByText('Não foi possível carregar o prontuário.')).toBeInTheDocument();
});

test('avisa quando o backend não salva', async () => {
    silenciarErrosDoConsole();
    api.post.mockRejectedValue(new Error('rede'));
    renderizarNovo();
    await escolherPaciente('Buscar paciente', 'ana', 'Ana Souza');
    preencher('data', '2026-12-22');
    preencher('horario', '16:00');
    preencher('anotacoes', 'Primeira sessão.');
    fireEvent.click(screen.getByRole('button', { name: 'Criar Prontuário' }));

    expect(await screen.findByText('Falha ao salvar o prontuário. Verifique os dados e tente novamente.')).toBeInTheDocument();
    expect(screen.queryByText('Página /prontuarios')).not.toBeInTheDocument();
});
