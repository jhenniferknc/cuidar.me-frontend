import psicologa from '../../../assets/psicologa-sobre.webp';
import PaginaPublica from '../PaginaPublica';

const Sobre = () => (
  <PaginaPublica imagem={psicologa} descricaoImagem="Ilustração de uma psicóloga usando o computador">
    <h1>Sobre</h1>
    <p className="publica-texto-longo">O Cuidar.me é um sistema web que está sendo desenvolvido para otimizar a rotina administrativa de psicólogos. Em um cenário onde o excesso de tarefas manuais pode comprometer a qualidade do atendimento, o sistema surge como uma solução completa para organização de prontuários, agendamento de consultas, controle financeiro, comunicação com pacientes e gestão de documentos, tudo isso com foco em segurança e conformidade com a Lei Geral de Proteção de Dados (nº 13.709/2018).</p>
  </PaginaPublica>
);

export default Sobre;
