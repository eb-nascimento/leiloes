const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export async function listarLotes({ tipo, situacao, signal }) {
  const filtros = new URLSearchParams();
  if (tipo !== 'Todos') filtros.set('tipo', tipo === 'Veículo' ? 'veiculo' : 'imovel');
  if (situacao !== 'Todos') {
    filtros.set('situacao', { 'Em breve': 'em_breve', Aberto: 'aberto', Encerrado: 'encerrado' }[situacao]);
  }
  const query = filtros.toString();
  const resposta = await fetch(`${apiBase}/lotes${query ? `?${query}` : ''}`, { signal });
  if (!resposta.ok) throw new Error('Não foi possível carregar os lotes.');
  const dados = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('Resposta inválida da API.');
  return dados.map((lote) => ({
    id: lote.id,
    type: lote.tipo === 'veiculo' ? 'Veículo' : 'Imóvel',
    title: lote.titulo,
    description: lote.descricao,
    status: { em_breve: 'Em breve', aberto: 'Aberto', encerrado: 'Encerrado' }[lote.situacao],
    value: lote.maiorLance ?? lote.valorInicial,
    bids: lote.quantidadeLances,
    end: new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo',
    }).format(new Date(lote.encerramentoUtc)),
    image: lote.imagemUrl,
  }));
}
