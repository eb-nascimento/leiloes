import React from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AdminLogin from './AdminLogin';
import { acompanharAdmin, entrarAdmin, enviarVerificacaoAdmin } from './auth';
import { verificarAdministracao } from './lotesApi';

vi.mock('./auth', () => ({
  acompanharAdmin: vi.fn(),
  entrarAdmin: vi.fn(),
  enviarVerificacaoAdmin: vi.fn(),
  sairAdmin: vi.fn(),
}));
vi.mock('./lotesApi', () => ({
  verificarAdministracao: vi.fn(),
  listarLotes: vi.fn().mockResolvedValue([]),
  criarLote: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  acompanharAdmin.mockImplementation((onChange) => {
    onChange(null);
    return () => {};
  });
});
afterEach(cleanup);

it('envia e-mail e senha ao Firebase e mostra falha sem expor detalhes', async () => {
  entrarAdmin.mockRejectedValue(new Error('erro interno'));
  render(<AdminLogin voltar={() => {}} aoCadastrar={() => {}} />);
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'admin@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Senha'), {
    target: { value: 'teste-ficticio' },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Entrar na administração' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Não foi possível entrar',
  );
  expect(entrarAdmin).toHaveBeenCalledWith(
    'admin@example.com',
    'teste-ficticio',
  );
});

it('pede verificação de e-mail antes de acessar a API', async () => {
  const usuario = { emailVerified: false };
  acompanharAdmin.mockImplementationOnce((onChange) => {
    onChange(usuario);
    return () => {};
  });
  enviarVerificacaoAdmin.mockResolvedValue();
  render(<AdminLogin voltar={() => {}} aoCadastrar={() => {}} />);
  fireEvent.click(
    await screen.findByRole('button', { name: 'Enviar link de verificação' }),
  );
  expect(
    await screen.findByText(
      'Enviamos um link de verificação. Confira seu e-mail.',
    ),
  ).toBeInTheDocument();
  expect(enviarVerificacaoAdmin).toHaveBeenCalledWith(usuario);
  expect(verificarAdministracao).not.toHaveBeenCalled();
});

it('abre administração só após o servidor autorizar a conta', async () => {
  const usuario = { emailVerified: true, uid: 'admin' };
  acompanharAdmin.mockImplementationOnce((onChange) => {
    onChange(usuario);
    return () => {};
  });
  verificarAdministracao.mockResolvedValue({ autorizado: true });
  render(<AdminLogin voltar={() => {}} aoCadastrar={() => {}} />);
  expect(
    await screen.findByRole('heading', { name: 'Administração de lotes' }),
  ).toBeInTheDocument();
  await waitFor(() =>
    expect(verificarAdministracao).toHaveBeenCalledWith(usuario),
  );
});

it('não abre a administração quando a API recusa a conta', async () => {
  acompanharAdmin.mockImplementationOnce((onChange) => {
    onChange({ emailVerified: true, uid: 'outro' });
    return () => {};
  });
  verificarAdministracao.mockRejectedValue(new Error('Acesso restrito ao administrador.'));
  render(<AdminLogin voltar={() => {}} aoCadastrar={() => {}} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Acesso restrito ao administrador.');
  expect(screen.queryByRole('heading', { name: 'Administração de lotes' })).not.toBeInTheDocument();
});
