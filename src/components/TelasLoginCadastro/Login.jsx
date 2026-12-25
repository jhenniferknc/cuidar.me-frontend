import './LoginCadastro.css';
import api from '../../services/api';
import { iniciarSessao } from '../../services/sessao';
import { useNavigate, useSearchParams } from 'react-router-dom';
import logonome from '../../assets/logonome.webp';
import { useState } from 'react';
import { useAvisos } from '../Avisos/Avisos';

const Login = () => {
    const { avisarErro } = useAvisos();
    const navigate = useNavigate();
    const [parametros] = useSearchParams();
    const sessaoExpirada = parametros.get('sessao') === 'expirada';
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();

        api.post('/psicologos/login', { email, senha })
            .then((response) => {
                iniciarSessao(response.data);

                navigate('/principal');
            })
            .catch((error) => {
                console.error('Erro no login:', error);
                avisarErro('Email ou senha inválidos.');
            });
    };

    return (
        <div className="pagina-logincadastro-container">
            <div className="conteudo">
                <h1>Login</h1>

                <form className="form-group" onSubmit={handleLogin}>
                    {sessaoExpirada && (
                        <p className="aviso-sessao" role="status">
                            Sua sessão expirou. Entre de novo para continuar.
                        </p>
                    )}
                    <input
                        type="text"
                        placeholder="E-mail"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required
                    />
                    <div className="form-options">
                        <button type="submit" className="btn-submit">Entrar</button>
                    </div>
                </form>
            </div>

            <div className="right">
                <img src={logonome} alt="logoNome" />
            </div>
        </div>
    );
};

export default Login;