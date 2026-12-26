import { useState } from 'react';
import './NovoPagamento.css';
import { useAvisos } from '../Avisos/Avisos';
import { DICA_VALOR, lerValorEmReais } from '../../utils/pagamento';

const EditarPagamento = ({ pagamento, onSalvar, onCancelar }) => {
    const { avisarErro } = useAvisos();
    const [quantia, setQuantia] = useState(String(pagamento.valor ?? '').replace('.', ','));
    const [metodo, setMetodo] = useState(pagamento.metodo || 'PIX');
    const [status, setStatus] = useState(pagamento.status || 'PAGO');

    const handleSubmit = (event) => {
        event.preventDefault();

        const { valor, erro } = lerValorEmReais(quantia);
        if (erro) {
            avisarErro(erro);
            return;
        }

        onSalvar(pagamento.lookupId, {
            valor,
            metodo,
            status,
            data: pagamento.data,
        });
    };

    return (
        <div className="pagamento-form-card">
            <h2 className="card-titulo">Editar Pagamento</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor={`quantia-${pagamento.lookupId}`}>Valor (R$)</label>
                        <input
                            id={`quantia-${pagamento.lookupId}`}
                            type="text"
                            inputMode="numeric"
                            placeholder="0"
                            aria-describedby={`quantia-dica-${pagamento.lookupId}`}
                            value={quantia}
                            onChange={(e) => setQuantia(e.target.value)}
                            required
                        />
                        <small id={`quantia-dica-${pagamento.lookupId}`} className="dica-campo">{DICA_VALOR}</small>
                    </div>
                    <div className="form-group">
                        <label htmlFor={`metodo-${pagamento.lookupId}`}>Método</label>
                        <div className="select-wrapper">
                            <select
                                id={`metodo-${pagamento.lookupId}`}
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

                <div className="form-group">
                    <label htmlFor={`status-${pagamento.lookupId}`}>Status</label>
                    <div className="select-wrapper">
                        <select
                            id={`status-${pagamento.lookupId}`}
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            required
                        >
                            <option value="PAGO">Pago</option>
                            <option value="PENDENTE">Pendente</option>
                            <option value="CANCELADO">Cancelado</option>
                        </select>
                    </div>
                </div>

                <button type="submit" className="submit-button">
                    Salvar Alterações
                </button>
                <button type="button" className="submit-button botao-cancelar-edicao" onClick={onCancelar}>
                    Cancelar
                </button>
            </form>
        </div>
    );
};

export default EditarPagamento;
