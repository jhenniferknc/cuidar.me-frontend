import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faClock, faExclamationCircle, faLink, faDownload } from '@fortawesome/free-solid-svg-icons';
import './PagamentoCard.css';

const statusConfig = {
  PAGO: { label: 'Pago', icon: faCheckCircle, className: 'status-quitado' },
  PENDENTE: { label: 'Pendente', icon: faClock, className: 'status-pendente' },
  CANCELADO: { label: 'Cancelado', icon: faExclamationCircle, className: 'status-vencido' },
};

const metodoLabel = {
  PIX: 'PIX',
  CARTAO: 'Cartão de Crédito',
  ESPECIE: 'Dinheiro',
};

const formatarValor = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatarData = (data) => {
  if (!data) return '-';
  return new Date(data).toLocaleDateString('pt-BR');
};

const PagamentoCard = ({ pagamento }) => {
  const currentStatus = statusConfig[pagamento.status] || statusConfig.PENDENTE;
  const dataPagamento = formatarData(pagamento.data);

  return (
    <div className="pagamento-card-item">
      <div className="info-section">
        <div className="main-info">
          <span className="patient-name">
            {pagamento.pacienteNome || `Pagamento de ${dataPagamento}`}
          </span>
          <span className={`status-badge ${currentStatus.className}`}>
            <FontAwesomeIcon icon={currentStatus.icon} />
            {currentStatus.label}
          </span>
        </div>
        <div className="secondary-info">
          <span className="payment-amount">{formatarValor(pagamento.valor)}</span>
          <span className="payment-method">{metodoLabel[pagamento.metodo] || pagamento.metodo}</span>
          {pagamento.pacienteNome && <span className="payment-method">{dataPagamento}</span>}
        </div>
      </div>
      <div className="actions-section">
        <button className="action-button">
          <FontAwesomeIcon icon={faLink} />
          <span>Link</span>
        </button>
        <button className="action-button">
          <FontAwesomeIcon icon={faDownload} />
          <span>Recibo</span>
        </button>
      </div>
    </div>
  );
};

export default PagamentoCard;
