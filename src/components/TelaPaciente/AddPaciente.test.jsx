import { fireEvent, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import { preencher, renderizarTela, silenciarErrosDoConsole } from '../../testes/ajudantes';
import AddPaciente from './AddPaciente';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: { post: jest.fn() },
}));

jest.mock('../../services/sessao', () => ({
    obterPsicologoLogado: () => ({ lookupId: 'psi' }),
}));

const renderizar = () => renderizarTela(<AddPaciente />, { destinos: ['/paciente'] });

const preencherObrigatorios = async () => {
    preencher('nome-completo', 'Ana Souza');
    preencher('cpf', '52998224725');
    preencher('rg', '1234567');
    preencher('data-nascimento', '1990-05-10');
    preencher('sexo', 'Feminino');
    preencher('estadoCivil', 'Solteiro(a)');
    preencher('grauInstrucao', 'Mestrado');
    preencher('profissao', 'Professora');
    preencher('telefone', '83999990000');
    preencher('endereco-cep', '01001000');
    await waitFor(() => expect(document.getElementById('cidade-pessoal')).toHaveValue('São Paulo'));
    preencher('endereco-numero', '10');
};

const enviar = () => fireEvent.click(screen.getByRole('button', { name: 'Cadastrar Paciente' }));

beforeEach(() => {
    global.fetch = jest.fn(() => Promise.resolve({
        json: () => Promise.resolve({ logradouro: 'Praça da Sé', localidade: 'São Paulo', uf: 'SP' }),
    }));
    api.post.mockResolvedValue({ data: {} });
});

afterEach(() => {
    delete global.fetch;
});

test('cadastra o paciente com CPF e telefone formatados e o endereço do CEP', async () => {
    renderizar();
    await preencherObrigatorios();
    expect(global.fetch).toHaveBeenCalledWith('https://viacep.com.br/ws/01001000/json/');
    expect(screen.getByLabelText('CPF*')).toHaveValue('529.982.247-25');

    enviar();

    expect(await screen.findByText('Página /paciente')).toBeInTheDocument();
    expect(screen.getByText('Paciente cadastrado com sucesso!')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/psicologos/cadastrar-pacientes/psi', expect.objectContaining({
        nome: 'Ana Souza',
        cpf: '529.982.247-25',
        telefone: '(83) 99999-0000',
        sexo: 'Feminino',
        dataNascimento: '1990-05-10',
        enderecoPessoal: { cep: '01001000', logradouro: 'Praça da Sé', numero: '10', cidade: 'São Paulo', estado: 'SP' },
    }));
});

test('envia o sexo escrito pela pessoa quando escolhe Outro', async () => {
    renderizar();
    await preencherObrigatorios();
    preencher('sexo', 'Outro');
    preencher('sexo-outro', 'Não-binário');
    enviar();

    await screen.findByText('Página /paciente');
    expect(api.post.mock.calls[0][1].sexo).toBe('Não-binário');
});

test('não envia com CPF inválido e leva o foco ao campo', async () => {
    renderizar();
    await preencherObrigatorios();
    preencher('cpf', '12345678900');
    enviar();

    expect(await screen.findByRole('alert')).toHaveTextContent(/CPF/);
    expect(document.activeElement).toBe(document.getElementById('cpf'));
    expect(api.post).not.toHaveBeenCalled();
});

test('explica quando o CPF já está cadastrado', async () => {
    silenciarErrosDoConsole();
    api.post.mockRejectedValue({ response: { status: 409 } });
    renderizar();
    await preencherObrigatorios();
    enviar();

    expect(await screen.findByText('Já existe um paciente cadastrado com este CPF.')).toBeInTheDocument();
    expect(screen.queryByText('Página /paciente')).not.toBeInTheDocument();
});

test('avisa quando o CEP não existe', async () => {
    global.fetch.mockImplementation(() => Promise.resolve({ json: () => Promise.resolve({ erro: true }) }));
    renderizar();
    preencher('endereco-cep', '99999999');
    expect(await screen.findByText('CEP não encontrado.')).toBeInTheDocument();
});
