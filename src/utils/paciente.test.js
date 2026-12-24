import { cpfValido, filtrarPacientes, formatarCPF, formatarTelefone, mensagemErroPaciente, pacienteParaFormulario, pacienteVazio, telefoneValido, validarPaciente } from './paciente';

test('formata o CPF enquanto é digitado', () => {
    expect(formatarCPF('529')).toBe('529');
    expect(formatarCPF('5299822')).toBe('529.982.2');
    expect(formatarCPF('52998224725')).toBe('529.982.247-25');
    expect(formatarCPF('529.982.247-2599')).toBe('529.982.247-25');
});

test('formata o telefone enquanto é digitado', () => {
    expect(formatarTelefone('83')).toBe('83');
    expect(formatarTelefone('8399')).toBe('(83) 99');
    expect(formatarTelefone('83999990000')).toBe('(83) 99999-0000');
});

test('converte o paciente da API para o formulário', () => {
    const formulario = pacienteParaFormulario({
        nome: 'Ana',
        cpf: '52998224725',
        dataNascimento: '1990-05-10T00:00:00',
        telefone: '83999990000',
        enderecoPessoal: null,
    });

    expect(formulario.cpf).toBe('529.982.247-25');
    expect(formulario.dataNascimento).toBe('1990-05-10');
    expect(formulario.telefone).toBe('(83) 99999-0000');
    expect(formulario.rg).toBe('');
    expect(formulario.enderecoPessoal).toEqual(pacienteVazio().enderecoPessoal);
});

test('valida o CPF pelos dígitos verificadores', () => {
    expect(cpfValido('529.982.247-25')).toBe(true);
    expect(cpfValido('111.444.777-35')).toBe(true);
    expect(cpfValido('529.982.247-26')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
    expect(cpfValido('529.982.247')).toBe(false);
});

test('valida telefone fixo e celular com DDD', () => {
    expect(telefoneValido('(83) 99999-0000')).toBe(true);
    expect(telefoneValido('(83) 3333-0000')).toBe(true);
    expect(telefoneValido('(83) 89999-0000')).toBe(false);
    expect(telefoneValido('(03) 99999-0000')).toBe(false);
    expect(telefoneValido('(83) 9999')).toBe(false);
});

test('aponta o primeiro campo inválido do paciente', () => {
    const valido = { cpf: '529.982.247-25', telefone: '(83) 99999-0000', contatoEmergencia: { telefone: '' } };

    expect(validarPaciente(valido)).toBeNull();
    expect(validarPaciente({ ...valido, cpf: '123' }).campo).toBe('cpf');
    expect(validarPaciente({ ...valido, telefone: '123' }).campo).toBe('telefone');
    expect(validarPaciente({ ...valido, contatoEmergencia: { telefone: '123' } }).campo).toBe('telefone-emergencia');
});

test('explica o conflito de CPF repetido', () => {
    expect(mensagemErroPaciente({ response: { status: 409 } }, 'Erro.')).toBe('Já existe um paciente cadastrado com este CPF.');
    expect(mensagemErroPaciente({ response: { status: 500 } }, 'Erro.')).toBe('Erro.');
    expect(mensagemErroPaciente({}, 'Erro.')).toBe('Erro.');
});

test('filtra pacientes pelo nome sem diferenciar acentos e maiúsculas, ou pelo CPF', () => {
    const pacientes = [
        { lookupId: '1', nome: 'João Araújo', cpf: '529.982.247-25' },
        { lookupId: '2', nome: 'Maria Souza', cpf: '111.444.777-35' },
    ];
    expect(filtrarPacientes(pacientes, '')).toEqual([]);
    expect(filtrarPacientes(pacientes, '   ')).toEqual([]);
    expect(filtrarPacientes(pacientes, 'joao').map(p => p.lookupId)).toEqual(['1']);
    expect(filtrarPacientes(pacientes, 'ARAUJO').map(p => p.lookupId)).toEqual(['1']);
    expect(filtrarPacientes(pacientes, 'souza').map(p => p.lookupId)).toEqual(['2']);
    expect(filtrarPacientes(pacientes, '111.444').map(p => p.lookupId)).toEqual(['2']);
    expect(filtrarPacientes(pacientes, '52998').map(p => p.lookupId)).toEqual(['1']);
    expect(filtrarPacientes(pacientes, '12')).toEqual([]);
    expect(filtrarPacientes(pacientes, 'pedro')).toEqual([]);
});
