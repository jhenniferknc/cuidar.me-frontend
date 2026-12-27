import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { faCalendarDays, faMapMarkedAlt, faPhone, faUserFriends, faIdCard, faUser, faHouse, faLocationArrow, faNoteSticky, faBriefcase } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './AddPaciente.css';
import { useAvisos } from '../Avisos/Avisos';
import { formatarCPF, formatarTelefone, pacienteVazio, validarPaciente } from '../../utils/paciente';
import Pagina from '../Pagina/Pagina';

const OPCOES_SEXO = ['Feminino', 'Masculino'];

const FormularioPaciente = ({ titulo, subtitulo, inicial = pacienteVazio(), textoEnviar, onEnviar, acaoExtra }) => {
  const { avisarErro } = useAvisos();

  const [nome, setNome] = useState(inicial.nome);
  const [cpf, setCpf] = useState(inicial.cpf);
  const [rg, setRg] = useState(inicial.rg);
  const [dataNascimento, setDataNascimento] = useState(inicial.dataNascimento);
  const [telefone, setTelefone] = useState(inicial.telefone);
  const [sexo, setSexo] = useState(inicial.sexo);
  const [estadoCivil, setEstadoCivil] = useState(inicial.estadoCivil);
  const [grauInstrucao, setGrauInstrucao] = useState(inicial.grauInstrucao);
  const [profissao, setProfissao] = useState(inicial.profissao);
  const [contatoEmergencia, setContatoEmergencia] = useState(inicial.contatoEmergencia);
  const [infoAdicionais, setInfoAdicionais] = useState(inicial.infoAdicionais);
  const [enderecoPessoal, setEnderecoPessoal] = useState(inicial.enderecoPessoal);
  const [enderecoTrabalho, setEnderecoTrabalho] = useState(inicial.enderecoTrabalho);

  const buscarEnderecoPorCep = async (cep, tipoEndereco) => {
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
  };

  const alterarCep = (valor, endereco, setEndereco, tipoEndereco) => {
    setEndereco({ ...endereco, cep: valor });
    if (valor.replace(/\D/g, '').length === 8) {
      buscarEnderecoPorCep(valor, tipoEndereco);
    }
  };

  const sexoPersonalizado = sexo !== '' && !OPCOES_SEXO.includes(sexo);

  const hoje = () => {
    const agora = new Date();
    const doisDigitos = (n) => String(n).padStart(2, '0');
    return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const problema = validarPaciente({ cpf, telefone, contatoEmergencia });
    if (problema) {
      avisarErro(problema.mensagem);
      document.getElementById(problema.campo)?.focus();
      return;
    }

    onEnviar({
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
    });
  };

  return (
    <Pagina className="cadastro-paciente" titulo={titulo} subtitulo={subtitulo}>
      <div className="cadastro-card">
        <form onSubmit={handleSubmit}>
          <section className="form-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faUserFriends} />
              Dados Pessoais
            </h2>

            <div className="grupo-form campo-largo">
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
              <label htmlFor="data-nascimento">Data de Nascimento*</label>
              <div className="input-with-icon">
                <FontAwesomeIcon icon={faCalendarDays} className="input-icon" />
                <input
                  type="date"
                  id="data-nascimento"
                  max={hoje()}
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
                  value={sexoPersonalizado ? 'Outro' : sexo}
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

            {sexoPersonalizado && (
              <div className="grupo-form">
                <label htmlFor="sexo-outro">Especifique</label>
                <div className="input-with-icon">
                  <input
                    type="text"
                    id="sexo-outro"
                    placeholder="Digite o gênero"
                    value={sexo === 'Outro' ? '' : sexo}
                    onChange={(e) => setSexo(e.target.value || 'Outro')}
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

            <div className="grupo-form campo-linha">
              <label htmlFor="nome-emergencia">Contato de Emergência</label>
              <div className="contato-emergencia-campos">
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

                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faPhone} className="input-icon" />
                  <input
                    type="text"
                    id="telefone-emergencia"
                    aria-label="Telefone do contato de emergência"
                    placeholder="Apenas números"
                    value={contatoEmergencia.telefone}
                    onChange={(e) => setContatoEmergencia({
                      ...contatoEmergencia,
                      telefone: formatarTelefone(e.target.value)
                    })}
                  />
                </div>

                <div className="input-with-icon">
                  <select
                    id="parentesco"
                    aria-label="Parentesco do contato de emergência"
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
            </div>

            <div className="grupo-form campo-linha">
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
                  onChange={(e) => alterarCep(e.target.value, enderecoPessoal, setEnderecoPessoal, 'enderecoPessoal')}
                  required
                />
              </div>
            </div>

            <div className="grupo-form campo-largo">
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
                  onChange={(e) => alterarCep(e.target.value, enderecoTrabalho, setEnderecoTrabalho, 'enderecoTrabalho')}
                />
              </div>
            </div>

            <div className="grupo-form campo-largo">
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
            {acaoExtra}
            <NavLink to="/paciente" className="btn-voltar">
              Voltar
            </NavLink>
            <button type="submit" className="btn-cadastrar-paciente">
              {textoEnviar}
            </button>
          </div>
        </form>
      </div>
    </Pagina>
  );
};

export default FormularioPaciente;
