import React, { useState } from 'react';

// A validação local orienta o preenchimento. A API deverá validar novamente.
function cpfValido(value) {
  const cpf = value.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let digit = 9; digit < 11; digit++) {
    const sum = cpf
      .slice(0, digit)
      .split('')
      .reduce(
        (total, number, index) => total + Number(number) * (digit + 1 - index),
        0,
      );
    const check = ((sum * 10) % 11) % 10;
    if (check !== Number(cpf[digit])) return false;
  }
  return true;
}

function formatarCpf(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function PerfilPreview({ voltar, perfil, salvar, conectado }) {
  const [nome, setNome] = useState(perfil?.nome || '');
  const [cpf, setCpf] = useState(formatarCpf(perfil?.cpf || ''));
  const [tocado, setTocado] = useState(false);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const erroCpf = tocado && !cpfValido(cpf);
  const enviar = async (event) => {
    event.preventDefault();
    setTocado(true);
    if (!nome.trim() || !cpfValido(cpf)) return;
    setSalvando(true);
    setErro('');
    try {
      await salvar({ nome: nome.trim(), cpf: cpf.replace(/\D/g, '') });
    } catch (error) {
      setErro(error.message || 'Não foi possível salvar. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };
  return (
    <main className="container form-page">
      <button className="back" onClick={voltar}>
        ← Voltar para lotes
      </button>
      <div className="form-layout">
        <section>
          <h1>{perfil?.completo ? 'Seu cadastro' : 'Complete seu cadastro'}</h1>
          <p>
            Antes de dar lances, informe seu nome e CPF. Na demonstração, use
            dados fictícios.
          </p>
          {!conectado && (
            <div className="preview-box" role="note">
              Entre com Google para salvar seu cadastro.
            </div>
          )}
          <form onSubmit={enviar} noValidate>
            <label className="field">
              Nome completo
              <input
                value={nome}
                disabled={perfil?.completo}
                onChange={(e) => setNome(e.target.value)}
                autoComplete="name"
                placeholder="Digite seu nome completo"
              />
            </label>
            <label className="field">
              CPF
              <input
                value={cpf}
                disabled={perfil?.completo}
                onChange={(e) => setCpf(formatarCpf(e.target.value))}
                onBlur={() => setTocado(true)}
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
                aria-invalid={erroCpf}
                aria-describedby="cpf-help"
              />
            </label>
            <p id="cpf-help" className={erroCpf ? 'field-error' : 'field-help'}>
              {erroCpf
                ? 'Informe um CPF válido com 11 dígitos.'
                : 'Para testar, use um CPF fictício válido. A validação não confirma titularidade.'}
            </p>
            {erro && (
              <p className="field-error" role="alert">
                {erro}
              </p>
            )}
            {!perfil?.completo && (
              <button className="primary" disabled={!conectado || salvando}>
                {salvando ? 'Salvando...' : 'Salvar cadastro'}
              </button>
            )}
          </form>
        </section>
        <aside className="form-aside">
          <h2>Como funciona</h2>
          <p>1. Entre com sua conta Google.</p>
          <p>2. Complete seu cadastro no primeiro acesso.</p>
          <p>3. Escolha um lote e acompanhe os lances.</p>
          <p>O e-mail será obtido da conta autenticada.</p>
        </aside>
      </div>
    </main>
  );
}
