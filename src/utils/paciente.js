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
