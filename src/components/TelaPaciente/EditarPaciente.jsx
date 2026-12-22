import { useNavigate, useParams, NavLink } from 'react-router-dom';
import api from '../../services/api';
import { useState, useEffect, useCallback } from 'react';
import { faCalendarDays, faMapMarkedAlt, faPhone, faUserFriends, faIdCard, faUser, faHouse, faLocationArrow, faNoteSticky, faBriefcase } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './AddPaciente.css';
import { useAvisos } from '../Avisos/Avisos';

const EditarPaciente = () => {
  const { avisarSucesso, avisarErro, confirmar } = useAvisos();
  const navigate = useNavigate();
  const { lookupId } = useParams();

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [rg, setRg] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [telefone, setTelefone] = useState('');
  const [sexo, setSexo] = useState('');
  const [estadoCivil, setEstadoCivil] = useState('');
  const [grauInstrucao, setGrauInstrucao] = useState('');
  const [profissao, setProfissao] = useState('');

  const [contatoEmergencia, setContatoEmergencia] = useState({
    nome: '',
    telefone: '',
    parentesco: ''
  });

  const [infoAdicionais, setInfoAdicionais] = useState('');

  const [enderecoPessoal, setEnderecoPessoal] = useState({
    cep: '',
    logradouro: '',
    numero: '',
    cidade: '',
    estado: ''
  });

  const [enderecoTrabalho, setEnderecoTrabalho] = useState({
    cep: '',
    logradouro: '',
    numero: '',
    cidade: '',
    estado: ''
  });

  useEffect(() => {
    if (lookupId) {
      api.get(`/pacientes/buscar/${lookupId}`)
        .then(response => {
          const paciente = response.data;
          setNome(paciente.nome || '');
          setCpf(paciente.cpf ? formatarCPF(paciente.cpf) : '');
          setRg(paciente.rg || '');
          setDataNascimento(paciente.dataNascimento ? paciente.dataNascimento.split('T')[0] : '');
          setTelefone(paciente.telefone ? formatarTelefone(paciente.telefone) : '');
          setSexo(paciente.sexo || '');
          setEstadoCivil(paciente.estadoCivil || '');
          setGrauInstrucao(paciente.grauInstrucao || '');
          setProfissao(paciente.profissao || '');
          setContatoEmergencia(paciente.contatoEmergencia || { nome: '', telefone: '', parentesco: '' });
          setInfoAdicionais(paciente.infoAdicionais || '');
          setEnderecoPessoal(paciente.enderecoPessoal || { cep: '', logradouro: '', numero: '', cidade: '', estado: '' });
          setEnderecoTrabalho(paciente.enderecoTrabalho || { cep: '', logradouro: '', numero: '', cidade: '', estado: '' });
        })
        .catch(error => {
          console.error('Erro ao buscar dados do paciente:', error);
          avisarErro('Não foi possível carregar os dados do paciente.');
        });
    }
  }, [lookupId, avisarErro]);

  const formatarCPF = (valor) => {
    valor = valor.replace(/\D/g, '').slice(0, 11);
    return valor
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  const formatarTelefone = (valor) => {
    valor = valor.replace(/\D/g, '').slice(0, 11);
    return valor
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d{5})(\d{4})$/, '$1-$2');
  };

  const buscarEnderecoPorCep = useCallback(async (cep, tipoEndereco) => {
    const cepLimpo = cep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      return;
    }

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();

      if (!data.erro) {
        if (tipoEndereco === 'enderecoPessoal') {
          setEnderecoPessoal(prev => ({
            ...prev,
            logradouro: data.logradouro || '',
            cidade: data.localidade || '',
            estado: data.uf || ''
          }));
        } else if (tipoEndereco === 'enderecoTrabalho') {
          setEnderecoTrabalho(prev => ({
            ...prev,
            logradouro: data.logradouro || '',
            cidade: data.localidade || '',
            estado: data.uf || ''
          }));
        }
      } else {
        avisarErro('CEP não encontrado.');
      }
    } catch (error) {
      avisarErro('Erro ao buscar o CEP. Verifique sua conexão ou o formato do CEP.');
    }
  }, [avisarErro]);

  useEffect(() => {
    const cepLimpo = enderecoPessoal.cep.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      buscarEnderecoPorCep(enderecoPessoal.cep, 'enderecoPessoal');
    }
  }, [enderecoPessoal.cep, buscarEnderecoPorCep]);

  useEffect(() => {
    const cepLimpo = enderecoTrabalho.cep.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      buscarEnderecoPorCep(enderecoTrabalho.cep, 'enderecoTrabalho');
    }
  }, [enderecoTrabalho.cep, buscarEnderecoPorCep]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const paciente = {
      nome,
      cpf,
      rg,
      dataNascimento,
      sexo,
      estadoCivil,
      grauInstrucao,
      profissao,
      telefone,
      enderecoPessoal,
      enderecoTrabalho,
      infoAdicionais,
      contatoEmergencia
    };

    api.patch(`/pacientes/atualizar/${lookupId}`, paciente)
      .then(() => {
        avisarSucesso('Informações atualizadas com sucesso!');
        navigate('/paciente');
      })
      .catch((error) => {
        console.error('Erro ao editar informações do paciente:', error);
        avisarErro('Erro ao editar informações do paciente.');
      });
  }

  const handleExcluir = async () => {
    const confirmou = await confirmar({
      mensagem: `Tem certeza que deseja excluir ${nome || 'este paciente'}? As consultas, prontuários e pagamentos deste paciente também serão excluídos.`,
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

  return (
    <div className="cadastro-paciente">
      <div className="cadastro-card">
        <div className="form-header">
          <h1>Editar informações do Paciente</h1>
          <p>Atualize as informações desejadas</p>
        </div>

        <form onSubmit={handleSubmit}>
          <section className="form-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faUserFriends} />
              Dados Pessoais
            </h2>

            <div className="grupo-form">
              <label htmlFor="nome-completo">Nome*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faUser} className="input-icon" />
                <input
                  type="text"
                  id="nome-completo"
                  placeholder="Nome completo"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="cpf">CPF*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faIdCard} className="input-icon" />
                <input
                  type="text"
                  id="cpf"
                  placeholder="Apenas números"
                  value={cpf}
                  onChange={(e) => setCpf(formatarCPF(e.target.value))}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="rg">RG*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faIdCard} className="input-icon" />
                <input
                  type="text"
                  id="rg"
                  placeholder="Apenas números"
                  value={rg}
                  onChange={(e) => setRg(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="dataNascimento">Data de Nascimento*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faCalendarDays} className="input-icon" />
                <input
                  type="date"
                  id="data-nascimento"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="sexo">Sexo*</label>
              <div className="input-with-icon">
                <select
                  id="sexo"
                  value={sexo}
                  onChange={(e) => setSexo(e.target.value)}
                  required
                >
                  <option value="">Selecione</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>

            {sexo === "Outro" && (
              <div className="grupo-form">
                <label htmlFor="sexo-outro">Especifique</label>
                <div className="input-with-icon">
                  <input
                    type="text"
                    id="sexo-outro"
                    placeholder="Digite o gênero"
                    onChange={(e) => setSexo(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="grupo-form">
              <label htmlFor="estadoCivil">Estado Civil*</label>
              <div className="input-with-icon">
                <select
                  id="estadoCivil"
                  value={estadoCivil}
                  onChange={(e) => setEstadoCivil(e.target.value)}
                  required
                >
                  <option value="">Selecione</option>
                  <option value="Solteiro(a)">Solteiro(a)</option>
                  <option value="Casado(a)">Casado(a)</option>
                  <option value="Divorciado(a)">Divorciado(a)</option>
                  <option value="Separado(a)">Separado(a)</option>
                  <option value="Viúvo(a)">Viúvo(a)</option>
                  <option value="União Estável">União Estável</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="grauInstrucao">Grau de Instrução*</label>
              <div className="input-with-icon">
                <select
                  id="grauInstrucao"
                  value={grauInstrucao}
                  onChange={(e) => setGrauInstrucao(e.target.value)}
                  required>
                  <option value="">Selecione</option>
                  <option value="Ensino Fundamental Incompleto">Ensino Fundamental Incompleto</option>
                  <option value="Ensino Fundamental Completo">Ensino Fundamental Completo</option>
                  <option value="Ensino Médio Incompleto">Ensino Médio Incompleto</option>
                  <option value="Ensino Médio Completo">Ensino Médio Completo</option>
                  <option value="Ensino Superior Incompleto">Ensino Superior Incompleto</option>
                  <option value="Ensino Superior Completo">Ensino Superior Completo</option>
                  <option value="Pós-Graduação">Pós-Graduação</option>
                  <option value="Mestrado">Mestrado</option>
                  <option value="Doutorado">Doutorado</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="profissao">Profissão*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faBriefcase} className="input-icon" />
                <input
                  type="text"
                  id="profissao"
                  placeholder="Digite a profissão"
                  value={profissao}
                  onChange={(e) => setProfissao(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="telefone">Telefone*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faPhone} className="input-icon" />
                <input
                  type="text"
                  id="telefone"
                  placeholder="Apenas números"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="telefone-emergencia">Contato de Emergência</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faUser} className="input-icon" />
                <input
                  type="text"
                  id="nome-emergencia"
                  placeholder="Nome"
                  value={contatoEmergencia.nome}
                  onChange={(e) => setContatoEmergencia({
                    ...contatoEmergencia,
                    nome: e.target.value
                  })}
                />
              </div>

              <label htmlFor="telefone-emergencia"></label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faPhone} className="input-icon" />
                <input
                  type="text"
                  id="telefone-emergencia"
                  placeholder="Apenas números"
                  value={contatoEmergencia.telefone}
                  onChange={(e) => setContatoEmergencia({
                    ...contatoEmergencia,
                    telefone: formatarTelefone(e.target.value)
                  })}
                />
              </div>

              <label htmlFor="parentesco-emergencia"></label>
              <div className="input-with-icon">
                <select
                  id="parentesco"
                  value={contatoEmergencia.parentesco}
                  onChange={(e) => setContatoEmergencia({
                    ...contatoEmergencia,
                    parentesco: e.target.value
                  })}>
                  <option value="">Selecione o grau de parentesco</option>
                  <option value="Pai">Pai</option>
                  <option value="Mãe">Mãe</option>
                  <option value="Filho">Filho</option>
                  <option value="Filha">Filha</option>
                  <option value="Avô">Avô</option>
                  <option value="Avó">Avó</option>
                  <option value="Neto">Neto</option>
                  <option value="Neta">Neta</option>
                  <option value="Irmão">Irmão</option>
                  <option value="Irmã">Irmã</option>
                  <option value="Tio">Tio</option>
                  <option value="Tia">Tia</option>
                  <option value="Sobrinho">Sobrinho</option>
                  <option value="Sobrinha">Sobrinha</option>
                  <option value="Primo">Primo</option>
                  <option value="Prima">Prima</option>
                  <option value="Cônjuge">Cônjuge</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="info-adicionais">Informações Adicionais</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faNoteSticky} className="input-icon" />
                <input
                  type="text"
                  id="info-adicionais"
                  placeholder="Informações importantes sobre o paciente"
                  value={infoAdicionais}
                  onChange={(e) => setInfoAdicionais(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faMapMarkedAlt} /> Endereço Residencial
            </h2>

            <div className="grupo-form">
              <label htmlFor="endereco-cep">CEP*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faLocationArrow} className="input-icon" />
                <input
                  type="text"
                  id="endereco-cep"
                  placeholder="12345678"
                  name="cep"
                  value={enderecoPessoal.cep}
                  onChange={(e) => setEnderecoPessoal({ ...enderecoPessoal, cep: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="endereco-rua">Logradouro*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faMapMarkedAlt} className="input-icon" />
                <input
                  type="text"
                  id="endereco-rua"
                  placeholder="Nome da rua"
                  name="logradouro"
                  value={enderecoPessoal.logradouro}
                  onChange={(e) => setEnderecoPessoal({ ...enderecoPessoal, logradouro: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="endereco-numero">Número</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faHouse} className="input-icon" />
                <input
                  type="text"
                  id="endereco-numero"
                  placeholder="Número"
                  name="numero"
                  value={enderecoPessoal.numero}
                  onChange={(e) => setEnderecoPessoal({ ...enderecoPessoal, numero: e.target.value })}
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="cidade-pessoal">Cidade</label>
              <input
                type="text"
                id="cidade-pessoal"
                placeholder="Cidade"
                name="cidade"
                value={enderecoPessoal.cidade}
                readOnly
              />
            </div>

            <div className="grupo-form">
              <label htmlFor="estado-pessoal">Estado</label>
              <input
                type="text"
                id="estado-pessoal"
                placeholder="Estado"
                name="estado"
                value={enderecoPessoal.estado}
                readOnly
              />
            </div>
          </section>

          <section className="form-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faMapMarkedAlt} /> Endereço de Trabalho
            </h2>

            <div className="grupo-form">
              <label htmlFor="trabalho-cep">CEP</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faLocationArrow} className="input-icon" />
                <input
                  type="text"
                  id="trabalho-cep"
                  placeholder="12345678"
                  name="cep"
                  value={enderecoTrabalho.cep}
                  onChange={(e) => setEnderecoTrabalho({ ...enderecoTrabalho, cep: e.target.value })}
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="trabalho-rua">Logradouro</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faMapMarkedAlt} className="input-icon" />
                <input
                  type="text"
                  id="trabalho-rua"
                  placeholder="Nome da rua"
                  name="logradouro"
                  value={enderecoTrabalho.logradouro}
                  onChange={(e) => setEnderecoTrabalho({ ...enderecoTrabalho, logradouro: e.target.value })}
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="trabalho-numero">Número</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faHouse} className="input-icon" />
                <input
                  type="text"
                  id="trabalho-numero"
                  placeholder="Número"
                  name="numero"
                  value={enderecoTrabalho.numero}
                  onChange={(e) => setEnderecoTrabalho({ ...enderecoTrabalho, numero: e.target.value })}
                />
              </div>
            </div>

            <div className="grupo-form">
              <label htmlFor="cidade-trabalho">Cidade</label>
              <input
                type="text"
                id="cidade-trabalho"
                placeholder="Cidade"
                name="cidade"
                value={enderecoTrabalho.cidade}
                readOnly
              />
            </div>

            <div className="grupo-form">
              <label htmlFor="estado-trabalho">Estado</label>
              <input
                type="text"
                id="estado-trabalho"
                placeholder="Estado"
                name="estado"
                value={enderecoTrabalho.estado}
                readOnly
              />
            </div>
          </section>

          <div className="form-actions">
            <button type="button" className="btn-excluir-paciente" onClick={handleExcluir}>
              Excluir
            </button>
            <NavLink to="/paciente" className="btn-voltar">
              Voltar
            </NavLink>
            <button type="submit" className="btn-cadastrar-paciente">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditarPaciente;