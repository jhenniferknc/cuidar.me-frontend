export const PSICOLOGO_TESTE = {
    lookupId: 'teste-psicologo',
    nome: 'Jhennifer Kelly',
    email: 'jhennifer.kelly@exemplo.com',
};

const dois = (numero) => String(numero).padStart(2, '0');

export const formatarDataHora = (data) =>
    `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}T${dois(data.getHours())}:${dois(data.getMinutes())}:00`;

const emDias = (agora, dias, hora) => {
    const data = new Date(agora);
    data.setDate(data.getDate() + dias);
    data.setHours(hora, 0, 0, 0);
    return formatarDataHora(data);
};

export const completarCpf = (noveDigitos) => {
    const digitos = noveDigitos.split('').map(Number);
    const verificador = (lista) => {
        const soma = lista.reduce((total, digito, indice) => total + digito * (lista.length + 1 - indice), 0);
        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    };
    digitos.push(verificador(digitos));
    digitos.push(verificador(digitos));
    return digitos.join('');
};

const endereco = (logradouro, numero) => ({ cep: '58135000', logradouro, numero, cidade: 'Esperança', estado: 'PB' });

const PACIENTES = [
    {
        lookupId: 'teste-paciente-1', nome: 'Mariana Albuquerque', cpf: completarCpf('529982247'), rg: '3456789',
        dataNascimento: '1991-03-14', sexo: 'Feminino', estadoCivil: 'Casado(a)', grauInstrucao: 'Ensino Superior Completo',
        profissao: 'Professora', telefone: '83991234567', enderecoPessoal: endereco('Rua das Acácias', '120'),
        enderecoTrabalho: endereco('Av. Manoel Rodrigues', '45'), infoAdicionais: 'Prefere atendimentos no fim da tarde.',
        contatoEmergencia: { nome: 'Rodrigo Albuquerque', telefone: '83998765432', parentesco: 'Cônjuge' },
    },
    {
        lookupId: 'teste-paciente-2', nome: 'Pedro Henrique Lima', cpf: completarCpf('111444777'), rg: '2345678',
        dataNascimento: '1998-08-02', sexo: 'Masculino', estadoCivil: 'Solteiro(a)', grauInstrucao: 'Ensino Superior Incompleto',
        profissao: 'Estudante', telefone: '83992345678', enderecoPessoal: endereco('Rua São José', '87'),
        enderecoTrabalho: null, infoAdicionais: '',
        contatoEmergencia: { nome: 'Sandra Lima', telefone: '83997654321', parentesco: 'Mãe' },
    },
    {
        lookupId: 'teste-paciente-3', nome: 'Beatriz Nogueira', cpf: completarCpf('390533447'), rg: '4567890',
        dataNascimento: '1985-11-23', sexo: 'Feminino', estadoCivil: 'Divorciado(a)', grauInstrucao: 'Pós-Graduação',
        profissao: 'Enfermeira', telefone: '83993456789', enderecoPessoal: endereco('Rua Joaquim Virgulino', '310'),
        enderecoTrabalho: endereco('Hospital Municipal, Rua Central', '10'), infoAdicionais: 'Trabalha em regime de plantão.',
        contatoEmergencia: { nome: 'Carla Nogueira', telefone: '83996543210', parentesco: 'Irmã' },
    },
    {
        lookupId: 'teste-paciente-4', nome: 'Lucas Fernandes', cpf: completarCpf('745831209'), rg: '5678901',
        dataNascimento: '1979-06-30', sexo: 'Masculino', estadoCivil: 'Casado(a)', grauInstrucao: 'Ensino Médio Completo',
        profissao: 'Comerciante', telefone: '83994567890', enderecoPessoal: endereco('Rua Pedro Américo', '52'),
        enderecoTrabalho: endereco('Mercado Central, box', '18'), infoAdicionais: '',
        contatoEmergencia: { nome: 'Paula Fernandes', telefone: '83995432109', parentesco: 'Cônjuge' },
    },
];

