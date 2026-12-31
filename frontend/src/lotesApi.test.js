import { afterEach, expect, it, vi } from 'vitest';
import { listarLotes } from './lotesApi';

afterEach(() => vi.unstubAllGlobals());

it('envia filtros e adapta os dados retornados pela API', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [{
    id: 7, tipo: 'imovel', titulo: 'Casa', descricao: 'Exemplo', imagemUrl: 'https://example.com/a.jpg',
    situacao: 'aberto', valorInicial: 100, maiorLance: 150, quantidadeLances: 2,
    encerramentoUtc: '2027-01-15T17:00:00Z',
  }] });
  vi.stubGlobal('fetch', fetchMock);
  const lotes = await listarLotes({ tipo: 'Imóvel', situacao: 'Aberto' });
  expect(fetchMock).toHaveBeenCalledWith('/api/lotes?tipo=imovel&situacao=aberto', expect.any(Object));
  expect(lotes[0]).toMatchObject({ id: 7, type: 'Imóvel', status: 'Aberto', value: 150, bids: 2 });
  expect(lotes[0].end).toContain('14:00');
});
