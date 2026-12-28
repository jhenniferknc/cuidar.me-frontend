import { criarDadosIniciais, formatarDataHora } from './dados';

export const CHAVE_BANCO_TESTE = 'cuidarme-modo-teste';

export const carregarBanco = () => {
    const salvo = localStorage.getItem(CHAVE_BANCO_TESTE);
    return salvo ? JSON.parse(salvo) : null;
};

export const salvarBanco = (banco) => {
    localStorage.setItem(CHAVE_BANCO_TESTE, JSON.stringify(banco));
};

export const restaurarBanco = (agora = new Date()) => {
    const banco = criarDadosIniciais(agora);
    salvarBanco(banco);
    return banco;
};

export const apagarBanco = () => {
    localStorage.removeItem(CHAVE_BANCO_TESTE);
};

class ErroTeste extends Error {
    constructor(status, mensagem) {
        super(mensagem);
        this.status = status;
    }
}

class Resposta {
    constructor(status, dados) {
        this.status = status;
        this.dados = dados;
    }
}

let sequencia = 0;
const novoId = (tipo) => {
    sequencia += 1;
    return `teste-${tipo}-${Date.now().toString(36)}${sequencia}`;
};

const agoraFormatado = () => formatarDataHora(new Date());

const encontrar = (lista, lookupId, nome) => {
    const item = lista.find((registro) => registro.lookupId === lookupId);
    if (!item) throw new ErroTeste(404, `${nome} não encontrado.`);
    return item;
};

const semIndefinidos = (objeto = {}) =>
    Object.fromEntries(Object.entries(objeto).filter(([, valor]) => valor !== undefined));

const prontuarioResposta = ({ pacienteId, ...prontuario }) => ({ ...prontuario, pacienteIdDTO: { lookupId: pacienteId } });

const pacienteResposta = (banco, paciente) => ({
    ...paciente,
    prontuarios: banco.prontuarios
        .filter((prontuario) => prontuario.pacienteId === paciente.lookupId)
        .map(prontuarioResposta),
});

const psicologoResposta = (banco) => ({
    ...banco.psicologo,
    token: 'modo-teste',
    expiraEm: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    modoTeste: true,
});

const atualizarNomeNosVinculos = (banco, paciente) => {
    [...banco.atendimentos, ...banco.pagamentos]
        .filter((registro) => registro.pacienteId === paciente.lookupId)
        .forEach((registro) => { registro.pacienteNome = paciente.nome; });
};

