# API de leilões

Esta é uma estrutura inicial em ASP.NET Core. A listagem `GET /lotes` aceita os filtros `tipo` (veiculo ou imovel) e `situacao` (em_breve, aberto ou encerrado). `POST /lotes` exige token Firebase válido com e-mail verificado correspondente ao administrador configurado. `GET /perfil` consulta o cadastro associado ao usuário autenticado; `POST /perfil` cadastra nome e CPF após validar o token e o CPF. Os projetos usam .NET 10 LTS.

Com um SDK compatível instalado, execute `dotnet build` em `backend/Leiloes.Api`. O projeto inclui o provedor PostgreSQL do Entity Framework Core, entidades e uma migração inicial. Defina a variável `ConnectionStrings__Leiloes` no ambiente com uma string de conexão PostgreSQL, por exemplo `Host=localhost;Port=5432;Database=leiloes;Username=USUARIO;Password=SENHA`, substituindo os marcadores por credenciais locais. Não salve credenciais reais no repositório. A configuração é usada quando o contexto é solicitado; ainda não testa conexão ao iniciar.

## Banco local

Na raiz do projeto, copie `.env.example` para `.env` e escolha uma senha local. Com o Docker Desktop iniciado, execute `docker compose up -d db`. O serviço PostgreSQL usa a porta local 5432 e mantém seus dados no volume `postgres_data`; `docker compose down` para o serviço sem apagar o volume. A senha configurada ao criar o volume inicial não é alterada automaticamente quando `.env` muda. A API ainda deve receber a string de conexão separadamente por `ConnectionStrings__Leiloes`.

Para testar a conexão, configure `ConnectionStrings__Leiloes` no terminal com os mesmos dados do banco e execute `dotnet run --project backend/Leiloes.DbCheck`. O programa utiliza o contexto da API e informa se conseguiu abrir a conexão. O arquivo `compose.yaml` atual prepara somente o banco; os demais serviços ainda serão adicionados.

Para criar as tabelas em um banco novo, execute `dotnet tool restore` na raiz e, com a variável de conexão configurada, `dotnet tool run dotnet-ef database update --project backend/Leiloes.Api`. A migração cria as tabelas e o histórico de migrações; não inclui dados fictícios. A API valida o CPF e o armazena com 11 dígitos; o índice único no banco impede duplicações.

Para adicionar seis lotes fictícios sem apagar dados existentes, com o banco e as tabelas já criados, execute na raiz pelo PowerShell:

```powershell
Get-Content -Raw -Encoding UTF8 'backend/dados/seis-lotes-demonstracao.sql' | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U leiloes -d leiloes
```

A carga não duplica os lotes se executada novamente sem alterações. Os horários são relativos à primeira execução, e as situações mudam com o passar do tempo. Esta carga parcial não inclui lances nem satisfaz os mínimos do desafio; as fontes das imagens estão no README do frontend.

Quem já executou a versão anterior da carga deve executar primeiro `backend/dados/ajustar-lotes-demonstracao.sql` pelo mesmo comando, substituindo o nome do arquivo. O ajuste só altera os lotes originais identificados no script se ainda não tiverem lances; confira o resultado antes de repetir a carga atualizada.

## Autenticação administrativa

Preencha `FIREBASE_PROJECT_ID` e `FIREBASE_ADMIN_EMAIL` no `.env` local. No PowerShell, execute `./backend/run-api.ps1` na raiz: esse script passa a configuração ao processo da API. O cliente envia o ID token do Firebase no cabeçalho `Authorization: Bearer <token>`. A API verifica o token e exige e-mail verificado igual ao configurado; retorna 401 para token ausente ou inválido, 403 para usuário sem permissão e 503 se não puder verificar a autenticação. `GET /administracao/acesso` permite à interface consultar a permissão antes de exibir o formulário. A verificação não consulta revogação do token.

Para testes com emulador, inicie `firebase emulators:start --only auth --project demo-leiloes`, use o mesmo ID de projeto no `.env` e defina no PowerShell `$env:ASPNETCORE_ENVIRONMENT = 'Development'` e `$env:FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'` antes de iniciar a API. Nunca use o emulador em produção: ele aceita tokens sem assinatura; a API bloqueia sua configuração fora de Development. Os serviços da API e do emulador ainda não estão no Compose.

## Organização prevista

- **Controllers**: recebem as requisições HTTP e retornam as respostas.
- **Regras de negócio**: verificam se as operações, como um lance, são permitidas.
- **Dados**: conectam a API ao PostgreSQL e guardam as informações.

As demais operações, a integração com a interface e as regras de lance ainda serão implementadas.
