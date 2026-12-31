import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { acompanharLogin, entrarComGoogle, sair } from './auth';

vi.mock('./auth', () => ({
  acompanharLogin: vi.fn((onChange) => {
    onChange(null);
    return () => {};
  }),
  entrarComGoogle: vi.fn(),
  sair: vi.fn(),
}));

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

  it('mostra o usuário autenticado e permite sair', () => {
    acompanharLogin.mockImplementationOnce((onChange) => {
      onChange({ email: 'pessoa@example.com' });
      return () => {};
    });
    render(<App />);
    expect(screen.getByText('Conectado como pessoa@example.com')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(sair).toHaveBeenCalled();
  });
});
