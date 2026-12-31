import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AdminLotes from './AdminLotes';
import { criarLote, listarLotes, verificarAdministracao } from './lotesApi';
import { paraUtc } from './horarioBrasilia';

vi.mock('./lotesApi', () => ({
  criarLote: vi.fn(),
  listarLotes: vi.fn(),
  verificarAdministracao: vi.fn(),
}));
const usuario = { uid: 'admin' };
beforeEach(() => {
  vi.clearAllMocks();
  verificarAdministracao.mockResolvedValue({ autorizado: true });
  listarLotes.mockResolvedValue([]);
});
afterEach(cleanup);

it('nega acesso ao usuário sem permissão', async () => {
  verificarAdministracao.mockRejectedValue(
    Object.assign(new Error('Acesso restrito ao administrador.'), {
      status: 403,
    }),
  );
  render(
    <AdminLotes usuario={usuario} voltar={() => {}} aoCadastrar={() => {}} />,
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Acesso restrito ao administrador.',
  );
  expect(
    screen.queryByRole('button', { name: 'Cadastrar lote' }),
  ).not.toBeInTheDocument();
});

it('cadastra, usa horário de Brasília e atualiza a lista', async () => {
  const atualizar = vi.fn();
  criarLote.mockResolvedValue({ id: 1 });
  render(
    <AdminLotes usuario={usuario} voltar={() => {}} aoCadastrar={atualizar} />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Cadastrar lote' }),
  );
  fireEvent.change(screen.getByLabelText('Tipo'), {
    target: { value: 'imovel' },
  });
  fireEvent.change(screen.getByLabelText('Título'), {
    target: { value: 'Casa' },
  });
  fireEvent.change(screen.getByLabelText('Descrição'), {
    target: { value: 'Casa fictícia' },
  });
  fireEvent.change(screen.getByLabelText('Valor inicial (R$)'), {
    target: { value: '1000' },
  });
  fireEvent.change(screen.getByLabelText('Incremento mínimo (R$)'), {
    target: { value: '100' },
  });
  fireEvent.change(screen.getByLabelText('Abertura'), {
    target: { value: '2027-01-05T10:00' },
  });
  fireEvent.change(screen.getByLabelText('Encerramento'), {
    target: { value: '2027-01-06T10:00' },
  });
  fireEvent.change(screen.getByLabelText('URL da imagem'), {
    target: { value: 'https://example.com/casa.jpg' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar lote' }));
  await waitFor(() =>
    expect(criarLote).toHaveBeenCalledWith(
      usuario,
      expect.objectContaining({
        tipo: 'imovel',
        abertura: '2027-01-05T13:00:00.000Z',
        encerramento: '2027-01-06T13:00:00.000Z',
      }),
    ),
  );
  expect(
    await screen.findByText('Lote cadastrado com sucesso.'),
  ).toBeInTheDocument();
  expect(atualizar).toHaveBeenCalled();
});

it('envia iniciar agora e exibe erros da API', async () => {
  criarLote.mockRejectedValue(
    new Error('O encerramento deve ser posterior à abertura.'),
  );
  render(
    <AdminLotes usuario={usuario} voltar={() => {}} aoCadastrar={() => {}} />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Cadastrar lote' }),
  );
  fireEvent.change(screen.getByLabelText('Tipo'), {
    target: { value: 'veiculo' },
  });
  fireEvent.change(screen.getByLabelText('Título'), {
    target: { value: 'Carro' },
  });
  fireEvent.change(screen.getByLabelText('Descrição'), {
    target: { value: 'Descrição' },
  });
  fireEvent.change(screen.getByLabelText('Valor inicial (R$)'), {
    target: { value: '100' },
  });
  fireEvent.change(screen.getByLabelText('Incremento mínimo (R$)'), {
    target: { value: '10' },
  });
  fireEvent.click(screen.getByLabelText('Iniciar agora'));
  fireEvent.change(screen.getByLabelText('Encerramento'), {
    target: { value: '2027-01-06T10:00' },
  });
  fireEvent.change(screen.getByLabelText('URL da imagem'), {
    target: { value: 'https://example.com/a.jpg' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar lote' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'O encerramento deve ser posterior à abertura.',
  );
  expect(criarLote).toHaveBeenCalledWith(
    usuario,
    expect.objectContaining({ iniciarAgora: true, abertura: null }),
  );
});

it('converte o horário de Brasília sem depender do fuso do navegador', () => {
  expect(paraUtc('2027-01-05T10:00')).toBe('2027-01-05T13:00:00.000Z');
});
