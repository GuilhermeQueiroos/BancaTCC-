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
| jsPDF | Geração do PDF da ata da banca |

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

O `db.json` já vem com a coordenadora, quatro professores, um aluno, os cursos, as salas e o período letivo. Novos alunos e professores criam a própria conta pelo link "Criar conta" na tela de login. Novos coordenadores só podem ser cadastrados por um coordenador, na tela Coordenadores.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Coordenador | helena@pucgo.edu.br | 123 |
| Aluno | guilherme@pucgo.edu.br | 123 |
| Professor | carlos@pucgo.edu.br | 123 |
| Professor | diana@pucgo.edu.br | 123 |
| Professor | eduardo@pucgo.edu.br | 123 |
| Professor externo | fernanda@institutofederal.edu.br | 123 |

Roteiro sugerido para testar:

1. Entrar como coordenadora e, se quiser, incluir cursos, salas ou períodos nas telas do menu.
2. Na tela de login, usar "Criar conta" para criar alunos e professores (inclusive um professor externo).
3. Entrar como cada perfil e seguir o fluxo: TCC, PDF, aprovação do orientador, solicitação, confirmação, avaliação e ata.

## Banco de dados (db.json)

Uma coleção por entidade do MER, com os campos em camelCase e as chaves estrangeiras com sufixo `Id`: `usuarios`, `cursos`, `alunos`, `professores`, `periodos`, `tccs`, `arquivos`, `salas`, `disponibilidades`, `bancas`, `membrosBanca`, `avaliacoes`, `atas` e `notificacoes`.

Dados iniciais: a coordenadora Helena Costa, os cursos Ciência da Computação e Sistemas de Informação, 3 salas e o período 2026-2 (agendamento de 01/12 a 18/12/2026). Todo o resto (alunos, professores, TCCs, bancas e demais registros) é cadastrado pelo próprio sistema.

- Fluxo para testar: o aluno cadastra o TCC e envia o PDF, o orientador aprova, os professores informam a disponibilidade, o aluno solicita a banca e os avaliadores registram as notas.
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
    │   ├── Alert.tsx   Badge.tsx   Button.tsx   Card.tsx   Checkbox.tsx   DadosPessoais.tsx
    │   ├── FileInput.tsx   Indicadores.tsx   Input.tsx   Modal.tsx   Navbar.tsx
    │   ├── NotificacoesRecentes.tsx   ProximasBancas.tsx   Select.tsx
    │   └── Sidebar.tsx   Table.tsx   TextArea.tsx
    ├── contexts/
    │   ├── UsuarioLogadoContext.tsx    sessão do usuário logado
    │   └── NotificacoesContext.tsx     contador de notificações não lidas
    ├── models/                interface de cada entidade do MER, tipos de união e regras puras
    │   ├── Usuario.ts   Curso.ts   Aluno.ts   Professor.ts   PeriodoLetivo.ts
    │   ├── Tcc.ts   ArquivoTcc.ts   Sala.ts   DisponibilidadeProfessor.ts
    │   ├── Banca.ts   MembroBanca.ts   Avaliacao.ts   AtaBanca.ts   Notificacao.ts
    │   └── Datas.ts           regras puras de data e formatação
    ├── pages/                 uma tela por rota, montada a partir dos componentes
    │   ├── Login.tsx
    │   ├── Cadastro.tsx             e a pasta Cadastro/ (criar conta de aluno ou professor)
    │   ├── PainelAluno.tsx          e a pasta PainelAluno/ com as partes da tela
    │   ├── PainelProfessor.tsx
    │   ├── PainelCoordenador.tsx
    │   ├── CadastrarTcc.tsx         e a pasta CadastrarTcc/
    │   ├── EnvioPdf.tsx             e a pasta EnvioPdf/
    │   ├── SolicitarBanca.tsx       e a pasta SolicitarBanca/
    │   ├── Orientandos.tsx          e a pasta Orientandos/ (professor)
    │   ├── Disponibilidade.tsx      e a pasta Disponibilidade/ (professor)
    │   ├── ConvitesBanca.tsx        e a pasta ConvitesBanca/ (professor)
    │   ├── AvaliacaoBanca.tsx       e a pasta AvaliacaoBanca/ (professor)
    │   ├── AgendaBancas.tsx         e a pasta AgendaBancas/ (coordenador)
    │   ├── Salas.tsx                e a pasta Salas/ (coordenador)
    │   ├── Periodos.tsx             e a pasta Periodos/ (coordenador)
    │   ├── Professores.tsx          e a pasta Professores/ (coordenador)
    │   ├── Alunos.tsx               e a pasta Alunos/ (coordenador)
    │   ├── Cursos.tsx               e a pasta Cursos/ (coordenador)
    │   ├── Coordenadores.tsx        e a pasta Coordenadores/ (coordenador)
    │   ├── AtaDaBanca.tsx           e a pasta AtaDaBanca/ (professor e coordenador)
    │   └── Notificacoes.tsx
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
- Quando uma tela tem partes que só ela usa, elas ficam em uma pasta com o nome da tela dentro de `pages/`. Exemplo: `pages/PainelAluno.tsx` e `pages/PainelAluno/ResumoDoTcc.tsx`. Partes usadas por mais de uma tela ficam em `components/`.
- As telas logadas usam a Sidebar com o menu do perfil e a Navbar com o período letivo, o sino de notificações e o usuário.

## Requisitos

Status: concluído, em andamento ou pendente.

| ID | Requisito | Tipo | Status |
| --- | --- | --- | --- |
| RF01 | Login por perfil | Obrigatório | Concluído |
| RF02 | Manter salas | Obrigatório | Concluído |
| RF03 | Manter períodos letivos | Obrigatório | Concluído |
| RF04 | Manter professores | Obrigatório | Concluído |
| RF05 | Cadastrar TCC | Obrigatório | Concluído |
| RF06 | Enviar PDF | Obrigatório | Concluído |
| RF07 | Validar arquivo (PDF de até 20 MB) | Obrigatório | Concluído |
| RF08 | Histórico de versões | Obrigatório | Concluído |
| RF09 | Aprovar ou rejeitar PDF | Obrigatório | Concluído |
| RF10 | Solicitar banca (só TCC `APTO_BANCA`) | Obrigatório | Concluído |
| RF11 | Verificar conflito de sala | Obrigatório | Concluído |
| RF12 | Agenda de bancas (confirmar, reagendar e cancelar) | Obrigatório | Concluído |
| RF13 | Registrar avaliação | Obrigatório | Concluído |
| RF14 | Calcular resultado | Obrigatório | Concluído |
| RF15 | Disponibilidade do professor | Bônus | Concluído |
| RF16 | Gerar ata imprimível (download em PDF) | Bônus | Concluído |
| RF17 | Notificações com indicador de não lidas | Bônus | Concluído |
| RF18 | Painel inicial com indicadores e próximas ações | Bônus | Concluído |

Todos os requisitos obrigatórios (RF01 a RF14) e os bônus (RF15 a RF18) estão concluídos.
