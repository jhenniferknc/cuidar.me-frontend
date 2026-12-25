import { fireEvent, screen, within } from '@testing-library/react';
import api from '../../services/api';
import { preencher, renderizarTela, respostasPorUrl, silenciarErrosDoConsole } from '../../testes/ajudantes';
import EditarPaciente from './EditarPaciente';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { get: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const ana = {
    lookupId: 'p1', nome: 'Ana Souza', cpf: '52998224725', rg: '1234567', dataNascimento: '1990-05-10T00:00:00',
    sexo: 'Não-binário', estadoCivil: 'Solteiro(a)', grauInstrucao: 'Mestrado', profissao: 'Professora',
    telefone: '83999990000', infoAdicionais: '',
    contatoEmergencia: { nome: 'Carla', telefone: '(83) 98888-0000', parentesco: 'Mãe' },
    enderecoPessoal: { cep: '01001-000', logradouro: 'Rua A', numero: '10', cidade: 'São Paulo', estado: 'SP' },
    enderecoTrabalho: { cep: '', logradouro: '', numero: '', cidade: '', estado: '' },
};

const renderizar = () => renderizarTela(<EditarPaciente />, {
    rota: '/editarPaciente/p1',
    caminho: '/editarPaciente/:lookupId',
    destinos: ['/paciente'],
});

beforeEach(() => {
    api.get.mockImplementation(respostasPorUrl({ '/pacientes/buscar/p1': ana }));
    api.patch.mockResolvedValue({});
    api.delete.mockResolvedValue({});
    global.fetch = jest.fn();
});

afterEach(() => {
    delete global.fetch;
});

test('abre com os dados do paciente formatados e sem consultar o CEP', async () => {
    renderizar();
    expect(screen.getByText('Carregando paciente...')).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Ana Souza')).toBeInTheDocument();
    expect(screen.getByLabelText('CPF*')).toHaveValue('529.982.247-25');
    expect(screen.getByLabelText('Telefone*')).toHaveValue('(83) 99999-0000');
    expect(screen.getByLabelText('Data de Nascimento*')).toHaveValue('1990-05-10');
    expect(screen.getByLabelText('Sexo*')).toHaveValue('Outro');
    expect(screen.getByLabelText('Especifique')).toHaveValue('Não-binário');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('salva as alterações e volta para a lista', async () => {
    renderizar();
    await screen.findByDisplayValue('Ana Souza');
    preencher('profissao', 'Pesquisadora');
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Página /paciente')).toBeInTheDocument();
    expect(screen.getByText('Informações atualizadas com sucesso!')).toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledWith('/pacientes/atualizar/p1', expect.objectContaining({
        nome: 'Ana Souza',
        profissao: 'Pesquisadora',
        sexo: 'Não-binário',
        cpf: '529.982.247-25',
    }));
});

test('exclui só depois de confirmar, avisando o que mais será apagado', async () => {
    renderizar();
    await screen.findByDisplayValue('Ana Souza');
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

    const janela = screen.getByRole('alertdialog');
    expect(janela).toHaveTextContent('Tem certeza que deseja excluir Ana Souza? As consultas, prontuários e pagamentos deste paciente também serão excluídos.');
    fireEvent.click(within(janela).getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Página /paciente')).toBeInTheDocument();
    expect(api.delete).toHaveBeenCalledWith('/pacientes/remover/p1');
});

test('mostra a falha quando não consegue carregar o paciente', async () => {
    silenciarErrosDoConsole();
    api.get.mockImplementation(respostasPorUrl({ '/pacientes/buscar/p1': new Error('rede') }));
    renderizar();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os dados do paciente.');
    expect(screen.queryByRole('button', { name: 'Salvar' })).not.toBeInTheDocument();
});
