import { fireEvent, screen } from '@testing-library/react';
import EditarPagamento from './EditarPagamento';
import { preencher, renderizarTela } from '../../testes/ajudantes';

const pagamento = { lookupId: 'pg1', valor: 150, metodo: 'PIX', status: 'PENDENTE', data: '2026-12-02T10:30:00' };

const renderizar = () => {
    const aoSalvar = jest.fn();
    renderizarTela(<EditarPagamento pagamento={pagamento} onSalvar={aoSalvar} onCancelar={jest.fn()} />);
    return aoSalvar;
};

const salvar = () => fireEvent.submit(document.getElementById('quantia-pg1').closest('form'));

test('mostra o valor atual em reais inteiros', () => {
    renderizar();

    expect(document.getElementById('quantia-pg1')).toHaveValue('150');
});

test('salva o novo valor inteiro mantendo a data', () => {
    const aoSalvar = renderizar();
    preencher('quantia-pg1', '180');
    preencher('status-pg1', 'PAGO');
    salvar();

    expect(aoSalvar).toHaveBeenCalledWith('pg1', {
        valor: 180,
        metodo: 'PIX',
        status: 'PAGO',
        data: '2026-12-02T10:30:00',
    });
});

test('recusa valor com centavos', async () => {
    const aoSalvar = renderizar();
    preencher('quantia-pg1', '180,90');
    salvar();

    expect(await screen.findByText('Informe o valor em reais inteiros, sem centavos.')).toBeInTheDocument();
    expect(aoSalvar).not.toHaveBeenCalled();
});
