import './LoginCadastro.css';
import api from '../../services/api';
import { iniciarSessao } from '../../services/sessao';
import logonome from '../../assets/logonome.webp';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAvisos } from '../Avisos/Avisos';

const Cadastro = () => {
    const { avisarSucesso, avisarErro } = useAvisos();

    const navigate = useNavigate();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();

        const psicologo = {
            nome,
            email,
            senha
        };

        api.post('/psicologos/cadastrar', psicologo)
            .then((response) => {
                iniciarSessao(response.data);
                avisarSucesso('Psicólogo cadastrado com sucesso!');
                navigate('/principal');
            })
            .catch((error) => {
                console.error('Erro ao cadastrar psicólogo:', error);
                avisarErro('Erro ao cadastrar psicólogo.');
            });
    };

    return (
        <div className="pagina-logincadastro-container">
            <div className="conteudo">
                <h1>Cadastro</h1>

                <form className="form-group" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        id="nome-psicologo"
                        placeholder="Nome completo"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required />
                    <input
                        type="text"
                        id="email"
                        placeholder="E-mail"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required />
                    <input
                        type="password"
                        id="senha"
                        placeholder="Senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required />

                    <div className="form-options">
                        <button type="submit" className="btn-submit">Cadastrar</button>
                    </div>
                </form>
            </div>

            <div className="right">
                <img src={logonome} alt="logoNome" />
            </div>
        </div>
    );
};

export default Cadastro;