import { fireEvent, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import { escolherPaciente, preencher, renderizarTela, respostasPorUrl, silenciarErrosDoConsole } from '../../testes/ajudantes';
import NovoAgendamento from './NovoAgendamento';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn() },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi', nome: 'Dra. Helena' }),
}));

const pacientes = [
    { lookupId: 'p1', nome: 'Ana Souza', cpf: '529.982.247-25', telefone: '(83) 99999-0000' },
    { lookupId: 'p2', nome: 'Bruno Lima', cpf: '111.444.777-35', telefone: '' },
];

let aoAgendar;

const renderizar = () => renderizarTela(<NovoAgendamento onAgendado={aoAgendar} />);

const preencherConsulta = ({ tipo = 'online', local } = {}) => {
    preencher('data', '2027-03-10');
    preencher('horario', '14:00');
    preencher('tipo', tipo);
    if (local) preencher('localizacao', local);
};

const agendar = () => fireEvent.click(screen.getByRole('button', { name: 'Agendar Consulta' }));

beforeEach(() => {
    aoAgendar = jest.fn();
    api.get.mockImplementation(respostasPorUrl({ '/psicologos/pacientes/psi': pacientes }));
    api.post.mockResolvedValue({ data: {} });
});

test('agenda uma consulta online para o paciente escolhido', async () => {
    renderizar();
    await escolherPaciente('Nome ou CPF do paciente', 'ana', 'Ana Souza');
    preencherConsulta();
    agendar();

    await waitFor(() => expect(aoAgendar).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/pacientes/cadastrar-atendimentos/p1', {
        data: '2027-03-10T14:00:00',
        localidade: 'Online',
        status: 'AGENDADO',
    });
    expect(screen.getByText('Atendimento agendado com sucesso!')).toBeInTheDocument();
});

test('consulta presencial exige e envia a localidade', async () => {
    renderizar();
    await escolherPaciente('Nome ou CPF do paciente', 'ana', 'Ana Souza');
    preencherConsulta({ tipo: 'presencial' });
    fireEvent.submit(screen.getByRole('button', { name: 'Agendar Consulta' }).closest('form'));
    expect(await screen.findByText('Selecione a localidade do atendimento')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    preencher('localizacao', 'CRAS - Nova Cruz');
    agendar();
    await waitFor(() => expect(aoAgendar).toHaveBeenCalled());
    expect(api.post.mock.calls[0][1].localidade).toBe('CRAS - Nova Cruz');
});

test('não agenda sem escolher um paciente da lista', async () => {
    renderizar();
    preencher(screen.getByRole('combobox', { name: 'Nome ou CPF do paciente' }), 'Ana');
    preencherConsulta();
    agendar();
    expect(await screen.findByText('Selecione um paciente!')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
});

test('abre o WhatsApp com a confirmação pronta depois de salvar', async () => {
    const janela = { opener: 'app', location: { href: '' }, close: jest.fn() };
    jest.spyOn(window, 'open').mockReturnValue(janela);
    renderizar();
    await escolherPaciente('Nome ou CPF do paciente', 'ana', 'Ana Souza');
    preencherConsulta();
    fireEvent.click(screen.getByLabelText('Enviar confirmação por WhatsApp'));
    agendar();

    await waitFor(() => expect(aoAgendar).toHaveBeenCalled());
    expect(window.open).toHaveBeenCalledWith('', '_blank');
    expect(janela.opener).toBeNull();
    const link = new URL(janela.location.href);
    expect(link.origin + link.pathname).toBe('https://wa.me/5583999990000');
    expect(link.searchParams.get('text')).toBe('Olá, Ana! Sua consulta foi agendada no dia 10/03/2027 às 14:00 (online). Se precisar remarcar, é só responder esta mensagem. Dra. Helena');
});

test('não agenda com confirmação para paciente sem telefone válido', async () => {
    jest.spyOn(window, 'open').mockReturnValue(null);
    renderizar();
    await escolherPaciente('Nome ou CPF do paciente', 'bru', 'Bruno Lima');
    preencherConsulta();
    fireEvent.click(screen.getByLabelText('Enviar confirmação por WhatsApp'));
    agendar();

    expect(await screen.findByText(/não tem um telefone válido/)).toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
});

test('fecha a janela do WhatsApp quando o agendamento falha', async () => {
    silenciarErrosDoConsole();
    const janela = { opener: 'app', location: { href: '' }, close: jest.fn() };
    jest.spyOn(window, 'open').mockReturnValue(janela);
    api.post.mockRejectedValue(new Error('rede'));
    renderizar();
    await escolherPaciente('Nome ou CPF do paciente', 'ana', 'Ana Souza');
    preencherConsulta();
    fireEvent.click(screen.getByLabelText('Enviar confirmação por WhatsApp'));
    agendar();

    expect(await screen.findByText('Erro ao salvar atendimento!')).toBeInTheDocument();
    expect(janela.close).toHaveBeenCalled();
    expect(janela.location.href).toBe('');
    expect(aoAgendar).not.toHaveBeenCalled();
});
