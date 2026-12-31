import React, { useEffect, useState } from 'react';
import { criarLote, listarLotes, verificarAdministracao } from './lotesApi';
import { paraUtc } from './horarioBrasilia';

export default function AdminLotes({ voltar, usuario, aoCadastrar }) {
  const [acesso, setAcesso] = useState('carregando');
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [lotes, setLotes] = useState([]);
  const [criando, setCriando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [inicioAgora, setInicioAgora] = useState(false);
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    let ativo = true;
    if (!usuario) {
      setAcesso('sem-login');
      return () => {
        ativo = false;
      };
    }
    setAcesso('carregando');
    setErro('');
    verificarAdministracao(usuario)
      .then(() => listarLotes({ tipo: 'Todos', situacao: 'Todos' }))
      .then((resultado) => {
        if (!ativo) return;
        setLotes(resultado);
        setAcesso('permitido');
      })
      .catch((error) => {
        if (!ativo) return;
        setErro(error.message || 'Não foi possível acessar a administração.');
        setAcesso(error.status === 403 ? 'negado' : 'erro');
      });
    return () => {
      ativo = false;
    };
  }, [usuario, tentativa]);

  const enviar = async (event) => {
    event.preventDefault();
    const formulario = event.currentTarget;
    const campos = new FormData(formulario);
    setErro('');
    setSucesso('');
    setSalvando(true);
    try {
      const dados = {
        tipo: campos.get('tipo'),
        titulo: campos.get('titulo').trim(),
        descricao: campos.get('descricao').trim(),
        imagemUrl: campos.get('imagemUrl').trim(),
        valorInicial: Number(campos.get('valorInicial')),
        incrementoMinimo: Number(campos.get('incrementoMinimo')),
        iniciarAgora: inicioAgora,
        abertura: inicioAgora ? null : paraUtc(campos.get('abertura')),
        encerramento: paraUtc(campos.get('encerramento')),
      };
      await criarLote(usuario, dados);
      formulario.reset();
      setInicioAgora(false);
      setCriando(false);
      setSucesso('Lote cadastrado com sucesso.');
      aoCadastrar();
      setTentativa((valor) => valor + 1);
    } catch (error) {
      setErro(error.message || 'Não foi possível cadastrar o lote.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <main className="container admin">
      <button className="back" onClick={voltar}>
        ← Voltar para lotes
      </button>
      <div className="admin-heading">
        <div>
          <h1>Administração de lotes</h1>
          <p>Consulte e cadastre lotes.</p>
        </div>
        {acesso === 'permitido' && (
          <button
            className="primary"
            onClick={() => {
              setCriando(!criando);
              setErro('');
            }}
          >
            {criando ? 'Ver listagem' : 'Cadastrar lote'}
          </button>
        )}
      </div>
      {acesso === 'sem-login' && (
        <p role="status">
          Entre com sua conta Google para acessar a administração.
        </p>
      )}
      {acesso === 'carregando' && (
        <p role="status">Consultando acesso e lotes...</p>
      )}
      {erro && (
        <p className="field-error" role="alert">
          {erro}
        </p>
      )}
      {acesso === 'erro' && (
        <button
          className="text-link"
          onClick={() => setTentativa((valor) => valor + 1)}
        >
          Tentar novamente
        </button>
      )}
      {sucesso && <p role="status">{sucesso}</p>}
      {acesso === 'permitido' &&
        (criando ? (
          <section className="admin-form">
            <h2>Cadastrar lote</h2>
            <p>Informe as datas e horas no horário de Brasília.</p>
            <form onSubmit={enviar}>
              <div className="form-grid">
                <label className="field">
                  Tipo
                  <select name="tipo" defaultValue="" required>
                    <option value="" disabled>
                      Selecione o tipo
                    </option>
                    <option value="veiculo">Veículo</option>
                    <option value="imovel">Imóvel</option>
                  </select>
                </label>
                <label className="field">
                  Título
                  <input name="titulo" maxLength="200" required />
                </label>
                <label className="field full">
                  Descrição
                  <textarea name="descricao" rows="4" required />
                </label>
                <label className="field">
                  Valor inicial (R$)
                  <input
                    name="valorInicial"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </label>
                <label className="field">
                  Incremento mínimo (R$)
                  <input
                    name="incrementoMinimo"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </label>
                <label className="field full check-field">
                  <input
                    type="checkbox"
                    checked={inicioAgora}
                    onChange={(e) => setInicioAgora(e.target.checked)}
                  />{' '}
                  Iniciar agora
                </label>
                {!inicioAgora && (
                  <label className="field">
                    Abertura
                    <input name="abertura" type="datetime-local" required />
                  </label>
                )}
                <label className="field">
                  Encerramento
                  <input name="encerramento" type="datetime-local" required />
                </label>
                <label className="field full">
                  URL da imagem
                  <input
                    name="imagemUrl"
                    type="url"
                    placeholder="https://..."
                    required
                  />
                </label>
              </div>
              <button className="primary" type="submit" disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar lote'}
              </button>
            </form>
          </section>
        ) : (
          <div className="admin-list">
            <h2>Todos os lotes</h2>
            {lotes.length === 0 && <p>Nenhum lote cadastrado.</p>}
            {lotes.map((lot) => (
              <div className="admin-row" key={lot.id}>
                <div>
                  <strong>{lot.title}</strong>
                  <p>
                    Lote {String(lot.id).padStart(3, '0')} · {lot.type}
                  </p>
                </div>
                <span
                  className={
                    'badge ' + lot.status.toLowerCase().replace(' ', '-')
                  }
                >
                  {lot.status}
                </span>
              </div>
            ))}
          </div>
        ))}
    </main>
  );
}
