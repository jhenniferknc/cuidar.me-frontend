import { Fragment, useCallback, useState } from 'react';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './Pagamento.css'; 
import { faCreditCard } from '@fortawesome/free-regular-svg-icons';
import { faSearch, faPlus } from '@fortawesome/free-solid-svg-icons';
import PagamentoCard from './PagamentoCard';
import NovoPagamento from './NovoPagamento';
import EditarPagamento from './EditarPagamento';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';
import MensagemLista from '../MensagemLista/MensagemLista';

const Pagamento = () => {
    const { avisarSucesso, avisarErro, confirmar } = useAvisos();
    const [pagamentos, setPagamentos] = useState([]);
    const [pacientes, setPacientes] = useState([]);
    const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
    const [busca, setBusca] = useState("");
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editandoPagamentoId, setEditandoPagamentoId] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [falhou, setFalhou] = useState(false);

    const buscarPagamentos = useCallback(async () => {
        try {
            const psicologo = obterPsicologoLogado();
            const response = await api.get(`/psicologos/pagamentos/${psicologo.lookupId}`);
            setPagamentos(response.data);
            setFalhou(false);
        } catch (error) {
            console.error('Erro ao buscar a lista de pagamentos', error);
            setFalhou(true);
            avisarErro(ERRO_CARREGAR);
        } finally {
            setCarregando(false);
        }
    }, [avisarErro]);

    useEffect(() => {
        buscarPagamentos();
    }, [buscarPagamentos]);

    useEffect(() => {
        const buscarPacientes = async () => {
            const psicologo = obterPsicologoLogado();

            try {
                const response = await api.get(`/psicologos/pacientes/${psicologo.lookupId}`);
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

    const handleSelecionarPaciente = (paciente) => {
        setPacienteSelecionado(paciente);
        setBusca(paciente.nome);
    };

    const handleExcluirPagamento = async (pagamentoId) => {
        const confirmou = await confirmar({
            mensagem: 'Tem certeza que deseja excluir este pagamento?',
            textoConfirmar: 'Excluir',
            perigo: true,
        });
        if (!confirmou) return;

        try {
            await api.delete(`/pagamentos/remover/${pagamentoId}`);
            setPagamentos(pagamentosAtuais => pagamentosAtuais.filter(pagamento => pagamento.lookupId !== pagamentoId));
            avisarSucesso('Pagamento excluído com sucesso!');
        } catch (error) {
            console.error('Erro ao excluir pagamento', error);
            avisarErro('Não foi possível excluir o pagamento.');
        }
    };

    const handleSalvarEdicao = async (pagamentoId, dados) => {
        try {
            const response = await api.patch(`/pagamentos/atualizar/${pagamentoId}`, dados);
            setPagamentos(pagamentosAtuais => pagamentosAtuais.map(pagamento =>
                pagamento.lookupId === pagamentoId ? response.data : pagamento
            ));
            setEditandoPagamentoId(null);
            avisarSucesso('Pagamento atualizado com sucesso!');
        } catch (error) {
            console.error('Erro ao atualizar pagamento', error);
            avisarErro('Não foi possível atualizar o pagamento.');
        }
    };

    const handlePagamentoCriado = () => {
        buscarPagamentos();
        setIsFormVisible(false);
    }

    return (
        <div className="pagamento-container">
            <div className="pagamento-card">
                <h1 className="pagamento-titulo">
                    <FontAwesomeIcon icon={faCreditCard} /> Controle de Pagamentos
                </h1>
                <div className="action-bar">
                    <div className="search-wrapper">
                        <FontAwesomeIcon icon={faSearch} className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Buscar paciente"
                            value={busca}
                            onChange={(e) => {
                            setBusca(e.target.value);
                                if (pacienteSelecionado) {
                                    setPacienteSelecionado(null);
                                }
                            }}
                            required
                        />
                    </div>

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
                     <button className="btn-novo-pagamento" onClick={() => setIsFormVisible(true)}>
                        <FontAwesomeIcon icon={faPlus} /> Novo pagamento
                    </button>
                </div>

                {isFormVisible && <NovoPagamento onClose={() => setIsFormVisible(false)} onPagamentoCriado={handlePagamentoCriado} />}
                {carregando && <MensagemLista>Carregando pagamentos...</MensagemLista>}
                {!carregando && falhou && <MensagemLista>Não foi possível carregar os pagamentos.</MensagemLista>}
                {!carregando && !falhou && pagamentos.length === 0 && (
                    <MensagemLista>Nenhum pagamento registrado. Use o botão "Novo pagamento" para registrar o primeiro.</MensagemLista>
                )}
                <div className="pagamento-list">
                    {pagamentos.map((pagamento) => (
                        <Fragment key={pagamento.lookupId}>
                            <PagamentoCard
                                pagamento={pagamento}
                                onEditar={setEditandoPagamentoId}
                                onExcluir={handleExcluirPagamento}
                            />
                            {editandoPagamentoId === pagamento.lookupId && (
                                <EditarPagamento
                                    pagamento={pagamento}
                                    onSalvar={handleSalvarEdicao}
                                    onCancelar={() => setEditandoPagamentoId(null)}
                                />
                            )}
                        </Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Pagamento;  