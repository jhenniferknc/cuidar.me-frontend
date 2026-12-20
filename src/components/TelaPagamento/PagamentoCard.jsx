import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faClock, faExclamationCircle, faLink, faDownload, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import './PagamentoCard.css';
import { formatarData, formatarValor, metodoPagamentoLabel } from '../../utils/formatacao';

const statusConfig = {
  PAGO: { label: 'Pago', icon: faCheckCircle, className: 'status-quitado' },
  PENDENTE: { label: 'Pendente', icon: faClock, className: 'status-pendente' },
  CANCELADO: { label: 'Cancelado', icon: faExclamationCircle, className: 'status-vencido' },
};

const PagamentoCard = ({ pagamento, onEditar, onExcluir }) => {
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
          <span className="payment-method">{metodoPagamentoLabel[pagamento.metodo] || pagamento.metodo}</span>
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
        <button className="action-button" onClick={() => onEditar(pagamento.lookupId)}>
          <FontAwesomeIcon icon={faEdit} />
          <span>Editar</span>
        </button>
        <button className="action-button action-button-excluir" onClick={() => onExcluir(pagamento.lookupId)}>
          <FontAwesomeIcon icon={faTrash} />
          <span>Excluir</span>
        </button>
      </div>
    </div>
  );
};

export default PagamentoCard;
