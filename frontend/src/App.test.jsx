import React from 'react';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { acompanharLogin, entrarComGoogle, sair } from './auth';
import { consultarPerfil, salvarPerfil } from './perfilApi';
import { listarLotes } from './lotesApi';

vi.mock('./auth', () => ({
  acompanharLogin: vi.fn((onChange) => {
    onChange(null);
    return () => {};
  }),
  entrarComGoogle: vi.fn(),
  sair: vi.fn(),
  acompanharAdmin: vi.fn((onChange) => {
    onChange(null);
    return () => {};
  }),
  entrarAdmin: vi.fn(),
  sairAdmin: vi.fn(),
  enviarVerificacaoAdmin: vi.fn(),
}));
vi.mock('./perfilApi', () => ({
  consultarPerfil: vi.fn(),
  salvarPerfil: vi.fn(),
}));
vi.mock('./lotesApi', () => ({
  listarLotes: vi.fn(),
  verificarAdministracao: vi.fn(),
  criarLote: vi.fn(),
}));

const lotes = [
  {
    id: 1,
    type: 'Veículo',
    title: 'Sedã urbano 2021',
    description: 'Carro',
    status: 'Aberto',
    value: 42500,
    bids: 8,
    end: '15/01/2027, 14:00',
    image: 'https://example.com/carro.jpg',
  },
  {
    id: 2,
    type: 'Imóvel',
    title: 'Casa residencial',
    description: 'Casa',
    status: 'Aberto',
    value: 240000,
    bids: 0,
    end: '20/01/2027, 15:00',
    image: 'https://example.com/casa.jpg',
  },
];
beforeEach(() => {
  listarLotes.mockImplementation(async ({ tipo, situacao }) =>
    lotes.filter(
      (lote) =>
        (tipo === 'Todos' || lote.type === tipo) &&
        (situacao === 'Todos' || lote.status === situacao),
    ),
  );
});
afterEach(cleanup);
describe('interface de lotes', () => {
  it('solicita e exibe lotes filtrados pelo tipo selecionado', async () => {
    render(<App />);
    await screen.findByText('Sedã urbano 2021');
    fireEvent.change(screen.getByLabelText('Tipo'), {
      target: { value: 'Imóvel' },
    });
    await waitFor(() =>
      expect(screen.queryByText('Sedã urbano 2021')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('Casa residencial')).toBeInTheDocument();
    expect(listarLotes).toHaveBeenLastCalledWith(
      expect.objectContaining({ tipo: 'Imóvel' }),
    );
  });
  it('abre os detalhes e informa que o lance ainda não está disponível', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(
      await screen.findByRole('button', { name: /Sedã urbano 2021/ }),
    );
    expect(
      screen.getByRole('heading', { name: 'Sedã urbano 2021' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dar lance' })).toBeDisabled();
    vi.restoreAllMocks();
  });
  it('orienta o preenchimento de CPF sem afirmar que o cadastro foi salvo', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(
      await screen.findByRole('button', { name: /Sedã urbano 2021/ }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Conhecer o cadastro' }),
    );
    const cpf = screen.getByLabelText('CPF');
    fireEvent.change(cpf, { target: { value: '12345678900' } });
    fireEvent.blur(cpf);
    expect(
      screen.getByText('Informe um CPF válido com 11 dígitos.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Salvar cadastro' }),
    ).toBeDisabled();
    fireEvent.change(cpf, { target: { value: '52998224725' } });
    expect(
      screen.queryByText('Informe um CPF válido com 11 dígitos.'),
    ).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });
  it('informa quando a API não retorna lotes', async () => {
    listarLotes.mockResolvedValueOnce([]);
    render(<App />);
    expect(
      await screen.findByText(/Nenhum lote encontrado/),
    ).toBeInTheDocument();
  });
  it('exibe erro e permite tentar novamente', async () => {
    listarLotes.mockRejectedValueOnce(new Error('API indisponível'));
    render(<App />);
    expect(
      await screen.findByText(/Não foi possível carregar os lotes/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Sedã urbano 2021')).toBeInTheDocument();
  });
  it('solicita login para acessar a administração', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Administração' }));
    expect(
      await screen.findByRole('heading', { name: 'Entrada da administração' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Entrar na administração' }),
    ).toBeEnabled();
    expect(
      screen.queryByRole('button', { name: 'Cadastrar lote' }),
    ).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });
});

describe('login', () => {
  it('inicia o login Google ao clicar em entrar', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com Google' }));
    expect(entrarComGoogle).toHaveBeenCalled();
  });

  it('abre cadastro quando o perfil está incompleto e salva', async () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ uid: 'novo', email: 'novo@example.com' });
      return () => {};
    });
    consultarPerfil.mockResolvedValueOnce({ completo: false });
    salvarPerfil.mockResolvedValueOnce({
      completo: true,
      nome: 'Pessoa',
      cpf: '52998224725',
    });
    render(<App />);
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Complete seu cadastro' }),
      ).toBeInTheDocument(),
    );
    fireEvent.change(screen.getByLabelText('Nome completo'), {
      target: { value: 'Pessoa' },
    });
    fireEvent.change(screen.getByLabelText('CPF'), {
      target: { value: '52998224725' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar cadastro' }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Lotes em destaque' }),
      ).toBeInTheDocument(),
    );
    expect(salvarPerfil).toHaveBeenCalledWith(
      expect.objectContaining({ uid: 'novo' }),
      { nome: 'Pessoa', cpf: '52998224725' },
    );
  });

  it('mantém a lista para perfil completo e permite sair', async () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ email: 'pessoa@example.com' });
      return () => {};
    });
    consultarPerfil.mockResolvedValueOnce({ completo: true, nome: 'Pessoa' });
    render(<App />);
    expect(
      screen.getByText('Conectado como pessoa@example.com'),
    ).toBeInTheDocument();
    await waitFor(() => expect(consultarPerfil).toHaveBeenCalled());
    await screen.findByRole('heading', { name: 'Lotes em destaque' });
    expect(
      screen.queryByRole('heading', { name: 'Complete seu cadastro' }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(sair).toHaveBeenCalled();
  });

  it('mostra erro ao falhar a consulta e permite tentar novamente', async () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ email: 'pessoa@example.com' });
      return () => {};
    });
    consultarPerfil
      .mockRejectedValueOnce(new Error('API indisponível'))
      .mockResolvedValueOnce({ completo: false });
    render(<App />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Tentar novamente' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Complete seu cadastro' }),
    ).toBeInTheDocument();
  });
});
