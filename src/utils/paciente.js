export const formatarCPF = (valor) => valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

export const formatarTelefone = (valor) => valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/g, '($1) $2')
    .replace(/(\d{5})(\d{4})$/, '$1-$2');

const enderecoVazio = () => ({ cep: '', logradouro: '', numero: '', cidade: '', estado: '' });

export const pacienteVazio = () => ({
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    telefone: '',
    sexo: '',
    estadoCivil: '',
    grauInstrucao: '',
    profissao: '',
    contatoEmergencia: { nome: '', telefone: '', parentesco: '' },
    infoAdicionais: '',
    enderecoPessoal: enderecoVazio(),
    enderecoTrabalho: enderecoVazio(),
});

export const pacienteParaFormulario = (paciente) => ({
    nome: paciente.nome || '',
    cpf: paciente.cpf ? formatarCPF(paciente.cpf) : '',
    rg: paciente.rg || '',
    dataNascimento: paciente.dataNascimento ? paciente.dataNascimento.split('T')[0] : '',
    telefone: paciente.telefone ? formatarTelefone(paciente.telefone) : '',
    sexo: paciente.sexo || '',
    estadoCivil: paciente.estadoCivil || '',
    grauInstrucao: paciente.grauInstrucao || '',
    profissao: paciente.profissao || '',
    contatoEmergencia: paciente.contatoEmergencia || { nome: '', telefone: '', parentesco: '' },
    infoAdicionais: paciente.infoAdicionais || '',
    enderecoPessoal: paciente.enderecoPessoal || enderecoVazio(),
    enderecoTrabalho: paciente.enderecoTrabalho || enderecoVazio(),
});

export const cpfValido = (valor) => {
    const digitos = valor.replace(/\D/g, '');
    if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false;

    const verificador = (quantidade) => {
        const soma = digitos
            .slice(0, quantidade)
            .split('')
            .reduce((total, digito, indice) => total + Number(digito) * (quantidade + 1 - indice), 0);
        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    };

    return verificador(9) === Number(digitos[9]) && verificador(10) === Number(digitos[10]);
};

export const telefoneValido = (valor) => {
    const digitos = valor.replace(/\D/g, '');
    if (!/^[1-9]{2}/.test(digitos)) return false;
    if (digitos.length === 11) return digitos[2] === '9';
    return digitos.length === 10;
};

export const validarPaciente = (paciente) => {
    if (!cpfValido(paciente.cpf)) {
        return { campo: 'cpf', mensagem: 'CPF inválido. Confira os números digitados.' };
    }
    if (!telefoneValido(paciente.telefone)) {
        return { campo: 'telefone', mensagem: 'Telefone inválido. Informe o DDD e o número, com 10 ou 11 dígitos.' };
    }
    if (paciente.contatoEmergencia.telefone && !telefoneValido(paciente.contatoEmergencia.telefone)) {
        return { campo: 'telefone-emergencia', mensagem: 'Telefone do contato de emergência inválido. Informe o DDD e o número.' };
    }
    return null;
};

export const mensagemErroPaciente = (error, padrao) => (
    error.response?.status === 409 ? 'Já existe um paciente cadastrado com este CPF.' : padrao
);

const normalizar = (texto) => (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const filtrarPacientes = (pacientes, busca) => {
    const termo = normalizar(busca);
    if (!termo) return [];
    const digitos = termo.replace(/\D/g, '');
    return pacientes.filter(paciente => normalizar(paciente.nome).includes(termo)
        || (digitos.length >= 3 && digitos === termo.replace(/[.\-\s]/g, '') && (paciente.cpf || '').replace(/\D/g, '').includes(digitos)));
};
