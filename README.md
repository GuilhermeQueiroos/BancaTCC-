BancaTCC

Sistema de agendamento de bancas de TCC e postagem do PDF do trabalho.

Integrantes
Guilherme Queiroos
Tecnologias

React, TypeScript (strict), Vite, Bootstrap 5, React Router e JSON Server
Como executar

Use dois terminais na pasta do projeto.

npm install
npm run api
npm run dev

A API sobe em http://localhost:3001 e a aplicação em http://localhost:5173
Estrutura

src/components: componentes reutilizáveis de interface
src/models: interfaces, tipos e regras de cada entidade
src/pages: telas da aplicação
src/services: acesso à API do JSON Server

Requisitos implementados

Em desenvolvimento. Esta lista será atualizada conforme os requisitos RF01 a RF18 forem concluídos.

Os usuários de teste são os do exemplo da atividade; só valem quando criarmos o db.json com eles. O script npm run api também ainda não existe no package.json, entra no próximo passo.
