import api from '../../services/api';
import { iniciarSessao } from '../../services/sessao';
import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAvisos } from '../Avisos/Avisos';
import { REGRA_SENHA, SENHA_VALIDA } from '../../utils/senha';
import LayoutAcesso from './LayoutAcesso';

const Cadastro = () => {
    const { avisarSucesso, avisarErro } = useAvisos();

    const navigate = useNavigate();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!SENHA_VALIDA.test(senha)) {
            avisarErro(`A senha não atende à regra: ${REGRA_SENHA.toLowerCase()}`);
            document.getElementById('senha')?.focus();
            return;
        }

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
                avisarErro(error.response?.status === 409
                    ? 'Este e-mail já está cadastrado. Faça login ou use outro e-mail.'
                    : 'Não foi possível concluir o cadastro. Verifique os dados e tente novamente.');
            });
    };

    return (
        <LayoutAcesso
            titulo="Criar conta"
            subtitulo="Cadastre-se para começar a usar o Cuidar.me."
            rodape={<>Já tem conta? <NavLink to="/login">Entrar</NavLink></>}
        >
            <form className="acesso-form" onSubmit={handleSubmit}>
                <div className="acesso-campo">
                    <label htmlFor="nome-psicologo">Nome completo</label>
                    <input
                        type="text"
                        id="nome-psicologo"
                        placeholder="Seu nome completo"
                        autoComplete="name"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required />
                </div>
                <div className="acesso-campo">
                    <label htmlFor="email">E-mail</label>
                    <input
                        type="email"
                        id="email"
                        placeholder="voce@exemplo.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required />
                </div>
                <div className="acesso-campo">
                    <label htmlFor="senha">Senha</label>
                    <input
                        type="password"
                        id="senha"
                        placeholder="Crie uma senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        aria-describedby="regra-senha"
                        autoComplete="new-password"
                        required />
                    <small id="regra-senha" className="regra-senha">{REGRA_SENHA}</small>
                </div>
                <button type="submit" className="btn-submit">Cadastrar</button>
            </form>
        </LayoutAcesso>
    );
};

export default Cadastro;