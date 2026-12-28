import { useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faEnvelope, faPencilAlt, faLock, faKey, faClock } from '@fortawesome/free-solid-svg-icons';
import './Perfil.css';
import api from '../../services/api';
import { obterPsicologoLogado, atualizarSessao } from '../../services/sessao';
import { SENHA_VALIDA } from '../../utils/senha';
import { useAvisos } from '../Avisos/Avisos';
import Pagina from '../Pagina/Pagina';

const formatarValidade = (instante) => {
    const data = instante ? new Date(instante) : null;
    if (!data || Number.isNaN(data.getTime())) return null;
    return data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
};

const Perfil = () => {
    const { avisarSucesso, avisarErro } = useAvisos();
    const [psicologo, setPsicologo] = useState(obterPsicologoLogado());
    const [editando, setEditando] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [form, setForm] = useState({ nome: '', email: '', senhaAtual: '', novaSenha: '' });

    const iniciarEdicao = () => {
        setForm({ nome: psicologo?.nome || '', email: psicologo?.email || '', senhaAtual: '', novaSenha: '' });
        setEditando(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((anterior) => ({ ...anterior, [name]: value }));
    };

    const handleSalvar = async (e) => {
        e.preventDefault();

        if (!form.nome.trim() || !form.email.trim()) {
            avisarErro('Preencha nome e e-mail.');
            return;
        }
        if (!form.senhaAtual) {
            avisarErro('Informe sua senha atual para confirmar as alterações.');
            return;
        }
        if (form.novaSenha && !SENHA_VALIDA.test(form.novaSenha)) {
            avisarErro('A nova senha deve ter no mínimo 8 caracteres, com letras e números.');
            return;
        }

        setSalvando(true);
        try {
            await api.post('/psicologos/login', { email: psicologo.email, senha: form.senhaAtual });
        } catch (error) {
            setSalvando(false);
            avisarErro('Senha atual incorreta.');
            return;
        }

        try {
            const response = await api.patch(`/psicologos/atualizar/${psicologo.lookupId}`, {
                nome: form.nome.trim(),
                email: form.email.trim(),
                senha: form.novaSenha || form.senhaAtual,
            });
            atualizarSessao(response.data);
            setPsicologo(response.data);
            setEditando(false);
            avisarSucesso('Perfil atualizado com sucesso!');
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            const status = error.response?.status;
            if (status === 409) {
                avisarErro('Este e-mail já está em uso.');
            } else if (status === 400) {
                avisarErro('Dados inválidos. Verifique o e-mail e a senha.');
            } else {
                avisarErro('Não foi possível atualizar o perfil.');
            }
        } finally {
            setSalvando(false);
        }
    };

    const validadeSessao = formatarValidade(psicologo?.expiraEm);

    return (
        <Pagina className="perfil-pagina" titulo="Meu perfil" subtitulo="Gerencie suas informações de acesso.">
            <div className="perfil-card">
                <div className="perfil-identidade">
                    <div className="perfil-avatar">
                        <span>{psicologo?.nome?.charAt(0)}{psicologo?.nome?.split(' ')[1]?.charAt(0)}</span>
                    </div>
                    <div>
                        <h2 className="perfil-nome">{psicologo?.nome}</h2>
                        <p className="perfil-email">{psicologo?.email}</p>
                    </div>
                </div>

                {editando ? (
                    <form className="perfil-form" onSubmit={handleSalvar}>
                        <div className="info-section">
                            <div className="info-field">
                                <label className="info-label" htmlFor="perfil-nome">
                                    <FontAwesomeIcon icon={faUser} /> Nome Completo
                                </label>
                                <input id="perfil-nome" className="info-value perfil-input" name="nome" value={form.nome} onChange={handleChange} />
                            </div>

                            <div className="info-field">
                                <label className="info-label" htmlFor="perfil-email">
                                    <FontAwesomeIcon icon={faEnvelope} /> E-mail
                                </label>
                                <input id="perfil-email" type="email" className="info-value perfil-input" name="email" value={form.email} onChange={handleChange} />
                            </div>

                            <div className="info-field">
                                <label className="info-label" htmlFor="perfil-senha-atual">
                                    <FontAwesomeIcon icon={faLock} /> Senha Atual
                                </label>
                                <input id="perfil-senha-atual" type="password" className="info-value perfil-input" name="senhaAtual" value={form.senhaAtual} onChange={handleChange} autoComplete="current-password" />
                            </div>

                            <div className="info-field">
                                <label className="info-label" htmlFor="perfil-nova-senha">
                                    <FontAwesomeIcon icon={faKey} /> Nova Senha (opcional)
                                </label>
                                <input id="perfil-nova-senha" type="password" className="info-value perfil-input" name="novaSenha" value={form.novaSenha} onChange={handleChange} autoComplete="new-password" placeholder="Mínimo 8 caracteres, com letras e números" />
                            </div>
                        </div>

                        <div className="perfil-acoes">
                            <button type="button" className="perfil-cancelar-button" onClick={() => setEditando(false)} disabled={salvando}>
                                Cancelar
                            </button>
                            <button type="submit" className="edit-profile-button" disabled={salvando}>
                                {salvando ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <button className="edit-profile-button perfil-editar" onClick={iniciarEdicao}>
                            <FontAwesomeIcon icon={faPencilAlt} /> Editar Perfil
                        </button>

                        <section className="perfil-dados" aria-labelledby="perfil-dados-titulo">
                            <h3 id="perfil-dados-titulo" className="perfil-secao-titulo">Dados da conta</h3>
                            <dl className="info-section">
                                <div className="info-field">
                                    <dt className="info-label"><FontAwesomeIcon icon={faUser} /> Nome Completo</dt>
                                    <dd className="info-value">{psicologo?.nome}</dd>
                                </div>
                                <div className="info-field">
                                    <dt className="info-label"><FontAwesomeIcon icon={faEnvelope} /> E-mail</dt>
                                    <dd className="info-value">{psicologo?.email}</dd>
                                </div>
                                <div className="info-field">
                                    <dt className="info-label"><FontAwesomeIcon icon={faLock} /> Senha</dt>
                                    <dd className="info-value">
                                        <span aria-hidden="true">••••••••</span>
                                        <span className="perfil-dica">Para trocar, use Editar Perfil.</span>
                                    </dd>
                                </div>
                                {validadeSessao && (
                                    <div className="info-field">
                                        <dt className="info-label"><FontAwesomeIcon icon={faClock} /> Sessão válida até</dt>
                                        <dd className="info-value">{validadeSessao}</dd>
                                    </div>
                                )}
                            </dl>
                        </section>
                    </>
                )}
            </div>
        </Pagina>
    );
};

export default Perfil;
