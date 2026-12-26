import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import api from '../../services/api';
import { escolherPaciente, preencher, renderizarTela, respostasPorUrl, silenciarErrosDoConsole } from '../../testes/ajudantes';
import NovoPagamento from './NovoPagamento';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi' }),
}));

const pacientes = [{ lookupId: 'p1', nome: 'Ana Souza', cpf: '529.982.247-25' }];
const atendimentos = [
    { lookupId: 'a1', data: '2026-12-01T10:00:00', localidade: 'Online', status: 'CONCLUIDO' },
    { lookupId: 'a2', data: '2026-12-20T15:00:00', localidade: 'Sala 2', status: 'AGENDADO' },
    { lookupId: 'a3', data: '2026-12-10T09:00:00', localidade: 'Online', status: 'CANCELADO' },
];

let aoCriar;
let aoFechar;

const renderizar = () => renderizarTela(<NovoPagamento onPagamentoCriado={aoCriar} onClose={aoFechar} />);

const escolherConsulta = async (valor) => {
    await escolherPaciente('Paciente', 'ana', 'Ana Souza');
    const consulta = await screen.findByLabelText('Consulta');
    await within(consulta).findByRole('option', { name: '20/12/2026 às 15:00 - Sala 2' });
    preencher(consulta, valor);
    return consulta;
};

const registrar = () => fireEvent.click(screen.getByRole('button', { name: 'Gerar Pagamento' }));

beforeEach(() => {
    aoCriar = jest.fn();
    aoFechar = jest.fn();
    api.get.mockImplementation(respostasPorUrl({
        '/psicologos/pacientes/psi': pacientes,
        '/pacientes/atendimentos/p1': atendimentos,
    }));
    api.post.mockResolvedValue({ data: { lookupId: 'pg1' } });
    api.patch.mockResolvedValue({});
});

test('lista as consultas do paciente, sem as canceladas e da mais recente para a mais antiga', async () => {
    renderizar();
    expect(screen.queryByLabelText('Consulta')).not.toBeInTheDocument();
    await escolherPaciente('Paciente', 'ana', 'Ana Souza');
    const consulta = await screen.findByLabelText('Consulta');
    await within(consulta).findByRole('option', { name: '20/12/2026 às 15:00 - Sala 2' });
    expect(within(consulta).getAllByRole('option').map(opcao => opcao.textContent)).toEqual([
        'Selecione a consulta',
        '20/12/2026 às 15:00 - Sala 2',
        '01/12/2026 às 10:00 - Online',
    ]);
});

test('registra o pagamento em reais inteiros e o método escolhido', async () => {
    renderizar();
    await escolherConsulta('a2');
    preencher('quantia', '150,00');
    preencher('metodo', 'CARTAO');
    registrar();

    await waitFor(() => expect(aoFechar).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/atendimentos/cadastrar-pagamento/a2', {
        valor: 150,
        metodo: 'CARTAO',
        status: 'PAGO',
        data: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/),
    });
    expect(aoCriar).toHaveBeenCalledWith({ lookupId: 'pg1' });
    expect(api.patch).not.toHaveBeenCalled();
    expect(screen.getByText('Pagamento realizado com sucesso!')).toBeInTheDocument();
});

test('recusa valor com centavos', async () => {
    renderizar();
    await escolherConsulta('a2');
    preencher('quantia', '150,50');
    registrar();

    expect(await screen.findByText('Informe o valor em reais inteiros, sem centavos.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Valor (R$)')).toHaveAccessibleDescription('Somente reais inteiros, sem centavos.');
});

test('pagar uma consulta já concluída não mexe na consulta', async () => {
    renderizar();
    await escolherConsulta('a1');
    preencher('quantia', '200');
    registrar();

    await waitFor(() => expect(aoFechar).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/atendimentos/cadastrar-pagamento/a1', expect.objectContaining({ valor: 200 }));
    expect(api.patch).not.toHaveBeenCalled();
});

test('não registra sem consulta ou com valor inválido', async () => {
    renderizar();
    await escolherPaciente('Paciente', 'ana', 'Ana Souza');
    await screen.findByLabelText('Consulta');
    preencher('quantia', '100');
    fireEvent.submit(document.getElementById('quantia').closest('form'));
    expect(await screen.findByText('Por favor, selecione a consulta referente ao pagamento')).toBeInTheDocument();

    await within(screen.getByLabelText('Consulta')).findByRole('option', { name: '20/12/2026 às 15:00 - Sala 2' });
    preencher('atendimento', 'a2');
    preencher('quantia', '0');
    fireEvent.submit(document.getElementById('quantia').closest('form'));
    expect(await screen.findByText('Informe um valor válido')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
});

test('avisa quando a consulta já tem pagamento', async () => {
    silenciarErrosDoConsole();
    api.post.mockRejectedValue({ response: { status: 409 } });
    renderizar();
    await escolherConsulta('a2');
    preencher('quantia', '150');
    registrar();

    expect(await screen.findByText('Esta consulta já tem um pagamento registrado.')).toBeInTheDocument();
    expect(aoFechar).not.toHaveBeenCalled();
});

test('avisa quando o backend recusa o pagamento', async () => {
    silenciarErrosDoConsole();
    api.post.mockRejectedValue({ response: { status: 400 } });
    renderizar();
    await escolherConsulta('a2');
    preencher('quantia', '150');
    registrar();

    expect(await screen.findByText('Não foi possível realizar o pagamento. Verifique os dados e tente novamente.')).toBeInTheDocument();
    expect(aoFechar).not.toHaveBeenCalled();
});
