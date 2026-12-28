import { carregarBanco, responderTeste, restaurarBanco } from './servidor';
import { completarCpf, criarDadosIniciais } from './dados';
import { cpfValido } from '../../utils/paciente';
import { proximasConsultas } from '../../utils/atendimentos';

const agora = new Date(2026, 11, 28, 8, 0, 0);
const pedir = (metodo, caminho, corpo) => responderTeste({ metodo, caminho, corpo });

beforeEach(() => {
    restaurarBanco(agora);
});

afterEach(() => {
    localStorage.clear();
});

test('começa com a psicóloga Jhennifer Kelly e pelo menos 3 pacientes', () => {
    const { dados: sessao } = pedir('post', '/psicologos/login', {});
    const { dados: pacientes } = pedir('get', `/psicologos/pacientes/${sessao.lookupId}`);

    expect(sessao.nome).toBe('Jhennifer Kelly');
    expect(sessao.modoTeste).toBe(true);
    expect(pacientes.length).toBeGreaterThanOrEqual(3);
});

test('gera CPFs válidos para os pacientes de teste', () => {
    expect(completarCpf('529982247')).toBe('52998224725');
    criarDadosIniciais(agora).pacientes.forEach((paciente) => expect(cpfValido(paciente.cpf)).toBe(true));
});

test('marca consultas para hoje e para os próximos dias', () => {
    const { atendimentos } = criarDadosIniciais(agora);
    const hoje = atendimentos.filter((atendimento) => atendimento.data.startsWith('2026-12-28'));

    expect(hoje.length).toBeGreaterThan(0);
    expect(proximasConsultas(atendimentos, agora).length).toBeGreaterThanOrEqual(3);
});

test('cadastra paciente e guarda no navegador', () => {
    const { status, dados } = pedir('post', '/psicologos/cadastrar-pacientes/teste-psicologo', { nome: 'Novo Paciente' });

    expect(status).toBe(201);
    expect(carregarBanco().pacientes.some((paciente) => paciente.lookupId === dados.lookupId)).toBe(true);
});

test('remove o paciente junto com consultas, pagamentos e prontuários', () => {
    pedir('delete', '/pacientes/remover/teste-paciente-1');
    const banco = carregarBanco();

    expect(banco.pacientes.some((paciente) => paciente.lookupId === 'teste-paciente-1')).toBe(false);
    expect(banco.atendimentos.some((registro) => registro.pacienteId === 'teste-paciente-1')).toBe(false);
    expect(banco.pagamentos.some((registro) => registro.pacienteId === 'teste-paciente-1')).toBe(false);
    expect(banco.prontuarios.some((registro) => registro.pacienteId === 'teste-paciente-1')).toBe(false);
});

test('remarca consulta agendada e recusa remarcar consulta concluída', () => {
    const remarcada = pedir('patch', '/atendimentos/remarcar/teste-atendimento-3', { data: '2026-12-30T10:00:00', localidade: 'Online' });
    const concluida = pedir('patch', '/atendimentos/remarcar/teste-atendimento-1', { data: '2026-12-30T10:00:00', localidade: 'Online' });

    expect(remarcada.dados.status).toBe('REMARCADO');
    expect(concluida.status).toBe(400);
});

test('registra pagamento ligado à consulta e ao paciente', () => {
    const { status, dados } = pedir('post', '/atendimentos/cadastrar-pagamento/teste-atendimento-3', { valor: 180, metodo: 'PIX', status: 'PAGO' });

    expect(status).toBe(201);
    expect(dados).toMatchObject({ valor: 180, pacienteId: 'teste-paciente-1', pacienteNome: 'Mariana Albuquerque', atendimentoId: 'teste-atendimento-3' });
});

test('mostra os prontuários dentro do paciente', () => {
    const { dados } = pedir('get', '/pacientes/buscar/teste-paciente-1');

    expect(dados.prontuarios).toHaveLength(2);
    expect(dados.prontuarios[0].pacienteIdDTO).toEqual({ lookupId: 'teste-paciente-1' });
});

test('responde 404 para registro inexistente', () => {
    expect(pedir('get', '/pacientes/buscar/nao-existe').status).toBe(404);
});
