import { render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('exibe a tela inicial com as opções de login e cadastro', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /cuidando da sua/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeInTheDocument();
});

test('redireciona para o login ao acessar página interna sem sessão', () => {
  window.history.pushState({}, '', '/principal');

  render(<App />);

  expect(window.location.pathname).toBe('/login');
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
});
