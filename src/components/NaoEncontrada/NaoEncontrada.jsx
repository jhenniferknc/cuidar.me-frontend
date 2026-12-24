import { Link } from 'react-router-dom';
import { estaLogado } from '../../services/sessao';
import logo from '../../assets/logo-cuidarme.webp';
import './NaoEncontrada.css';

const NaoEncontrada = () => {
    const logado = estaLogado();

    return (
        <div className="nao-encontrada">
            <div className="nao-encontrada-cartao">
                <img src={logo} alt="" className="nao-encontrada-logo" />
                <h1>Página não encontrada</h1>
                <p>O endereço que você tentou abrir não existe ou mudou de lugar.</p>
                <Link to={logado ? '/principal' : '/'} className="nao-encontrada-botao">
                    {logado ? 'Voltar para o início' : 'Ir para a página inicial'}
                </Link>
            </div>
        </div>
    );
};

export default NaoEncontrada;
