# Cuidar.me — Front-end

[![CI](https://github.com/jhenniferknc/cuidar.me-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/jhenniferknc/cuidar.me-frontend/actions/workflows/ci.yml)

Interface web do Cuidar.me, sistema de gestão para consultórios de psicologia. O psicólogo cadastra pacientes, agenda e acompanha consultas, registra prontuários e pagamentos, emite recibos e gera declarações.

Este front consome a API do [cuidarme-springboot](https://github.com/jhenniferknc/cuidarme-springboot).

## Tecnologias

- React 19 com Create React App
- React Router 7
- Axios
- Font Awesome
- react-to-print (recibos, declarações e prontuários em PDF)
- Jest e Testing Library

## Como rodar

1. Suba o backend seguindo o README do [cuidarme-springboot](https://github.com/jhenniferknc/cuidarme-springboot). Por padrão ele responde em `http://localhost:8082/cuidarme/api`.

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Se o backend estiver em outro endereço, crie um `.env.local` a partir do exemplo e ajuste a URL:

   ```bash
   cp .env.example .env.local
   ```

   O `.env.local` está no `.gitignore`.

4. Suba o front:

   ```bash
   npm start
   ```

   Ele abre em `http://localhost:3000`. Se a porta estiver ocupada, use outra: `PORT=3001 npm start`.

### Variáveis de ambiente

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `REACT_APP_API_URL` | Não | Endereço base da API. Padrão: `http://localhost:8082/cuidarme/api` |

O CRA lê as variáveis na hora do `npm start` ou do `npm run build`: depois de mudar o `.env.local`, reinicie o servidor.

## Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento com recarga automática |
| `npm test` | Testes em modo interativo |
| `CI=true npm test` | Testes uma vez só, como na integração contínua |
| `npm run build` | Gera a versão de produção em `build/` |

## Funcionalidades

- **Conta:** cadastro, login e edição do perfil (nome, e-mail e senha).
- **Pacientes:** cadastro com preenchimento do endereço pelo CEP e validação de CPF e telefones, edição, exclusão, busca e filtro por ativos e inativos.
- **Agenda:** novo agendamento (online ou presencial), remarcação, cancelamento e conclusão de consultas; lembrete e confirmação pelo WhatsApp.
- **Prontuários:** registro, edição e exclusão das anotações de cada paciente; modelos de declaração de comparecimento e de prontuário pessoal, em branco ou preenchidos.
- **Pagamentos:** registro por consulta, edição, exclusão e recibo para impressão ou PDF.
- **Início:** resumo de pacientes, próximas consultas e últimos pagamentos.

## Estrutura

```
src/
├── components/
│   ├── Avisos/              avisos e janela de confirmação usados em todo o app
│   ├── Barra-navegacao/     barra superior e perfil
│   ├── BuscaPaciente/       busca de paciente por nome ou CPF, usada na agenda, nos prontuários e nos pagamentos
│   ├── MensagemLista/       mensagem de carregando e de lista vazia
│   ├── NaoEncontrada/       página para endereço inexistente
│   ├── TelaAgenda/
│   ├── TelaInicial/         páginas públicas (início, sobre e contato)
│   ├── TelaPaciente/
│   ├── TelaPagamento/
│   ├── TelaPrincipal/       tela de início do psicólogo
│   ├── TelaProntuario/
│   └── TelasLoginCadastro/
├── services/
│   ├── api.js               cliente Axios apontando para a API
│   └── sessao.js            psicólogo logado (guardado no localStorage)
├── testes/                  ajudantes dos testes de tela (rotas, avisos e API simulada)
└── utils/                   formatação, regras de consultas, lembretes e impressão
```

Os testes ficam ao lado de cada tela (`*.test.jsx`) e simulam a API, então rodam sem o backend. Eles cobrem os fluxos de cadastrar e editar paciente, agendar consulta (com a confirmação por WhatsApp), registrar pagamento e criar e editar prontuário.

A cada push na `main` e a cada pull request, o GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) roda os testes e o build.

## Cores

As cores do app ficam como variáveis no `:root` de `src/index.css`: as da marca (`--cor-roxo`, `--cor-violeta`, `--cor-rosa`, `--cor-laranja`…), os tons de roxo, as cores de estado (`--cor-sucesso`, `--cor-perigo`…), os cinzas e os gradientes (`--gradiente-botao`, `--gradiente-fundo`, `--gradiente-roxo`). Nos CSS das telas, use `var(--nome)` em vez de escrever o código da cor.

## Limitações conhecidas

Dependem de mudanças no backend:

- O login não gera token: a sessão fica só no navegador e a API não exige autenticação.
- O pagamento não informa o paciente nem a consulta, por isso a lista de pagamentos não mostra o nome do paciente nem filtra por paciente.
- O valor do pagamento é guardado como inteiro: centavos são descartados.
- A data do pagamento é sempre a do momento do registro.
