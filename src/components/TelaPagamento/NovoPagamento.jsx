import { useEffect, useState } from 'react';
import './NovoPagamento.css';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { useNavigate } from 'react-router-dom';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';

const NovoPagamento = ({onClose, onPagamentoCriado}) => {
    const { avisarSucesso, avisarErro } = useAvisos();
    const navigate = useNavigate();

    const [quantia, setQuantia] = useState('');
    const [metodo, setMetodo] = useState('PIX');
    const [busca, setBusca] = useState("");
    const [pacientes, setPacientes] = useState([]);
    const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
    const [atendimentos, setAtendimentos] = useState([]);
    const [atendimentoId, setAtendimentoId] = useState('');

    useEffect(() => {
        const buscarPacientes = async () => {
            const psicologoId = obterPsicologoLogado().lookupId;

            try {
                const url = `/psicologos/pacientes/${psicologoId}`;
                const response = await api.get(url);
                setPacientes(response.data);
            } catch (error) {
                console.error('Erro ao buscar a lista de pacientes', error);
                avisarErro(ERRO_CARREGAR);
            }
        };
        buscarPacientes();
    }, [avisarErro]);

    const pacientesFiltrados = busca.length > 0 ? pacientes
        .filter(paciente => paciente.nome.toLowerCase().includes(busca.toLowerCase()))
        : [];

    useEffect(() => {
        setAtendimentoId('');
        setAtendimentos([]);
        if (!pacienteSelecionado) return;

        api.get(`/pacientes/atendimentos/${pacienteSelecionado.lookupId}`)
            .then(response => {
                const atendimentosValidos = response.data
                    .filter(atendimento => atendimento.status !== 'CANCELADO')
                    .sort((a, b) => new Date(b.data) - new Date(a.data));
                setAtendimentos(atendimentosValidos);
            })
            .catch(error => {
                console.error('Erro ao buscar as consultas do paciente', error);
                avisarErro('Não foi possível carregar as consultas do paciente.');
            });
    }, [pacienteSelecionado, avisarErro]);

    const handleSelecionarPaciente = (paciente) => {
        setPacienteSelecionado(paciente);
        setBusca(paciente.nome);
    };

    const formatarConsulta = (atendimento) => {
        const dataObj = new Date(atendimento.data);
        const data = dataObj.toLocaleDateString('pt-BR');
        const horario = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return `${data} às ${horario} - ${atendimento.localidade}`;
    };

    const dataHoraLocal = () => {
        const agora = new Date();
        const doisDigitos = (n) => String(n).padStart(2, '0');
        return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
            + `T${doisDigitos(agora.getHours())}:${doisDigitos(agora.getMinutes())}:${doisDigitos(agora.getSeconds())}`;
    };

    const handleCriarPagamento = async (event) => {
        event.preventDefault();
        if (!pacienteSelecionado) {
            avisarErro("Por favor, selecione um paciente da lista");
            return;
        }

        if (!atendimentoId) {
            avisarErro("Por favor, selecione a consulta referente ao pagamento");
            return;
        }

        const valor = parseFloat(quantia.replace(',', '.'));
        if (Number.isNaN(valor) || valor <= 0) {
            avisarErro("Informe um valor válido");
            return;
        }

        const novoPagamento = {
            valor,
            metodo,
            data: dataHoraLocal(),
            status: 'PAGO'
        };

        const atendimento = atendimentos.find(a => a.lookupId === atendimentoId);

        try {
            const response = await api.post(`/atendimentos/cadastrar-pagamento/${atendimentoId}`, novoPagamento);

            if (atendimento && atendimento.status !== 'AGENDADO') {
                try {
                    await api.patch(`/atendimentos/atualizar/${atendimentoId}`, {
                        data: atendimento.data,
                        localidade: atendimento.localidade,
                        status: atendimento.status,
                    });
                } catch (error) {
                    console.error("Erro ao restaurar o status da consulta: ", error);
                }
            }

            avisarSucesso("Pagamento realizado com sucesso!");

            if(onPagamentoCriado){
                onPagamentoCriado(response.data);
            }

            if(onClose){
                onClose();
            } else {
                navigate('/pagamentos');
            }
        } catch (error) {
            console.error("Erro ao registrar pagamento: ", error);
            avisarErro("Não foi possível realizar o pagamento. Verifique os dados e tente novamente.");
        }
    };

    return (
        <div className="novo-pagamento-container">
            <div className="pagamento-form-card">
                <h2 className="card-titulo">Novo Pagamento</h2>
                <form onSubmit={handleCriarPagamento}>
                    <div className="form-group">
                        <label htmlFor="paciente-nome">Paciente</label>
                        <input
                            id="paciente-nome"
                            type="text"
                            placeholder="Digite para buscar um paciente..."
                            value={busca}
                            autoComplete="off"
                            onChange={(e) => {
                                setBusca(e.target.value);
                                setPacienteSelecionado(null);
                            }}
                            required
                        />
                        {pacientesFiltrados.length > 0 && !pacienteSelecionado && (
                            <div className="resultados-busca">
                                {pacientesFiltrados.map(paciente => (
                                    <div
                                        key={paciente.lookupId}
                                        className="resultado-item"
                                        onClick={() => handleSelecionarPaciente(paciente)}
                                    >
                                        {paciente.nome}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {pacienteSelecionado && (
                        <div className="form-group">
                            <label htmlFor="atendimento">Consulta</label>
                            <div className="select-wrapper">
                                <select
                                    id="atendimento"
                                    value={atendimentoId}
                                    onChange={(e) => setAtendimentoId(e.target.value)}
                                    required
                                >
                                    <option value="">
                                        {atendimentos.length > 0 ? 'Selecione a consulta' : 'Nenhuma consulta encontrada para este paciente'}
                                    </option>
                                    {atendimentos.map(atendimento => (
                                        <option key={atendimento.lookupId} value={atendimento.lookupId}>
                                            {formatarConsulta(atendimento)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="quantia">Valor (R$)</label>
                            <input
                                id="quantia"
                                type="text"
                                placeholder="0,00"
                                value={quantia}
                                onChange={(e) => setQuantia(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="metodo">Método</label>
                            <div className="select-wrapper">
                                <select
                                    id="metodo"
                                    value={metodo}
                                    onChange={(e) => setMetodo(e.target.value)}
                                    required
                                >
                                    <option value="PIX">PIX</option>
                                    <option value="CARTAO">Cartão de Crédito</option>
                                    <option value="ESPECIE">Dinheiro</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="submit-button">
                        Gerar Pagamento
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NovoPagamento;