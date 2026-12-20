import './ReciboPagamento.css';
import { formatarData, formatarDataCompleta, formatarHorario, formatarValor, metodoPagamentoLabel } from '../../utils/formatacao';

const ReciboPagamento = ({ ref, pagamento, psicologo }) => {
    const numero = String(pagamento.lookupId || '').slice(0, 8).toUpperCase();

    return (
        <div ref={ref} className="recibo-documento">
            <header className="recibo-cabecalho">
                <span className="recibo-marca">Cuidar.me</span>
                <span className="recibo-numero">Recibo nº {numero}</span>
            </header>

            <h1 className="recibo-titulo">Recibo de Pagamento</h1>
            <p className="recibo-valor">{formatarValor(pagamento.valor)}</p>

            <p className="recibo-texto">
                Recebi de {pagamento.pacienteNome ? <strong>{pagamento.pacienteNome}</strong> : <span className="recibo-em-branco" />} a importância de <strong>{formatarValor(pagamento.valor)}</strong>,
                referente a atendimento psicológico, paga via {metodoPagamentoLabel[pagamento.metodo] || pagamento.metodo}
                {' '}em {formatarData(pagamento.data)} às {formatarHorario(pagamento.data)}.
            </p>

            <p className="recibo-texto">Para clareza, firmo o presente recibo.</p>

            <p className="recibo-data">{formatarDataCompleta(new Date())}</p>

            <div className="recibo-assinatura">
                <span className="recibo-linha" />
                <strong>{psicologo?.nome}</strong>
                <span>Psicólogo(a)</span>
                <span>{psicologo?.email}</span>
            </div>
        </div>
    );
};

export default ReciboPagamento;
