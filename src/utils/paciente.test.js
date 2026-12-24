import { formatarCPF, formatarTelefone, pacienteParaFormulario, pacienteVazio } from './paciente';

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
