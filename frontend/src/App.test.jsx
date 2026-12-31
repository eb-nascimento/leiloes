import React from 'react';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { acompanharLogin, entrarComGoogle, sair } from './auth';
import { consultarPerfil, salvarPerfil } from './perfilApi';

vi.mock('./auth', () => ({
  acompanharLogin: vi.fn((onChange) => {
    onChange(null);
    return () => {};
  }),
  entrarComGoogle: vi.fn(),
  sair: vi.fn(),
}));
vi.mock('./perfilApi', () => ({ consultarPerfil: vi.fn(), salvarPerfil: vi.fn() }));

afterEach(cleanup);
describe('interface de lotes', () => {
  it('filtra os lotes pelo tipo selecionado', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Tipo'), {
      target: { value: 'Imóvel' },
    });
    expect(screen.getByText('Casa residencial')).toBeInTheDocument();
    expect(screen.queryByText('Sedã urbano 2021')).not.toBeInTheDocument();
  });
  it('abre os detalhes e informa que o lance ainda não está disponível', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sedã urbano 2021/ }));
    expect(
      screen.getByRole('heading', { name: 'Sedã urbano 2021' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dar lance' })).toBeDisabled();
    vi.restoreAllMocks();
  });
  it('orienta o preenchimento de CPF sem afirmar que o cadastro foi salvo', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sedã urbano 2021/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Conhecer o cadastro' }));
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
  it('mostra os campos administrativos sem permitir cadastro fictício', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Administração' }));
    fireEvent.click(screen.getByRole('button', { name: 'Prévia do cadastro' }));
    expect(screen.getByLabelText('URL da imagem')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Cadastrar lote' }),
    ).toBeDisabled();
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
    salvarPerfil.mockResolvedValueOnce({ completo: true, nome: 'Pessoa', cpf: '52998224725' });
    render(<App />);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Complete seu cadastro' })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'Pessoa' } });
    fireEvent.change(screen.getByLabelText('CPF'), { target: { value: '52998224725' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar cadastro' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Lotes em destaque' })).toBeInTheDocument());
    expect(salvarPerfil).toHaveBeenCalledWith(expect.objectContaining({ uid: 'novo' }), { nome: 'Pessoa', cpf: '52998224725' });
  });

  it('mantém a lista para perfil completo e permite sair', async () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ email: 'pessoa@example.com' });
      return () => {};
    });
    consultarPerfil.mockResolvedValueOnce({ completo: true, nome: 'Pessoa' });
    render(<App />);
    expect(screen.getByText('Conectado como pessoa@example.com')).toBeInTheDocument();
    await waitFor(() => expect(consultarPerfil).toHaveBeenCalled());
    await screen.findByRole('heading', { name: 'Lotes em destaque' });
    expect(screen.queryByRole('heading', { name: 'Complete seu cadastro' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(sair).toHaveBeenCalled();
  });

  it('mostra erro ao falhar a consulta e permite tentar novamente', async () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ email: 'pessoa@example.com' });
      return () => {};
    });
    consultarPerfil.mockRejectedValueOnce(new Error('API indisponível')).mockResolvedValueOnce({ completo: false });
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('heading', { name: 'Complete seu cadastro' })).toBeInTheDocument();
  });
});