export const criarDadosIniciais = (agora = new Date()) => {
    const nomeDe = (pacienteId) => PACIENTES.find((paciente) => paciente.lookupId === pacienteId).nome;
    const atendimento = (lookupId, pacienteId, dias, hora, localidade, status) => ({
        lookupId, pacienteId, pacienteNome: nomeDe(pacienteId), data: emDias(agora, dias, hora), localidade, status,
    });

    const atendimentos = [
        atendimento('teste-atendimento-1', 'teste-paciente-1', -14, 17, 'Clínica Bem Viver, sala 3', 'CONCLUIDO'),
        atendimento('teste-atendimento-2', 'teste-paciente-1', -7, 17, 'Clínica Bem Viver, sala 3', 'CONCLUIDO'),
        atendimento('teste-atendimento-3', 'teste-paciente-1', 0, 18, 'Clínica Bem Viver, sala 3', 'AGENDADO'),
        atendimento('teste-atendimento-4', 'teste-paciente-2', -10, 10, 'Online', 'CONCLUIDO'),
        atendimento('teste-atendimento-5', 'teste-paciente-2', 2, 10, 'Online', 'AGENDADO'),
        atendimento('teste-atendimento-6', 'teste-paciente-3', -5, 14, 'Clínica Bem Viver, sala 3', 'CONCLUIDO'),
        atendimento('teste-atendimento-7', 'teste-paciente-3', 0, 20, 'Online', 'AGENDADO'),
        atendimento('teste-atendimento-8', 'teste-paciente-3', 7, 14, 'Clínica Bem Viver, sala 3', 'AGENDADO'),
        atendimento('teste-atendimento-9', 'teste-paciente-4', -90, 9, 'Clínica Bem Viver, sala 3', 'CONCLUIDO'),
        atendimento('teste-atendimento-10', 'teste-paciente-4', -60, 9, 'Online', 'CANCELADO'),
    ];

    const dataDe = (atendimentoId) => atendimentos.find((item) => item.lookupId === atendimentoId).data;
    const pagamento = (lookupId, atendimentoId, valor, metodo, status) => {
        const { pacienteId, pacienteNome, data } = atendimentos.find((item) => item.lookupId === atendimentoId);
        return { lookupId, atendimentoId, atendimentoData: data, pacienteId, pacienteNome, valor, metodo, status, data };
    };

    const pagamentos = [
        pagamento('teste-pagamento-1', 'teste-atendimento-1', 180, 'PIX', 'PAGO'),
        pagamento('teste-pagamento-2', 'teste-atendimento-2', 180, 'PIX', 'PAGO'),
        pagamento('teste-pagamento-3', 'teste-atendimento-4', 150, 'CARTAO', 'PENDENTE'),
        pagamento('teste-pagamento-4', 'teste-atendimento-6', 200, 'ESPECIE', 'PAGO'),
        pagamento('teste-pagamento-5', 'teste-atendimento-9', 160, 'PIX', 'PAGO'),
    ];

    const prontuario = (lookupId, pacienteId, atendimentoId, descricao) => ({
        lookupId, pacienteId, descricao, dataRegistro: dataDe(atendimentoId),
    });

    const prontuarios = [
        prontuario('teste-prontuario-1', 'teste-paciente-1', 'teste-atendimento-1',
            'Primeira sessão. Relata ansiedade ligada à rotina de trabalho e dificuldade para dormir. Combinado registro diário do humor.'),
        prontuario('teste-prontuario-2', 'teste-paciente-1', 'teste-atendimento-2',
            'Trouxe o registro do humor. Percebe melhora no sono após exercícios de respiração. Seguiremos com técnicas de reestruturação.'),
        prontuario('teste-prontuario-3', 'teste-paciente-2', 'teste-atendimento-4',
            'Queixa de procrastinação e pressão com o TCC. Organizamos um plano semanal de estudos com metas pequenas.'),
        prontuario('teste-prontuario-4', 'teste-paciente-3', 'teste-atendimento-6',
            'Relata cansaço intenso pelos plantões. Trabalhamos limites e estratégias de descanso entre turnos.'),
    ];

    return {
        psicologo: { ...PSICOLOGO_TESTE },
        pacientes: PACIENTES.map((paciente) => ({ ...paciente, atualizadoEm: formatarDataHora(agora) })),
        atendimentos,
        pagamentos,
        prontuarios,
    };
};
