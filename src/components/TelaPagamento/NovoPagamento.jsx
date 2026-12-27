import { useEffect, useState } from 'react';
import './NovoPagamento.css';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { useAvisos } from '../Avisos/Avisos';
import { DICA_VALOR, lerValorEmReais } from '../../utils/pagamento';
import BuscaPaciente from '../BuscaPaciente/BuscaPaciente';

const NovoPagamento = ({onClose, onPagamentoCriado}) => {
    const { avisarSucesso, avisarErro } = useAvisos();
    const navigate = useNavigate();

    const [quantia, setQuantia] = useState('');
    const [metodo, setMetodo] = useState('PIX');
    const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
    const [atendimentos, setAtendimentos] = useState([]);
    const [atendimentoId, setAtendimentoId] = useState('');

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

        const { valor, erro } = lerValorEmReais(quantia);
        if (erro) {
            avisarErro(erro);
            return;
        }

        const novoPagamento = {
            valor,
            metodo,
            data: dataHoraLocal(),
            status: 'PAGO'
        };

        try {
            const response = await api.post(`/atendimentos/cadastrar-pagamento/${atendimentoId}`, novoPagamento);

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
            if (error.response?.status === 409) {
                avisarErro("Esta consulta já tem um pagamento registrado.");
            } else {
                avisarErro("Não foi possível realizar o pagamento. Verifique os dados e tente novamente.");
            }
        }
    };

    return (
        <div className="novo-pagamento-container">
            <div className="pagamento-form-card">
                <h2 className="card-titulo">Novo Pagamento</h2>
                <form onSubmit={handleCriarPagamento}>
                    <BuscaPaciente
                        id="paciente-nome"
                        rotulo="Paciente"
                        selecionadoId={pacienteSelecionado?.lookupId ?? null}
                        onSelecionar={setPacienteSelecionado}
                    />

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
                                inputMode="numeric"
                                placeholder="0"
                                aria-describedby="quantia-dica"
                                value={quantia}
                                onChange={(e) => setQuantia(e.target.value)}
                                required
                            />
                            <small id="quantia-dica" className="dica-campo">{DICA_VALOR}</small>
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

                    <div className="form-acoes">
                        <button type="button" className="submit-button botao-cancelar-edicao" onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className="submit-button">
                            Gerar Pagamento
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NovoPagamento;