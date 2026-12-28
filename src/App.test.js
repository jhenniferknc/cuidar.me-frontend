import { render, screen, within } from '@testing-library/react';
import App from './App';

jest.mock('./services/api', () => ({
  __esModule: true,
  default: { get: () => Promise.resolve({ data: [] }) },
}));

const entrarComoAna = () => {
  localStorage.setItem('psicologo', JSON.stringify({ lookupId: '1', nome: 'Ana Teste', email: 'ana@exemplo.com', token: 'token-da-ana' }));
};

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('exibe a tela inicial com as opções de login e cadastro', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /cuidando da sua/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
  expect(screen.getAllByRole('link', { name: 'Entrar' }).map((link) => link.getAttribute('href'))).toEqual(['/login', '/login']);
});

test('o menu das páginas públicas leva a início, sobre e contato', () => {
  window.history.pushState({}, '', '/sobre');

  render(<App />);

  const menu = screen.getByRole('navigation', { name: 'Principal' });
  expect(within(menu).getByRole('link', { name: 'Sobre' })).toHaveAttribute('aria-current', 'page');
  expect(within(menu).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/');
  expect(within(menu).getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '/contato');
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
  entrarComoAna();
  window.history.pushState({}, '', '/pacientes');

  render(<App />);

  expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/principal');
});

test.each(['/login', '/cadastro'])('quem está logado e abre %s vai para o início', async (rota) => {
  entrarComoAna();
  window.history.pushState({}, '', rota);

  render(<App />);

  expect(window.location.pathname).toBe('/principal');
  expect(screen.getByRole('heading', { name: 'Bem-vindo(a), Ana!' })).toBeInTheDocument();
  expect(await screen.findByText('Nenhuma consulta agendada.')).toBeInTheDocument();
});

test('sessão antiga, sem token, precisa entrar de novo', () => {
  localStorage.setItem('psicologo', JSON.stringify({ lookupId: '1', nome: 'Ana Teste', email: 'ana@exemplo.com' }));
  window.history.pushState({}, '', '/principal');

  render(<App />);

  expect(window.location.pathname).toBe('/login');
});

test('avisa no login quando a sessão expirou', () => {
  window.history.pushState({}, '', '/login?sessao=expirada');

  render(<App />);

  expect(screen.getByRole('status')).toHaveTextContent('Sua sessão expirou. Entre de novo para continuar.');
});

test('o login tem campos com rótulo e leva ao cadastro', () => {
  window.history.pushState({}, '', '/login');

  render(<App />);

  expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  expect(screen.getByLabelText('E-mail')).toBeRequired();
  expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
  expect(screen.getByRole('link', { name: 'Cadastre-se' })).toHaveAttribute('href', '/cadastro');
  expect(screen.getByRole('link', { name: /voltar à página inicial/i })).toHaveAttribute('href', '/');
});

test('o cadastro tem campos com rótulo e leva ao login', () => {
  window.history.pushState({}, '', '/cadastro');

  render(<App />);

  expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument();
  expect(screen.getByLabelText('Nome completo')).toBeRequired();
  expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Mínimo 8 caracteres, com letras e números.');
  expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/login');
});

test('o login comum não mostra o aviso de sessão expirada', () => {
  window.history.pushState({}, '', '/login');

  render(<App />);

  expect(screen.queryByText(/sua sessão expirou/i)).not.toBeInTheDocument();
});
