import './Principal.css';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-regular-svg-icons';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { agruparPorPaciente, pacienteEstaAtivo, proximasConsultas } from '../../utils/atendimentos';
import { formatarData, formatarDataPorExtenso, formatarHorario, formatarValor, metodoPagamentoLabel } from '../../utils/formatacao';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';

const LIMITE_ITENS = 5;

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
        const recentes = [...response.data]
          .sort((a, b) => new Date(b.data) - new Date(a.data))
          .slice(0, LIMITE_ITENS);
        setPagamentos(recentes);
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

  return (
    <div className="principal">
      <main className="main">
        <h1>Bem-vindo(a), {psicologo.nome.split(" ")[0]}!</h1>
        <p>Veja suas informações e atividades.</p>

        <div className="card-container">
          <div className="card pacientes">
            <h2>Pacientes</h2>
            <div className="resumo-pacientes">
              <strong>{carregando.pacientes ? '…' : pacientes.length}</strong> {pacientes.length === 1 ? 'paciente cadastrado' : 'pacientes cadastrados'}
            </div>
            <div className="resumo-pacientes">
              <strong>{carregando.pacientes || carregando.atendimentos ? '…' : totalAtivos}</strong> {totalAtivos === 1 ? 'paciente ativo' : 'pacientes ativos'}
            </div>
          </div>

          <div className="card consultas">
            <h2>Próximas consultas</h2>
            {consultas.length > 0 ? (
              consultas.map(consulta => (
                <div className="consulta" key={consulta.lookupId}>
                  <span>{consulta.pacienteNome} ({consulta.localidade === 'Online' ? 'Online' : 'Presencial'})</span>
                  <div className="data-horario">
                    <FontAwesomeIcon icon={faCalendar} className="icone-data" /> {formatarDataPorExtenso(consulta.data)} <strong>{formatarHorario(consulta.data)}</strong>
                  </div>
                </div>
              ))
            ) : (
              <div className="consulta">{carregando.atendimentos ? 'Carregando consultas...' : 'Nenhuma consulta agendada.'}</div>
            )}
          </div>

          <div className="card notas">
            <h2>Notas</h2>
            {pagamentos.length > 0 ? (
              pagamentos.map(pagamento => (
                <div className="nota" key={pagamento.lookupId}>
                  Pagamento de {formatarValor(pagamento.valor)} recebido em {formatarData(pagamento.data)} ({metodoPagamentoLabel[pagamento.metodo] || pagamento.metodo})
                </div>
              ))
            ) : (
              <div className="nota">{carregando.pagamentos ? 'Carregando pagamentos...' : 'Nenhum pagamento registrado.'}</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Principal;
