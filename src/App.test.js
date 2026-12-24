import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./services/api', () => ({
  __esModule: true,
  default: { get: () => Promise.resolve({ data: [] }) },
}));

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

test('mostra a página não encontrada em endereço inexistente', () => {
  window.history.pushState({}, '', '/endereco-que-nao-existe');

  render(<App />);

  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ir para a página inicial' })).toHaveAttribute('href', '/');
});

test('na página não encontrada, quem está logado volta para o início', () => {
  localStorage.setItem('psicologo', JSON.stringify({ lookupId: '1', nome: 'Ana Teste', email: 'ana@exemplo.com' }));
  window.history.pushState({}, '', '/pacientes');

  render(<App />);

  expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/principal');
});

test.each(['/login', '/cadastro'])('quem está logado e abre %s vai para o início', async (rota) => {
  localStorage.setItem('psicologo', JSON.stringify({ lookupId: '1', nome: 'Ana Teste', email: 'ana@exemplo.com' }));
  window.history.pushState({}, '', rota);

  render(<App />);

  expect(window.location.pathname).toBe('/principal');
  expect(screen.getByRole('heading', { name: 'Bem-vindo(a), Ana!' })).toBeInTheDocument();
  expect(await screen.findByText('Nenhuma consulta agendada.')).toBeInTheDocument();
});
