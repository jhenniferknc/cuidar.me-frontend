import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import LoginCadastro from './components/TelaInicial/TelaInicial';
import Login from './components/TelasLoginCadastro/Login';
import Cadastro from './components/TelasLoginCadastro/Cadastro';
import Principal from './components/TelaPrincipal/Principal';
import Sobre from './components/TelaInicial/TelaSobre/Sobre';
import Contato from './components/TelaInicial/TelaContato/Contato';
import Paciente from './components/TelaPaciente/Paciente';
import Pagamento from './components/TelaPagamento/Pagamento';
import BarraNavegacao from './components/Barra-navegacao/Header';
import Perfil from './components/Barra-navegacao/Perfil';
import AddPaciente from './components/TelaPaciente/AddPaciente';
import EditarPaciente from './components/TelaPaciente/EditarPaciente';
import Agendamento from './components/TelaAgenda/Agendamento'
import BotoesProntuario from './components/TelaProntuario/BotoesProntuario';
import NovoProntuario from './components/TelaProntuario/NovoProntuario';
import Prontuario from './components/TelaProntuario/Prontuario';
import { estaLogado } from './services/sessao';
import { AvisosProvider } from './components/Avisos/Avisos';
import NaoEncontrada from './components/NaoEncontrada/NaoEncontrada';
import { AvisoModoTeste, EntrarModoTeste } from './components/ModoTeste/ModoTeste';
import { modoTesteDisponivel } from './services/modoTeste/modoTeste';

const MainLayout = () => {
  if (!estaLogado()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
    <AvisoModoTeste />
    <BarraNavegacao />
    <main>
      <Outlet/>
    </main>
    </>
  )
}
const RotaPublica = ({ children }) => (
  estaLogado() ? <Navigate to="/principal" replace /> : children
);

function App() {
  return (
    <AvisosProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginCadastro />} />
        <Route path="/login" element={<RotaPublica><Login /></RotaPublica>} />
        <Route path="/cadastro" element={<RotaPublica><Cadastro /></RotaPublica>} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/contato" element={<Contato />} />
        {modoTesteDisponivel() && <Route path="/modo-teste" element={<EntrarModoTeste />} />}

        <Route element={<MainLayout/> }>
          <Route path="/principal" element={<Principal />} />  
          <Route path="/paciente" element={<Paciente />} />
          <Route path="/agenda" element={<Agendamento />} />
          <Route path="/prontuarios" element={<BotoesProntuario />} />
          <Route path="/pagamentos" element={<Pagamento />} />
          <Route path='/addPaciente' element={<AddPaciente/>} />
          <Route path='/editarPaciente/:lookupId' element={<EditarPaciente/>} />
          <Route path='/novoProntuario' element={<NovoProntuario />}/>
          <Route path='/editarProntuario/:lookupId' element={<NovoProntuario />}/>
          <Route path="/prontuario" element={<Prontuario />} />
          <Route path='/perfil' element={< Perfil />}/>
        </Route>

        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </BrowserRouter>
    </AvisosProvider>
  )
}

export default App;