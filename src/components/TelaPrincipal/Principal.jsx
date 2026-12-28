import './Principal.css';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCalendarDay, faUserCheck, faUserFriends, faWallet } from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { agruparPorPaciente, consultasDoDia, pacienteEstaAtivo, proximasConsultas } from '../../utils/atendimentos';
import { formatarData, formatarHorario, formatarValor, metodoPagamentoLabel } from '../../utils/formatacao';
import { recebidoNoMes } from '../../utils/pagamento';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';
import Pagina from '../Pagina/Pagina';

const LIMITE_ITENS = 5;

const STATUS_PAGAMENTO = {
  PAGO: { rotulo: 'Pago', classe: 'pago' },
  PENDENTE: { rotulo: 'Pendente', classe: 'pendente' },
  CANCELADO: { rotulo: 'Cancelado', classe: 'cancelado' },
};

const diaDoMes = (data) => String(new Date(data).getDate()).padStart(2, '0');

const mesAbreviado = (data) => new Date(data).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');

const Principal = () => {
  const psicologo = obterPsicologoLogado();
  const { avisarErro } = useAvisos();
  const [consultas, setConsultas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [atendimentos, setAtendimentos] = useState([]);
  const [pagamentos, setPagamentos] = useState([]);
  const [carregando, setCarregando] = useState({ atendimentos: true, pacientes: true, pagamentos: true });

  useEffect(() => {
    const concluir = (chave) => setCarregando(atual => ({ ...atual, [chave]: false }));

    api.get(`/psicologos/atendimentos/${psicologo.lookupId}`)
      .then(response => {
        setAtendimentos(response.data);
        setConsultas(proximasConsultas(response.data).slice(0, LIMITE_ITENS));
      })
      .catch(error => {
        console.error('Erro ao buscar próximas consultas:', error);
        avisarErro(ERRO_CARREGAR);
      })
      .finally(() => concluir('atendimentos'));

    api.get(`/psicologos/pacientes/${psicologo.lookupId}`)
      .then(response => {
        setPacientes(response.data);
      })
      .catch(error => {
        console.error('Erro ao buscar pacientes:', error);
        avisarErro(ERRO_CARREGAR);
      })
      .finally(() => concluir('pacientes'));

    api.get(`/psicologos/pagamentos/${psicologo.lookupId}`)
      .then(response => {
        setPagamentos(response.data);
      })
      .catch(error => {
        console.error('Erro ao buscar pagamentos:', error);
        avisarErro(ERRO_CARREGAR);
      })
      .finally(() => concluir('pagamentos'));
  }, [psicologo.lookupId, avisarErro]);

  const atendimentosPorPaciente = agruparPorPaciente(atendimentos);
  const totalAtivos = pacientes
    .filter(paciente => pacienteEstaAtivo(atendimentosPorPaciente[paciente.lookupId] || []))
    .length;
  const pagamentosRecentes = [...pagamentos]
    .sort((a, b) => new Date(b.data) - new Date(a.data))
    .slice(0, LIMITE_ITENS);

  const resumo = [
    { rotulo: 'Pacientes cadastrados', valor: pacientes.length, icone: faUserFriends, carregando: carregando.pacientes },
    { rotulo: 'Pacientes ativos', valor: totalAtivos, icone: faUserCheck, carregando: carregando.pacientes || carregando.atendimentos },
    { rotulo: 'Consultas hoje', valor: consultasDoDia(atendimentos).length, icone: faCalendarDay, carregando: carregando.atendimentos },
    { rotulo: 'Recebido no mês', valor: formatarValor(recebidoNoMes(pagamentos)), icone: faWallet, carregando: carregando.pagamentos },
  ];

  return (
    <Pagina
      className="principal"
      titulo={`Bem-vindo(a), ${psicologo.nome.split(" ")[0]}!`}
      subtitulo="Veja suas informações e atividades."
    >
      <section className="principal-resumo" aria-label="Resumo">
        {resumo.map(({ rotulo, valor, icone, carregando: aguardando }) => (
          <div className="principal-indicador" key={rotulo}>
            <span className="principal-indicador-icone">
              <FontAwesomeIcon icon={icone} />
            </span>
            <div>
              <strong className="principal-indicador-valor">{aguardando ? '…' : valor}</strong>
              <span className="principal-indicador-rotulo">{rotulo}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="principal-paineis">
        <section className="principal-painel">
          <header className="principal-painel-cabecalho">
            <h2>Próximas consultas</h2>
            <NavLink to="/agenda" className="principal-painel-link">
              Ver agenda <FontAwesomeIcon icon={faArrowRight} />
            </NavLink>
          </header>
          {consultas.length > 0 ? (
            <ul className="principal-lista">
              {consultas.map(consulta => (
                <li className="principal-consulta" key={consulta.lookupId}>
                  <span className="principal-data">
                    <span className="principal-data-dia">{diaDoMes(consulta.data)}</span>
                    <span className="principal-data-mes">{mesAbreviado(consulta.data)}</span>
                  </span>
                  <span className="principal-item-texto">
                    <span className="principal-item-titulo">{consulta.pacienteNome}</span>
                    <span className="principal-item-detalhe">{consulta.localidade === 'Online' ? 'Online' : `Presencial · ${consulta.localidade}`}</span>
                  </span>
                  <span className="principal-horario">{formatarHorario(consulta.data)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="principal-vazio">{carregando.atendimentos ? 'Carregando consultas...' : 'Nenhuma consulta agendada.'}</p>
          )}
        </section>

        <section className="principal-painel">
          <header className="principal-painel-cabecalho">
            <h2>Últimos pagamentos</h2>
            <NavLink to="/pagamentos" className="principal-painel-link">
              Ver todos <FontAwesomeIcon icon={faArrowRight} />
            </NavLink>
          </header>
          {pagamentosRecentes.length > 0 ? (
            <ul className="principal-lista">
              {pagamentosRecentes.map(pagamento => {
                const status = STATUS_PAGAMENTO[pagamento.status] || STATUS_PAGAMENTO.PENDENTE;
                return (
                  <li className="principal-pagamento" key={pagamento.lookupId}>
                    <span className="principal-item-texto">
                      <span className="principal-item-titulo">{pagamento.pacienteNome || 'Pagamento'}</span>
                      <span className="principal-item-detalhe">
                        {formatarData(pagamento.data)} · {metodoPagamentoLabel[pagamento.metodo] || pagamento.metodo}
                      </span>
                    </span>
                    <span className="principal-pagamento-valor">
                      <strong>{formatarValor(pagamento.valor)}</strong>
                      <span className={`principal-status ${status.classe}`}>{status.rotulo}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="principal-vazio">{carregando.pagamentos ? 'Carregando pagamentos...' : 'Nenhum pagamento registrado.'}</p>
          )}
        </section>
      </div>
    </Pagina>
  );
};

export default Principal;
