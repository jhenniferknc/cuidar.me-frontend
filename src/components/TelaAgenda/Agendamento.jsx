import { useState } from "react";
import { faCalendar } from '@fortawesome/free-regular-svg-icons';
import { faRectangleList } from '@fortawesome/free-solid-svg-icons';
import Pagina, { Abas } from '../Pagina/Pagina';
import NovoAgendamento from "./NovoAgendamento";
import ConsultasAgendadas from "./ConsultasAgendadas";

const ABAS = [
    { id: 'novo', rotulo: 'Novo Agendamento', icone: faCalendar },
    { id: 'consultas', rotulo: 'Consultas Agendadas', icone: faRectangleList },
];

const Agendamento = () => {
    const [abaAtiva, setAbaAtiva] = useState("novo");

    return (
        <Pagina titulo="Agenda" subtitulo="Marque consultas e acompanhe os horários agendados.">
            <Abas abas={ABAS} ativa={abaAtiva} onMudar={setAbaAtiva} />
            {abaAtiva === 'novo' && <NovoAgendamento onAgendado={() => setAbaAtiva('consultas')} />}
            {abaAtiva === 'consultas' && <ConsultasAgendadas />}
        </Pagina>
    );
};

export default Agendamento;
