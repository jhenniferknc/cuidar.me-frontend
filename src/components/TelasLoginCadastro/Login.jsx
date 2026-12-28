import api from '../../services/api';
import { iniciarSessao } from '../../services/sessao';
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useAvisos } from '../Avisos/Avisos';
import LayoutAcesso from './LayoutAcesso';
import { entrarModoTeste, modoTesteDisponivel } from '../../services/modoTeste/modoTeste';
import '../ModoTeste/ModoTeste.css';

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

    const entrarEmTeste = () => {
        entrarModoTeste();
        navigate('/principal');
    };

    return (
        <LayoutAcesso
            titulo="Entrar"
            subtitulo="Use seu e-mail e senha para acessar o consultório."
            rodape={<>Ainda não tem conta? <NavLink to="/cadastro">Cadastre-se</NavLink></>}
        >
            <form className="acesso-form" onSubmit={handleLogin}>
                {sessaoExpirada && (
                    <p className="aviso-sessao" role="status">
                        Sua sessão expirou. Entre de novo para continuar.
                    </p>
                )}
                <div className="acesso-campo">
                    <label htmlFor="login-email">E-mail</label>
                    <input
                        type="email"
                        id="login-email"
                        placeholder="voce@exemplo.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="acesso-campo">
                    <label htmlFor="login-senha">Senha</label>
                    <input
                        type="password"
                        id="login-senha"
                        placeholder="Sua senha"
                        autoComplete="current-password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" className="btn-submit">Entrar</button>
                {modoTesteDisponivel() && (
                    <button type="button" className="acesso-modo-teste" onClick={entrarEmTeste}>
                        Entrar em modo teste (Jhennifer Kelly)
                    </button>
                )}
            </form>
        </LayoutAcesso>
    );
};

export default Login;