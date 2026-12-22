import { useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faEnvelope, faPencilAlt, faLock, faKey } from '@fortawesome/free-solid-svg-icons';
import './Perfil.css';
import api from '../../services/api';
import { obterPsicologoLogado, iniciarSessao } from '../../services/sessao';
import { useAvisos } from '../Avisos/Avisos';

const SENHA_VALIDA = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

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
            iniciarSessao(response.data);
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

    return (
        <div className="perfil-background">
            <div className="perfil-card">
                <div className="perfil-avatar">
                    <span>{psicologo?.nome?.charAt(0)}{psicologo?.nome?.split(' ')[1]?.charAt(0)}</span>
                </div>
                <h1 className="perfil-title">Perfil do Usuário</h1>
                <p className="perfil-subtitle">
                    Gerencie suas informações
                </p>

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
                        <div className="info-section">
                            <div className="info-field">
                                <label className="info-label">
                                    <FontAwesomeIcon icon={faUser} /> Nome Completo
                                </label>
                                <div className="info-value">{psicologo?.nome}</div>
                            </div>

                            <div className="info-field">
                                <label className="info-label">
                                    <FontAwesomeIcon icon={faEnvelope} /> E-mail
                                </label>
                                <div className="info-value">{psicologo?.email}</div>
                            </div>
                        </div>

                        <button className="edit-profile-button" onClick={iniciarEdicao}>
                            <FontAwesomeIcon icon={faPencilAlt} /> Editar Perfil
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default Perfil;
