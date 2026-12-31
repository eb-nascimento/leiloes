import React, { useEffect, useState } from 'react';
import { AdminPreview, PerfilPreview } from './PreviewForms';
import { acompanharLogin, entrarComGoogle, sair } from './auth';
import { consultarPerfil, salvarPerfil } from './perfilApi';

// Dados locais apenas para visualizar a interface; não representam leilões reais.
const lots = [
  {
    id: 1,
    type: 'Veículo',
    title: 'Sedã urbano 2021',
    description: 'Veículo fictício para demonstração da plataforma.',
    status: 'Aberto',
    value: 42500,
    bids: 8,
    end: '15 jan 2027, 14h',
    image:
      'https://images.pexels.com/photos/4753032/pexels-photo-4753032.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 2,
    type: 'Veículo',
    title: 'Veículo de passeio 2020',
    description: 'Veículo fictício para demonstração da plataforma.',
    status: 'Em breve',
    value: 29000,
    bids: 0,
    end: '18 jan 2027, 10h',
    image:
      'https://images.pexels.com/photos/7400548/pexels-photo-7400548.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 3,
    type: 'Imóvel',
    title: 'Casa residencial',
    description: 'Imóvel fictício para demonstração da plataforma.',
    status: 'Aberto',
    value: 240000,
    bids: 4,
    end: '20 jan 2027, 15h',
    image:
      'https://images.pexels.com/photos/7587880/pexels-photo-7587880.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 4,
    type: 'Veículo',
    title: 'Veículo de passeio 2019',
    description: 'Veículo fictício para demonstração da plataforma.',
    status: 'Encerrado',
    value: 58000,
    bids: 0,
    end: '10 jan 2027, 16h',
    image:
      'https://images.pexels.com/photos/9827758/pexels-photo-9827758.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
];
const money = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function Card({ lot, open }) {
  return (
    <button className="card" onClick={() => open(lot)}>
      <div className="card-image">
        <img src={lot.image} alt="" loading="lazy" />
        <span className={'badge ' + lot.status.toLowerCase().replace(' ', '-')}>
          {lot.status}
        </span>
      </div>
      <div className="card-body">
        <span className="lot-number">
          Lote {String(lot.id).padStart(3, '0')} • {lot.type}
        </span>
        <h3>{lot.title}</h3>
        <p>Imagem ilustrativa</p>
        <div className="divider" />
        <p>{lot.bids ? 'Lance atual' : 'Valor inicial'}</p>
        <strong>{money(lot.value)}</strong>
        <p className="card-footer">Encerramento: {lot.end}</p>
        <span className="card-action">
          Ver detalhes <span aria-hidden="true">›</span>
        </span>
      </div>
    </button>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [verificandoLogin, setVerificandoLogin] = useState(true);
  const [processandoLogin, setProcessandoLogin] = useState(false);
  const [erroLogin, setErroLogin] = useState('');
  const [perfil, setPerfil] = useState(null);
  const [estadoPerfil, setEstadoPerfil] = useState('ocioso');
  const [tentativaPerfil, setTentativaPerfil] = useState(0);
  const [page, setPage] = useState('list');
  const [selected, setSelected] = useState(null);
  const [type, setType] = useState('Todos');
  const [status, setStatus] = useState('Todos');
  useEffect(() => acompanharLogin(
    (user) => {
      setUsuario(user);
      setVerificandoLogin(false);
    },
    () => {
      setErroLogin('Não foi possível iniciar o login. Confira a configuração e tente novamente.');
      setVerificandoLogin(false);
    },
  ), []);

  useEffect(() => {
    let ativo = true;
    setPerfil(null);
    if (!usuario) {
      setEstadoPerfil('ocioso');
      return () => { ativo = false; };
    }
    setEstadoPerfil('carregando');
    consultarPerfil(usuario).then((resultado) => {
      if (!ativo) return;
      setPerfil(resultado);
      setEstadoPerfil('pronto');
      setPage(resultado.completo ? 'list' : 'profile');
    }).catch(() => {
      if (ativo) setEstadoPerfil('erro');
    });
    return () => { ativo = false; };
  }, [usuario, tentativaPerfil]);

  const concluirCadastro = async (dados) => {
    const resultado = await salvarPerfil(usuario, dados);
    setPerfil(resultado);
    setPage('list');
  };

  const alterarLogin = async () => {
    setProcessandoLogin(true);
    setErroLogin('');
    try {
      if (usuario) {
        await sair();
        setPage('list');
      } else {
        await entrarComGoogle();
      }
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        setErroLogin('A janela de login foi fechada. Tente novamente quando quiser.');
      } else {
        setErroLogin('Não foi possível entrar ou sair. Confira sua conexão e tente novamente.');
      }
    } finally {
      setProcessandoLogin(false);
    }
  };
  const filtered = lots.filter(
    (l) =>
      (type === 'Todos' || l.type === type) &&
      (status === 'Todos' || l.status === status),
  );
  const go = (next) => {
    setPage(next);
    window.scrollTo(0, 0);
  };
  return (
    <>
      <header>
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => go('list')}
            aria-label="Leva, página inicial"
          >
            <span className="brand-word">
              leva<span>.</span>
            </span>
            <small>leilões</small>
          </button>
          <nav aria-label="Navegação principal">
            <button onClick={() => go('list')}>Explorar lotes</button>
            <button onClick={() => go('admin')}>Administração</button>
          </nav>
          {usuario && <button className="profile-link" onClick={() => go('profile')}>Ver cadastro</button>}
          <button className="login" onClick={alterarLogin} disabled={verificandoLogin || processandoLogin}>
            {verificandoLogin ? 'Verificando...' : processandoLogin ? 'Aguarde...' : usuario ? 'Sair' : 'Entrar com Google'}
          </button>
        </div>
      </header>
      <div className="notice" role="status">
        Prévia visual · Lotes fictícios. Lances ainda não estão integrados.
      </div>
      {usuario && <div className="notice" role="status">Conectado como {usuario.email || usuario.displayName || 'usuário'}</div>}
      {erroLogin && <div className="notice field-error" role="alert">{erroLogin}</div>}
      {estadoPerfil === 'carregando' && <div className="notice" role="status">Consultando seu cadastro...</div>}
      {estadoPerfil === 'erro' && <div className="notice" role="alert">
        Não foi possível consultar seu cadastro. Verifique se a API está disponível.{' '}
        <button onClick={() => setTentativaPerfil((valor) => valor + 1)}>Tentar novamente</button>
      </div>}
      {page === 'list' && (
        <>
          <section className="hero">
            <div className="container hero-inner">
              <div>
                <h1>Encontre seu próximo lote.</h1>
                <p>
                  Explore veículos e imóveis em leilão, com as informações que
                  você precisa em um só lugar.
                </p>
                <a className="hero-link" href="#lotes">
                  Ver lotes disponíveis
                </a>
              </div>
              <div
                className="hero-photo"
                role="img"
                aria-label="Veículo ilustrativo"
              ></div>
            </div>
          </section>
          <main className="container" id="lotes">
            <div className="section-heading">
              <div>
                <h2>Lotes em destaque</h2>
                <p>Encontre um lote para você.</p>
              </div>
              <span className="result-count" role="status" aria-live="polite">
                {filtered.length}{' '}
                {filtered.length === 1
                  ? 'lote encontrado'
                  : 'lotes encontrados'}
              </span>
            </div>
            <div className="filters">
              <label>
                Tipo
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option>Todos</option>
                  <option>Veículo</option>
                  <option>Imóvel</option>
                </select>
              </label>
              <label>
                Situação
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option>Todos</option>
                  <option>Em breve</option>
                  <option>Aberto</option>
                  <option>Encerrado</option>
                </select>
              </label>
              <button
                className="clear"
                onClick={() => {
                  setType('Todos');
                  setStatus('Todos');
                }}
              >
                Limpar filtros
              </button>
            </div>
            {filtered.length ? (
              <div className="grid">
                {filtered.map((lot) => (
                  <Card
                    key={lot.id}
                    lot={lot}
                    open={(l) => {
                      setSelected(l);
                      go('detail');
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="empty">
                Nenhum lote encontrado. Experimente alterar os filtros.
              </div>
            )}
          </main>
        </>
      )}
      {page === 'detail' && selected && (
        <main className="container detail">
          <button className="back" onClick={() => go('list')}>
            ← Voltar para lotes
          </button>
          <div className="detail-grid">
            <div>
              <div className="detail-image">
                <img
                  src={selected.image}
                  alt={`Imagem ilustrativa: ${selected.title}`}
                />
              </div>
              <div className="panel">
                <h2>Descrição</h2>
                <p>{selected.description}</p>
                <p>As informações e datas desta prévia são ilustrativas.</p>
              </div>
              <div className="panel">
                <h2>Histórico de lances</h2>
                <p>O histórico será exibido após a integração com a API.</p>
              </div>
            </div>
            <aside>
              <div className="panel">
                <span className="badge">{selected.status}</span>
                <p className="eyebrow detail-id">
                  LOTE {String(selected.id).padStart(3, '0')} ·{' '}
                  {selected.type.toUpperCase()}
                </p>
                <h1>{selected.title}</h1>
                <p>Encerramento ilustrativo: {selected.end}</p>
                <div className="divider" />
                <p>{selected.bids ? 'Lance atual' : 'Valor inicial'}</p>
                <strong className="price">{money(selected.value)}</strong>
                <p>Tempo restante e lance mínimo serão calculados pela API.</p>
                {selected.status === 'Encerrado' && !selected.bids && (
                  <p>Sem arrematante</p>
                )}
                <label className="bid-label">
                  Seu lance
                  <input type="text" placeholder="R$ 0,00" disabled />
                </label>
                <button className="primary" disabled>
                  Dar lance
                </button>
                <p className="hint">
                  Entre e conclua seu cadastro para participar. A integração
                  ainda não está disponível.
                </p>
                <button className="text-link" onClick={() => go('profile')}>
                  Conhecer o cadastro
                </button>
              </div>
            </aside>
          </div>
        </main>
      )}
      {page === 'admin' && (
        <AdminPreview voltar={() => go('list')} lots={lots} />
      )}
      {page === 'profile' && <PerfilPreview
        key={usuario?.uid || 'visitante'}
        voltar={() => go('list')}
        perfil={perfil}
        conectado={Boolean(usuario) && estadoPerfil === 'pronto'}
        salvar={concluirCadastro}
      />}
      <footer>
        <div className="container footer-inner">
          <div>
            <strong>
              leva<span>.</span>
            </strong>
            <p>Uma nova forma de encontrar oportunidades.</p>
          </div>
          <p>Projeto demonstrativo · Dados fictícios</p>
        </div>
      </footer>
    </>
  );
}
