import './Contato.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone } from '@fortawesome/free-solid-svg-icons';
import psicologa from '../../../assets/psicologa-contato.webp';
import PaginaPublica from '../PaginaPublica';

const CONTATOS = [
  { nome: 'Jhennifer Kelly Nicolau da Cunha', email: 'jhenniferkelly@gmail.com', telefone: '(83) 91234-5678' },
  { nome: 'Joyce Gregório da Silva', email: 'joycegregorio@gmail.com', telefone: '(83) 98765-4321' },
];

const apenasNumeros = (telefone) => telefone.replace(/\D/g, '');

const Contato = () => (
  <PaginaPublica imagem={psicologa} descricaoImagem="Ilustração de uma psicóloga usando o celular">
    <h1>Contato</h1>
    <p>Fale com a equipe do Cuidar.me.</p>
    <ul className="contato-lista">
      {CONTATOS.map(({ nome, email, telefone }) => (
        <li className="contato-cartao" key={email}>
          <strong className="contato-nome">{nome}</strong>
          <a href={`mailto:${email}`}>
            <FontAwesomeIcon icon={faEnvelope} /> {email}
          </a>
          <a href={`tel:+55${apenasNumeros(telefone)}`}>
            <FontAwesomeIcon icon={faPhone} /> {telefone}
          </a>
        </li>
      ))}
    </ul>
  </PaginaPublica>
);

export default Contato;
