# API de leilões

Esta é uma estrutura inicial em ASP.NET Core, ainda sem endpoints ou regras de negócio. O projeto usa .NET 8 como ponto de partida; a versão deve ser revisada antes da entrega.

Com um SDK compatível instalado, execute `dotnet build` em `backend/Leiloes.Api`. O projeto inclui o provedor PostgreSQL do Entity Framework Core, entidades e uma migração inicial. Defina a variável `ConnectionStrings__Leiloes` no ambiente com uma string de conexão PostgreSQL, por exemplo `Host=localhost;Port=5432;Database=leiloes;Username=USUARIO;Password=SENHA`, substituindo os marcadores por credenciais locais. Não salve credenciais reais no repositório. A configuração é usada quando o contexto é solicitado; ainda não testa conexão ao iniciar.

## Banco local

Na raiz do projeto, copie `.env.example` para `.env` e escolha uma senha local. Com o Docker Desktop iniciado, execute `docker compose up -d db`. O serviço PostgreSQL usa a porta local 5432 e mantém seus dados no volume `postgres_data`; `docker compose down` para o serviço sem apagar o volume. A senha configurada ao criar o volume inicial não é alterada automaticamente quando `.env` muda. A API ainda deve receber a string de conexão separadamente por `ConnectionStrings__Leiloes`.

Para testar a conexão, configure `ConnectionStrings__Leiloes` no terminal com os mesmos dados do banco e execute `dotnet run --project backend/Leiloes.DbCheck`. O programa utiliza o contexto da API e informa se conseguiu abrir a conexão. O arquivo `compose.yaml` atual prepara somente o banco; os demais serviços ainda serão adicionados.

Para criar as tabelas em um banco novo, execute `dotnet tool restore` na raiz e, com a variável de conexão configurada, `dotnet tool run dotnet-ef database update --project backend/Leiloes.Api`. A migração cria as tabelas e o histórico de migrações; não inclui dados fictícios. O CPF é armazenado com 11 dígitos e índice único; a validação dos dígitos verificadores ainda deve ser implementada na API.

## Organização prevista

- **Controllers**: recebem as requisições HTTP e retornam as respostas.
- **Regras de negócio**: verificam se as operações, como um lance, são permitidas.
- **Dados**: conectam a API ao PostgreSQL e guardam as informações.

Essas partes serão criadas conforme forem necessárias. Esta estrutura não implementa autenticação nem deve ser considerada uma API funcional.
