import './DocumentosModelos.css';
import { formatarData, formatarDataCompleta, formatarDataSemHorario, formatarHorario } from '../../utils/formatacao';

const EmBranco = ({ largura = 'media' }) => <span className={`doc-modelo-em-branco doc-modelo-em-branco-${largura}`} />;

const Valor = ({ children }) => (children ? <strong>{children}</strong> : <EmBranco />);

const Cabecalho = ({ titulo }) => (
    <>
        <header className="doc-modelo-cabecalho">
            <span className="doc-modelo-marca">Cuidar.me</span>
            <span className="doc-modelo-emissao">Emitido em {formatarData(new Date())}</span>
        </header>
        <h1 className="doc-modelo-titulo">{titulo}</h1>
    </>
);

const Assinatura = ({ psicologo }) => (
    <div className="doc-modelo-assinatura">
        <span className="doc-modelo-linha" />
        <strong>{psicologo?.nome}</strong>
        <span>Psicólogo(a)</span>
    </div>
);

const formatarEndereco = (endereco) => {
    if (!endereco?.logradouro) return '';
    const numero = endereco.numero ? `, ${endereco.numero}` : '';
    const cidade = [endereco.cidade, endereco.estado].filter(Boolean).join('/');
    const cep = endereco.cep ? ` - CEP ${endereco.cep}` : '';
    return `${endereco.logradouro}${numero}${cidade ? ` - ${cidade}` : ''}${cep}`;
};

const formatarContato = (contato) => {
    if (!contato?.nome) return '';
    const parentesco = contato.parentesco ? ` (${contato.parentesco})` : '';
    const telefone = contato.telefone ? ` - ${contato.telefone}` : '';
    return `${contato.nome}${parentesco}${telefone}`;
};

const descreverModalidade = (atendimento) => {
    if (!atendimento) return '';
    return atendimento.localidade === 'Online'
        ? ', na modalidade online'
        : `, na modalidade presencial, em ${atendimento.localidade}`;
};

export const DeclaracaoComparecimento = ({ ref, psicologo, paciente, atendimento }) => (
    <div ref={ref} className="doc-modelo">
        <Cabecalho titulo="Declaração de Comparecimento" />

        <p className="doc-modelo-texto">
            Declaro, para os devidos fins, que <Valor>{paciente?.nome}</Valor>, inscrito(a) no
            CPF <Valor>{paciente?.cpf}</Valor>, compareceu a atendimento psicológico no
            dia <Valor>{atendimento && formatarData(atendimento.data)}</Valor>, às{' '}
            <Valor>{atendimento && formatarHorario(atendimento.data)}</Valor>{descreverModalidade(atendimento)}.
        </p>

        <p className="doc-modelo-data">{formatarDataCompleta(new Date())}</p>

        <Assinatura psicologo={psicologo} />
    </div>
);

const camposIdentificacao = (paciente) => [
    ['Nome', paciente?.nome],
    ['CPF', paciente?.cpf],
    ['RG', paciente?.rg],
    ['Data de nascimento', paciente?.dataNascimento && formatarDataSemHorario(paciente.dataNascimento)],
    ['Sexo', paciente?.sexo],
    ['Estado civil', paciente?.estadoCivil],
    ['Grau de instrução', paciente?.grauInstrucao],
    ['Profissão', paciente?.profissao],
    ['Telefone', paciente?.telefone],
    ['Endereço', formatarEndereco(paciente?.enderecoPessoal)],
    ['Contato de emergência', formatarContato(paciente?.contatoEmergencia)],
];

export const ProntuarioPessoal = ({ ref, psicologo, paciente }) => {
    const registros = [...(paciente?.prontuarios || [])]
        .sort((a, b) => new Date(a.dataRegistro) - new Date(b.dataRegistro));

    return (
        <div ref={ref} className="doc-modelo">
            <Cabecalho titulo="Prontuário Pessoal do Paciente" />

            <h2 className="doc-modelo-secao">Identificação</h2>
            <dl className="doc-modelo-identificacao">
                {camposIdentificacao(paciente).map(([rotulo, valor]) => (
                    <div key={rotulo} className="doc-modelo-campo">
                        <dt>{rotulo}</dt>
                        <dd>{valor || <EmBranco largura="cheia" />}</dd>
                    </div>
                ))}
            </dl>

            <h2 className="doc-modelo-secao">Registros de Atendimento</h2>
            {paciente ? (
                registros.length > 0 ? (
                    registros.map((registro) => (
                        <div key={registro.lookupId} className="doc-modelo-registro">
                            <strong>{formatarData(registro.dataRegistro)} às {formatarHorario(registro.dataRegistro)}</strong>
                            <p>{registro.descricao}</p>
                        </div>
                    ))
                ) : (
                    <p className="doc-modelo-texto">Nenhum registro de atendimento.</p>
                )
            ) : (
                [1, 2, 3].map((item) => (
                    <div key={item} className="doc-modelo-registro">
                        <strong>Data: <EmBranco largura="curta" /></strong>
                        <span className="doc-modelo-em-branco doc-modelo-em-branco-cheia" />
                        <span className="doc-modelo-em-branco doc-modelo-em-branco-cheia" />
                        <span className="doc-modelo-em-branco doc-modelo-em-branco-cheia" />
                    </div>
                ))
            )}

            <Assinatura psicologo={psicologo} />
        </div>
    );
};
