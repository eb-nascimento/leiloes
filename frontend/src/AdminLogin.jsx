import React, { useEffect, useState } from 'react';
import AdminLotes from './AdminLotes';
import {
  acompanharAdmin,
  entrarAdmin,
  enviarVerificacaoAdmin,
  sairAdmin,
} from './auth';
import { verificarAdministracao } from './lotesApi';

export default function AdminLogin({ voltar, aoCadastrar }) {
  const [usuario, setUsuario] = useState(null);
  const [estado, setEstado] = useState('carregando');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let ativo = true;
    const cancelar = acompanharAdmin(
      async (conta) => {
        if (!ativo) return;
        setUsuario(conta);
        setErro('');
        if (!conta) {
          setEstado('login');
          return;
        }
        if (!conta.emailVerified) {
          setEstado('verificacao');
          return;
        }
        setEstado('carregando');
        try {
          await verificarAdministracao(conta);
          if (ativo) setEstado('permitido');
        } catch (error) {
          if (!ativo) return;
          setErro(error.message || 'Não foi possível verificar seu acesso.');
          setEstado('negado');
        }
      },
      () => {
        if (ativo) {
          setErro('Não foi possível iniciar a autenticação.');
          setEstado('login');
        }
      },
    );
    return () => {
      ativo = false;
      cancelar();
    };
  }, []);

  const entrar = async (event) => {
    event.preventDefault();
    setErro('');
    setOcupado(true);
    try {
      await entrarAdmin(email.trim(), senha);
      setSenha('');
    } catch {
      setErro(
        'Não foi possível entrar. Confira o e-mail, a senha e a conexão.',
      );
    } finally {
      setOcupado(false);
    }
  };

  const verificarEmail = async () => {
    setErro('');
    setMensagem('');
    setOcupado(true);
    try {
      await enviarVerificacaoAdmin(usuario);
      setMensagem('Enviamos um link de verificação. Confira seu e-mail.');
    } catch {
      setErro('Não foi possível enviar o e-mail. Tente novamente mais tarde.');
    } finally {
      setOcupado(false);
    }
  };

  const confirmarEmail = async () => {
    setErro('');
    setOcupado(true);
    try {
      await usuario.reload();
      if (!usuario.emailVerified) {
        setErro('O e-mail ainda não foi verificado.');
        return;
      }
      await usuario.getIdToken(true);
      await verificarAdministracao(usuario);
      setEstado('permitido');
    } catch (error) {
      setErro(error.message || 'Não foi possível verificar seu acesso.');
    } finally {
      setOcupado(false);
    }
  };

  const sair = async () => {
    setOcupado(true);
    try {
      await sairAdmin();
      setMensagem('');
    } catch {
      setErro('Não foi possível sair. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  };

  if (estado === 'permitido')
    return (
      <>
        <div className="container">
          <button className="text-link" onClick={sair} disabled={ocupado}>
            Sair da administração
          </button>
        </div>
        <AdminLotes
          voltar={voltar}
          usuario={usuario}
          aoCadastrar={aoCadastrar}
        />
      </>
    );

  return (
    <main className="container form-page">
      <button className="back" onClick={voltar}>
        ← Voltar para lotes
      </button>
      <div className="form-layout">
        <section>
          <h1>Entrada da administração</h1>
          <p>Acesso exclusivo para administrar os lotes.</p>
          {estado === 'carregando' && (
            <p role="status">Verificando acesso...</p>
          )}
          {erro && (
            <p className="field-error" role="alert">
              {erro}
            </p>
          )}
          {mensagem && <p role="status">{mensagem}</p>}
          {estado === 'login' && (
            <form onSubmit={entrar}>
              <label className="field">
                E-mail
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                Senha
                <input
                  type="password"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  required
                />
              </label>
              <button className="primary" type="submit" disabled={ocupado}>
                {ocupado ? 'Entrando...' : 'Entrar na administração'}
              </button>
            </form>
          )}
          {estado === 'verificacao' && (
            <div>
              <p>
                Confirme o e-mail da conta antes de acessar a administração.
              </p>
              <button
                className="primary"
                onClick={verificarEmail}
                disabled={ocupado}
              >
                Enviar link de verificação
              </button>{' '}
              <button
                className="text-link"
                onClick={confirmarEmail}
                disabled={ocupado}
              >
                Já confirmei
              </button>{' '}
              <button className="text-link" onClick={sair} disabled={ocupado}>
                Usar outra conta
              </button>
            </div>
          )}
          {estado === 'negado' && (
            <button className="text-link" onClick={sair} disabled={ocupado}>
              Usar outra conta
            </button>
          )}
        </section>
        <aside className="form-aside">
          <h2>Quer participar dos leilões?</h2>
          <p>
            Use “Entrar com Google” no cabeçalho para acessar como participante.
          </p>
        </aside>
      </div>
    </main>
  );
}
