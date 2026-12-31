# Sistema de Leilões

Projeto em desenvolvimento para um desafio técnico. A interface React consulta a listagem de lotes na API e inclui login Google e cadastro de perfil. Administração e lances ainda não estão integrados à interface.

## Executar a prévia

Com Node.js e npm instalados, execute na pasta `frontend`:

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite. As fotografias dependem de acesso à internet. Para executar os testes existentes, use `npm test`; para gerar a versão de produção da prévia, `npm run build`.

Consulte [frontend/README.md](frontend/README.md) para configuração e limitações. A API e o banco precisam estar em execução para carregar os lotes e o perfil; os comandos acima executam somente a interface. Os demais serviços do Compose continuam pendentes.

## Documentação

- [Registro de tempo](docs/horas.md)
- [Estrutura inicial da API e banco local](backend/README.md)

As instruções completas de configuração, testes da solução integrada, uso de IA e limitações serão detalhadas conforme a implementação avançar.
