# BancaTCC

Sistema web para agendar bancas de TCC e enviar o PDF do trabalho. O aluno cadastra o TCC e envia o PDF pré-banca, o orientador aprova, o aluno solicita a banca escolhendo membros, data, modalidade e sala ou link, o coordenador confirma, os membros avaliam e o sistema calcula a nota final e o resultado.

Atividade de laboratório da disciplina Tecnologia e Construção de Software (6º semestre de Ciência da Computação).

## Integrantes

- Guilherme Queiroos

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React com Vite | Interface com componentes funcionais e hooks |
| TypeScript (`strict: true`, sem `any`) | Tipagem de models, props e services |
| React Router | Navegação entre as telas |
| Bootstrap 5 | Layout, formulários, tabelas e botões |
| Zod | Validação dos formulários, no padrão do projeto de referência |
| JSON Server 0.17.4 | API REST simulada a partir do `db.json`, na porta 3001 |
| Fetch API | Comunicação com a API, sempre pela camada `services` |

## Como executar

Use dois terminais na pasta do projeto.

```bash
npm install
npm run api
npm run dev
```

- API: http://localhost:3001
- Aplicação: http://localhost:5173

Exemplo de consulta com relações: http://localhost:3001/bancas?_expand=tcc&_expand=sala&_embed=membrosBanca

## Usuários de teste

A senha de todos é `123`.

| Perfil | E-mail |
| --- | --- |
| Aluno | ana@pucgo.edu.br |
| Aluno | bruno@pucgo.edu.br |
| Aluno | carla@pucgo.edu.br |
| Professor | carlos@pucgo.edu.br |
| Professor | diana@pucgo.edu.br |
| Professor | eduardo@pucgo.edu.br |
| Professor (membro externo) | fernanda@externo.org.br |
| Coordenador | helena@pucgo.edu.br |
| Coordenador | marcos@pucgo.edu.br |

## Banco de dados (db.json)

Uma coleção por entidade do MER, com os campos em camelCase e as chaves estrangeiras com sufixo `Id`: `usuarios`, `cursos`, `alunos`, `professores`, `periodos`, `tccs`, `arquivos`, `salas`, `disponibilidades`, `bancas`, `membrosBanca`, `avaliacoes`, `atas` e `notificacoes`.

Dados iniciais: 3 alunos, 4 professores, 2 coordenadores, 3 salas, 1 período (2026-2), 3 TCCs e 2 bancas.

- O TCC da Carla está `APTO_BANCA`, para testar a solicitação de banca.
- As duas bancas usam a Sala 101 no mesmo horário de propósito, para exibir o conflito de sala na agenda.
- O JSON Server não guarda arquivos: em `arquivos` ficam só os metadados do PDF.

## Estrutura de pastas

Segue a estrutura obrigatória da atividade.

```
bancatcc/
├── db.json
├── package.json
├── tsconfig.json              "strict": true
├── README.md
└── src/
    ├── components/            componentes reutilizáveis, sem acesso à API
    │   ├── Alert.tsx
    │   ├── Badge.tsx
    │   ├── Button.tsx
    │   ├── Card.tsx
    │   ├── Input.tsx
    │   ├── Navbar.tsx
    │   └── Sidebar.tsx
    ├── contexts/
    │   └── UsuarioLogadoContext.tsx    sessão do usuário logado
    ├── models/                interface de cada entidade do MER, tipos de união e regras puras
    │   ├── Usuario.ts   Curso.ts   Aluno.ts   Professor.ts   PeriodoLetivo.ts
    │   ├── Tcc.ts   ArquivoTcc.ts   Sala.ts   DisponibilidadeProfessor.ts
    │   └── Banca.ts   MembroBanca.ts   Avaliacao.ts   AtaBanca.ts   Notificacao.ts
    ├── pages/                 uma tela por rota, montada a partir dos componentes
    │   ├── Login.tsx
    │   ├── PainelAluno.tsx
    │   └── PainelAluno/       partes que só a tela PainelAluno usa
    ├── services/              acesso à API, nenhuma página usa fetch direto
    │   ├── api.ts             função request genérica
    │   └── usuarioService.ts, tccService.ts, bancaService.ts, e os demais, um por entidade
    ├── App.tsx                rotas e layout das telas logadas
    ├── main.tsx
    └── vite-env.d.ts
```

Regras:

- Cada service tem `listar`, `buscarPorId`, `criar`, `atualizar` e `excluir` tipados, e usa o `request` do `api.ts`.
- Os models seguem os campos do MER e não usam `any`.
- Quando uma tela tem partes que só ela usa, elas ficam em uma pasta com o nome da tela dentro de `pages/`. Exemplo: `pages/PainelAluno.tsx` e `pages/PainelAluno/ResumoDoTcc.tsx`.
- As telas logadas usam a Sidebar com o menu do perfil e a Navbar com o período letivo, o sino de notificações e o usuário.

## Requisitos

Status: concluído, em andamento ou pendente.

| ID | Requisito | Tipo | Status |
| --- | --- | --- | --- |
| RF01 | Login por perfil | Obrigatório | Concluído |
| RF02 | Manter salas | Obrigatório | Pendente |
| RF03 | Manter períodos letivos | Obrigatório | Pendente |
| RF04 | Manter professores | Obrigatório | Pendente |
| RF05 | Cadastrar TCC | Obrigatório | Pendente |
| RF06 | Enviar PDF | Obrigatório | Pendente |
| RF07 | Validar arquivo (PDF de até 20 MB) | Obrigatório | Pendente |
| RF08 | Histórico de versões | Obrigatório | Pendente |
| RF09 | Aprovar ou rejeitar PDF | Obrigatório | Pendente |
| RF10 | Solicitar banca (só TCC `APTO_BANCA`) | Obrigatório | Pendente |
| RF11 | Verificar conflito de sala | Obrigatório | Pendente |
| RF12 | Agenda de bancas (confirmar, reagendar e cancelar) | Obrigatório | Pendente |
| RF13 | Registrar avaliação | Obrigatório | Pendente |
| RF14 | Calcular resultado | Obrigatório | Pendente |
| RF15 | Disponibilidade do professor | Bônus | Pendente |
| RF16 | Gerar ata imprimível | Bônus | Pendente |
| RF17 | Notificações com indicador de não lidas | Bônus | Pendente |
| RF18 | Painel inicial com indicadores e próximas ações | Bônus | Em andamento (painel do aluno pronto) |

Concluído até agora: API com JSON Server e `db.json`, componentes Alert, Badge, Button, Card, Input, Navbar e Sidebar, a tela de login (`Login`) e o painel do aluno (`PainelAluno`). As demais telas ainda não foram implementadas.
