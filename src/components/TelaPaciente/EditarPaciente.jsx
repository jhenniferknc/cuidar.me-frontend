import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import './AddPaciente.css';
import { useAvisos } from '../Avisos/Avisos';
import MensagemLista from '../MensagemLista/MensagemLista';
import FormularioPaciente from './FormularioPaciente';
import Pagina from '../Pagina/Pagina';
import { mensagemErroPaciente, pacienteParaFormulario } from '../../utils/paciente';

const EditarPaciente = () => {
  const { avisarSucesso, avisarErro, confirmar } = useAvisos();
  const navigate = useNavigate();
  const { lookupId } = useParams();
  const [paciente, setPaciente] = useState(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setPaciente(null);
    setFalhou(false);

    api.get(`/pacientes/buscar/${lookupId}`)
      .then(response => setPaciente(pacienteParaFormulario(response.data)))
      .catch(error => {
        console.error('Erro ao buscar dados do paciente:', error);
        setFalhou(true);
        avisarErro('Não foi possível carregar os dados do paciente.');
      });
  }, [lookupId, avisarErro]);

  const salvar = (dados) => {
    api.patch(`/pacientes/atualizar/${lookupId}`, dados)
      .then(() => {
        avisarSucesso('Informações atualizadas com sucesso!');
        navigate('/paciente');
      })
      .catch((error) => {
        console.error('Erro ao editar informações do paciente:', error);
        avisarErro(mensagemErroPaciente(error, 'Erro ao editar informações do paciente.'));
      });
  };

  const handleExcluir = async () => {
    const confirmou = await confirmar({
      mensagem: `Tem certeza que deseja excluir ${paciente.nome || 'este paciente'}? As consultas, prontuários e pagamentos deste paciente também serão excluídos.`,
      textoConfirmar: 'Excluir',
      perigo: true,
    });
    if (!confirmou) return;

    api.delete(`/pacientes/remover/${lookupId}`)
      .then(() => {
        avisarSucesso('Paciente excluído com sucesso!');
        navigate('/paciente');
      })
      .catch((error) => {
        console.error('Erro ao excluir paciente:', error);
        avisarErro('Não foi possível excluir o paciente.');
      });
  };

  if (!paciente) {
    return (
      <Pagina className="cadastro-paciente" titulo="Editar informações do Paciente">
        <MensagemLista>
          {falhou ? 'Não foi possível carregar os dados do paciente.' : 'Carregando paciente...'}
        </MensagemLista>
      </Pagina>
    );
  }

  return (
    <FormularioPaciente
      key={lookupId}
      titulo="Editar informações do Paciente"
      subtitulo="Atualize as informações desejadas"
      inicial={paciente}
      textoEnviar="Salvar"
      onEnviar={salvar}
      acaoExtra={
        <button type="button" className="btn-excluir-paciente" onClick={handleExcluir}>
          Excluir
        </button>
      }
    />
  );
};

export default EditarPaciente;
