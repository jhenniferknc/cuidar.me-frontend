import './TelaInicial.css';
import { NavLink } from 'react-router-dom';
import psicologa from '../../assets/psicologa.webp';
import PaginaPublica from './PaginaPublica';

const TelaInicial = () => (
  <PaginaPublica imagem={psicologa} descricaoImagem="Ilustração de uma psicóloga meditando">
    <h1>Cuidando da sua saúde mental</h1>
    <p>Organize pacientes, agenda, prontuários e pagamentos do seu consultório em um só lugar. Entre ou crie sua conta para começar.</p>
    <div className="publica-botoes">
      <NavLink to="/login" className="publica-botao">Entrar</NavLink>
      <NavLink to="/cadastro" className="publica-botao publica-botao-secundario">Criar conta</NavLink>
    </div>
  </PaginaPublica>
);

export default TelaInicial;
