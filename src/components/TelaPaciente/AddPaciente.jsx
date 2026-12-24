import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { useAvisos } from '../Avisos/Avisos';
import FormularioPaciente from './FormularioPaciente';
import { mensagemErroPaciente } from '../../utils/paciente';

const AddPaciente = () => {
  const { avisarSucesso, avisarErro } = useAvisos();
  const navigate = useNavigate();

  const cadastrar = (paciente) => {
    const psicologoId = obterPsicologoLogado().lookupId;

    api.post(`/psicologos/cadastrar-pacientes/${psicologoId}`, paciente)
      .then(() => {
        avisarSucesso('Paciente cadastrado com sucesso!');
        navigate('/paciente');
      })
      .catch(error => {
        console.error('Erro ao cadastrar paciente:', error.response?.data?.message || error.message);
        avisarErro(mensagemErroPaciente(error, 'Erro ao cadastrar paciente.'));
      });
  };

  return (
    <FormularioPaciente
      titulo="Cadastro de Paciente"
      subtitulo="Preencha as informações do paciente para adicionar ao sistema"
      textoEnviar="Cadastrar Paciente"
      onEnviar={cadastrar}
    />
  );
};

export default AddPaciente;
