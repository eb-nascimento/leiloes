const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

async function requisicaoAdministrativa(usuario, caminho, opcoes = {}) {
  const token = await usuario.getIdToken();
  const resposta = await fetch(`${apiBase}${caminho}`, {
    ...opcoes,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!resposta.ok) {
    const detalhes = await resposta.json().catch(() => ({}));
    const campos = detalhes.errors
      ? Object.values(detalhes.errors).flat().join(' ')
      : '';
    const mensagem =
      resposta.status === 401
        ? 'Sua sessão expirou. Entre novamente.'
        : resposta.status === 403
          ? 'Acesso restrito ao administrador.'
          : campos ||
            detalhes.detail ||
            'Não foi possível concluir a operação. Tente novamente.';
    const erro = new Error(mensagem);
    erro.status = resposta.status;
    throw erro;
  }
  return resposta.json();
}

export const verificarAdministracao = (usuario) =>
  requisicaoAdministrativa(usuario, '/administracao/acesso');
export const criarLote = (usuario, dados) =>
  requisicaoAdministrativa(usuario, '/lotes', {
    method: 'POST',
    body: JSON.stringify(dados),
  });

export async function listarLotes({ tipo, situacao, signal }) {
  const filtros = new URLSearchParams();
  if (tipo !== 'Todos')
    filtros.set('tipo', tipo === 'Veículo' ? 'veiculo' : 'imovel');
  if (situacao !== 'Todos') {
    filtros.set(
      'situacao',
      { 'Em breve': 'em_breve', Aberto: 'aberto', Encerrado: 'encerrado' }[
        situacao
      ],
    );
  }
  const query = filtros.toString();
  const resposta = await fetch(`${apiBase}/lotes${query ? `?${query}` : ''}`, {
    signal,
  });
  if (!resposta.ok) throw new Error('Não foi possível carregar os lotes.');
  const dados = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('Resposta inválida da API.');
  return dados.map((lote) => ({
    id: lote.id,
    type: lote.tipo === 'veiculo' ? 'Veículo' : 'Imóvel',
    title: lote.titulo,
    description: lote.descricao,
    status: { em_breve: 'Em breve', aberto: 'Aberto', encerrado: 'Encerrado' }[
      lote.situacao
    ],
    value: lote.maiorLance ?? lote.valorInicial,
    bids: lote.quantidadeLances,
    end: new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(new Date(lote.encerramentoUtc)),
    image: lote.imagemUrl,
  }));
}
