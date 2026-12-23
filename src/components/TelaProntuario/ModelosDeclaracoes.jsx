import { useEffect, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileAlt } from '@fortawesome/free-regular-svg-icons';
import { faPrint } from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import { obterPsicologoLogado } from '../../services/sessao';
import { formatarData, formatarHorario } from '../../utils/formatacao';
import { estiloImpressao } from '../../utils/impressao';
import { DeclaracaoComparecimento, ProntuarioPessoal } from './DocumentosModelos';

import './ModelosDeclaracoes.css';
import { ERRO_CARREGAR, useAvisos } from '../Avisos/Avisos';

const templatesDisponiveis = [
    {
        id: 'prontuario_pessoal',
        titulo: 'Prontuário Pessoal do Paciente',
        categoria: 'Prontuário',
        descricao: 'Modelo para o acompanhamento dos atendimentos psicológicos.',
        Documento: ProntuarioPessoal,
        exigeConsulta: false,
    },
    {
        id: 'declaracao_comparecimento',
        titulo: 'Declaração de Comparecimento',
        categoria: 'Declaração',
        descricao: 'Modelo para declaração de comparecimento à sessão.',
        Documento: DeclaracaoComparecimento,
        exigeConsulta: true,
    },
];

const consultasRealizadas = (atendimentos, agora = new Date()) =>
    atendimentos
        .filter(atendimento => atendimento.status !== 'CANCELADO' && new Date(atendimento.data) <= agora)
        .sort((a, b) => new Date(b.data) - new Date(a.data));

const ModeloCard = ({ modelo, pacientes, psicologo }) => {
    const { avisarErro } = useAvisos();
    const { Documento } = modelo;
    const documentoRef = useRef(null);
    const modeloEmBrancoRef = useRef(null);
    const [usando, setUsando] = useState(false);
    const [pacienteId, setPacienteId] = useState('');
    const [atendimentos, setAtendimentos] = useState([]);
    const [atendimentoId, setAtendimentoId] = useState('');

    const paciente = pacientes.find(p => p.lookupId === pacienteId) || null;
    const atendimento = atendimentos.find(a => a.lookupId === atendimentoId) || null;

    useEffect(() => {
        setAtendimentoId('');
        setAtendimentos([]);
        if (!modelo.exigeConsulta || !pacienteId) return;

        api.get(`/pacientes/atendimentos/${pacienteId}`)
            .then(response => setAtendimentos(consultasRealizadas(response.data)))
            .catch(error => {
                console.error('Erro ao buscar as consultas do paciente', error);
                avisarErro('Não foi possível carregar as consultas do paciente.');
            });
    }, [modelo.exigeConsulta, pacienteId, avisarErro]);

    const imprimirDocumento = useReactToPrint({
        contentRef: documentoRef,
        pageStyle: estiloImpressao,
        documentTitle: paciente ? `${modelo.titulo} - ${paciente.nome}` : modelo.titulo,
    });

    const imprimirModeloEmBranco = useReactToPrint({
        contentRef: modeloEmBrancoRef,
        pageStyle: estiloImpressao,
        documentTitle: modelo.titulo,
    });

    const gerarDocumento = () => {
        if (!paciente) {
            avisarErro('Selecione um paciente.');
            return;
        }
        if (modelo.exigeConsulta && !atendimento) {
            avisarErro('Selecione a consulta.');
            return;
        }
        imprimirDocumento();
    };

    const fecharFormulario = () => {
        setUsando(false);
        setPacienteId('');
    };

    return (
        <div className="template-card">
            <div className="doc-modelo-oculto">
                <Documento ref={modeloEmBrancoRef} psicologo={psicologo} />
                <Documento ref={documentoRef} psicologo={psicologo} paciente={paciente} atendimento={atendimento} />
            </div>

            <div className="template-card-header-modelosDeclaracoes">
                <h2 className="template-titulo">{modelo.titulo}</h2>
                <span className={`template-categoria ${modelo.categoria.toLowerCase()}`}>
                    {modelo.categoria}
                </span>
            </div>

            <p className="template-descricao">{modelo.descricao}</p>

            {usando ? (
                <div className="template-form">
                    <div className="template-campo">
                        <label htmlFor={`${modelo.id}-paciente`}>Paciente</label>
                        <select
                            id={`${modelo.id}-paciente`}
                            value={pacienteId}
                            onChange={(e) => setPacienteId(e.target.value)}
                        >
                            <option value="">
                                {pacientes.length > 0 ? 'Selecione o paciente' : 'Nenhum paciente cadastrado'}
                            </option>
                            {pacientes.map(p => (
                                <option key={p.lookupId} value={p.lookupId}>{p.nome}</option>
                            ))}
                        </select>
                    </div>

                    {modelo.exigeConsulta && pacienteId && (
                        <div className="template-campo">
                            <label htmlFor={`${modelo.id}-consulta`}>Consulta</label>
                            <select
                                id={`${modelo.id}-consulta`}
                                value={atendimentoId}
                                onChange={(e) => setAtendimentoId(e.target.value)}
                            >
                                <option value="">
                                    {atendimentos.length > 0 ? 'Selecione a consulta' : 'Nenhuma consulta realizada'}
                                </option>
                                {atendimentos.map(a => (
                                    <option key={a.lookupId} value={a.lookupId}>
                                        {`${formatarData(a.data)} às ${formatarHorario(a.data)} - ${a.localidade}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="template-form-acoes">
                        <button type="button" className="botao-cancelar-template" onClick={fecharFormulario}>
                            Cancelar
                        </button>
                        <button type="button" className="botao-usar-template" onClick={gerarDocumento}>
                            <FontAwesomeIcon icon={faPrint} className="icone-botao" />
                            Gerar Documento
                        </button>
                    </div>
                </div>
            ) : (
                <div className="template-acoes">
                    <button className="botao-usar-template" onClick={() => setUsando(true)}>
                        <FontAwesomeIcon icon={faFileAlt} className="icone-botao" />
                        Usar Template
                    </button>
                    <button
                        className="botao-imprimir"
                        onClick={() => imprimirModeloEmBranco()}
                        title="Imprimir modelo em branco"
                        aria-label="Imprimir modelo em branco"
                    >
                        <FontAwesomeIcon icon={faPrint} />
                    </button>
                </div>
            )}
        </div>
    );
};

function ModelosDeclaracoes() {
    const [pacientes, setPacientes] = useState([]);
    const psicologo = obterPsicologoLogado();
    const { avisarErro } = useAvisos();

    useEffect(() => {
        api.get(`/psicologos/pacientes/${obterPsicologoLogado().lookupId}`)
            .then(response => {
                const ordenados = [...response.data].sort((a, b) => a.nome.localeCompare(b.nome));
                setPacientes(ordenados);
            })
            .catch(error => {
                console.error('Erro ao buscar a lista de pacientes', error);
                avisarErro(ERRO_CARREGAR);
            });
    }, [avisarErro]);

    return (
        <div className="tela-container">
            <div className="templates-grade">
                {templatesDisponiveis.map((modelo) => (
                    <ModeloCard key={modelo.id} modelo={modelo} pacientes={pacientes} psicologo={psicologo} />
                ))}
            </div>
        </div>
    );
}

export default ModelosDeclaracoes;