const rotas = [
    ['post', /^\/psicologos\/(login|cadastrar)$/, (banco) => psicologoResposta(banco)],
    ['patch', /^\/psicologos\/atualizar\/([^/]+)$/, (banco, _, corpo) => {
        banco.psicologo = { ...banco.psicologo, ...semIndefinidos({ nome: corpo.nome, email: corpo.email }) };
        return psicologoResposta(banco);
    }],
    ['get', /^\/psicologos\/pacientes\/([^/]+)$/, (banco) => banco.pacientes.map((paciente) => pacienteResposta(banco, paciente))],
    ['get', /^\/psicologos\/atendimentos\/([^/]+)$/, (banco) => banco.atendimentos],
    ['get', /^\/psicologos\/pagamentos\/([^/]+)$/, (banco) => banco.pagamentos],
    ['post', /^\/psicologos\/cadastrar-pacientes\/([^/]+)$/, (banco, _, corpo) => {
        const paciente = { ...corpo, lookupId: novoId('paciente'), atualizadoEm: agoraFormatado() };
        banco.pacientes.push(paciente);
        return new Resposta(201, pacienteResposta(banco, paciente));
    }],
    ['get', /^\/pacientes\/buscar\/([^/]+)$/, (banco, [id]) => pacienteResposta(banco, encontrar(banco.pacientes, id, 'Paciente'))],
    ['patch', /^\/pacientes\/atualizar\/([^/]+)$/, (banco, [id], corpo) => {
        const paciente = encontrar(banco.pacientes, id, 'Paciente');
        Object.assign(paciente, semIndefinidos(corpo), { lookupId: id, atualizadoEm: agoraFormatado() });
        atualizarNomeNosVinculos(banco, paciente);
        return pacienteResposta(banco, paciente);
    }],
    ['delete', /^\/pacientes\/remover\/([^/]+)$/, (banco, [id]) => {
        encontrar(banco.pacientes, id, 'Paciente');
        banco.pacientes = banco.pacientes.filter((paciente) => paciente.lookupId !== id);
        banco.atendimentos = banco.atendimentos.filter((registro) => registro.pacienteId !== id);
        banco.pagamentos = banco.pagamentos.filter((registro) => registro.pacienteId !== id);
        banco.prontuarios = banco.prontuarios.filter((registro) => registro.pacienteId !== id);
        return new Resposta(204, '');
    }],
    ['get', /^\/pacientes\/atendimentos\/([^/]+)$/, (banco, [id]) =>
        banco.atendimentos.filter((atendimento) => atendimento.pacienteId === id)],
    ['post', /^\/pacientes\/cadastrar-atendimentos\/([^/]+)$/, (banco, [id], corpo) => {
        const paciente = encontrar(banco.pacientes, id, 'Paciente');
        const existente = corpo.lookupId && banco.atendimentos.find((registro) => registro.lookupId === corpo.lookupId);
        if (existente) {
            if (existente.pacienteId !== id) throw new ErroTeste(409, 'Já existe um atendimento com esse ID.');
            return existente;
        }
        const atendimento = {
            lookupId: corpo.lookupId || novoId('atendimento'),
            data: corpo.data,
            localidade: corpo.localidade,
            status: corpo.status || 'AGENDADO',
            pacienteId: id,
            pacienteNome: paciente.nome,
            atualizadoEm: agoraFormatado(),
        };
        banco.atendimentos.push(atendimento);
        return new Resposta(201, atendimento);
    }],
    ['patch', /^\/atendimentos\/atualizar\/([^/]+)$/, (banco, [id], corpo) => {
        const atendimento = encontrar(banco.atendimentos, id, 'Atendimento');
        Object.assign(atendimento, semIndefinidos({ data: corpo.data, localidade: corpo.localidade, status: corpo.status }), { atualizadoEm: agoraFormatado() });
        return atendimento;
    }],
    ['patch', /^\/atendimentos\/remarcar\/([^/]+)$/, (banco, [id], corpo) => {
        const atendimento = encontrar(banco.atendimentos, id, 'Atendimento');
        if (['CANCELADO', 'CONCLUIDO'].includes(atendimento.status)) {
            throw new ErroTeste(400, 'Não é possível remarcar esse atendimento.');
        }
        Object.assign(atendimento, { data: corpo.data, localidade: corpo.localidade, status: 'REMARCADO', atualizadoEm: agoraFormatado() });
        return atendimento;
    }],
    ['patch', /^\/atendimentos\/cancelar\/([^/]+)$/, (banco, [id]) => {
        const atendimento = encontrar(banco.atendimentos, id, 'Atendimento');
        if (atendimento.status === 'CONCLUIDO') throw new ErroTeste(400, 'Não é possível cancelar um atendimento concluído.');
        Object.assign(atendimento, { status: 'CANCELADO', atualizadoEm: agoraFormatado() });
        return atendimento;
    }],
    ['post', /^\/atendimentos\/cadastrar-pagamento\/([^/]+)$/, (banco, [id], corpo) => {
        const atendimento = encontrar(banco.atendimentos, id, 'Atendimento');
        const pagamento = {
            lookupId: novoId('pagamento'),
            valor: Number(corpo.valor),
            data: corpo.data || agoraFormatado(),
            metodo: corpo.metodo,
            status: corpo.status || 'PENDENTE',
            pacienteId: atendimento.pacienteId,
            pacienteNome: atendimento.pacienteNome,
            atendimentoId: atendimento.lookupId,
            atendimentoData: atendimento.data,
        };
        banco.pagamentos.push(pagamento);
        return new Resposta(201, pagamento);
    }],
    ['patch', /^\/pagamentos\/atualizar\/([^/]+)$/, (banco, [id], corpo) => {
        const pagamento = encontrar(banco.pagamentos, id, 'Pagamento');
        Object.assign(pagamento, semIndefinidos({ valor: corpo.valor === undefined ? undefined : Number(corpo.valor), data: corpo.data, metodo: corpo.metodo, status: corpo.status }));
        return pagamento;
    }],
    ['delete', /^\/pagamentos\/remover\/([^/]+)$/, (banco, [id]) => {
        encontrar(banco.pagamentos, id, 'Pagamento');
        banco.pagamentos = banco.pagamentos.filter((pagamento) => pagamento.lookupId !== id);
        return new Resposta(204, '');
    }],
    ['post', /^\/pacientes\/cadastrar-prontuarios\/([^/]+)$/, (banco, [id], corpo) => {
        encontrar(banco.pacientes, id, 'Paciente');
        const prontuario = { lookupId: novoId('prontuario'), pacienteId: id, descricao: corpo.descricao, dataRegistro: corpo.dataRegistro || agoraFormatado() };
        banco.prontuarios.push(prontuario);
        return new Resposta(201, prontuarioResposta(prontuario));
    }],
    ['get', /^\/prontuarios\/buscar\/([^/]+)$/, (banco, [id]) => prontuarioResposta(encontrar(banco.prontuarios, id, 'Prontuário'))],
    ['patch', /^\/prontuarios\/atualizar\/([^/]+)$/, (banco, [id], corpo) => {
        const prontuario = encontrar(banco.prontuarios, id, 'Prontuário');
        Object.assign(prontuario, semIndefinidos({ descricao: corpo.descricao, dataRegistro: corpo.dataRegistro }));
        return prontuarioResposta(prontuario);
    }],
    ['delete', /^\/prontuarios\/remover\/([^/]+)$/, (banco, [id]) => {
        encontrar(banco.prontuarios, id, 'Prontuário');
        banco.prontuarios = banco.prontuarios.filter((prontuario) => prontuario.lookupId !== id);
        return new Resposta(204, '');
    }],
];

const copiar = (valor) => (valor === undefined ? valor : JSON.parse(JSON.stringify(valor)));

export const responderTeste = ({ metodo, caminho, corpo }) => {
    const banco = carregarBanco() || restaurarBanco();
    const rota = rotas.find(([verbo, padrao]) => verbo === metodo && padrao.test(caminho));
    if (!rota) return { status: 404, dados: { message: `Rota não disponível no modo teste: ${metodo.toUpperCase()} ${caminho}` } };

    const [, padrao, tratar] = rota;
    try {
        const resultado = tratar(banco, caminho.match(padrao).slice(1), corpo || {});
        salvarBanco(banco);
        const resposta = resultado instanceof Resposta ? resultado : new Resposta(200, resultado);
        return { status: resposta.status, dados: copiar(resposta.dados) };
    } catch (erro) {
        if (erro instanceof ErroTeste) return { status: erro.status, dados: { message: erro.message } };
        throw erro;
    }
};
