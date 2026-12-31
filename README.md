# Sistema de Leilões

Projeto em desenvolvimento para um desafio técnico. Atualmente há uma prévia da interface em React, com quatro lotes fictícios mantidos no navegador. Filtros e abertura de detalhes funcionam na prévia; há login Google via Firebase configurável, enquanto cadastro e lances ainda não estão integrados.

## Executar a prévia

Com Node.js e npm instalados, execute na pasta `frontend`:

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite. As fotografias dependem de acesso à internet. Para executar os testes existentes, use `npm test`; para gerar a versão de produção da prévia, `npm run build`.

Consulte [frontend/README.md](frontend/README.md) para as limitações e fontes das imagens. Há uma estrutura inicial de API e banco PostgreSQL, com migração e serviço de banco no Docker Compose. Ela ainda não implementa as operações do sistema nem está integrada à interface; Firebase e os demais serviços do Compose continuam pendentes. Os comandos acima executam somente a interface.

## Documentação

- [Registro de tempo](docs/horas.md)
- [Estrutura inicial da API e banco local](backend/README.md)

As instruções completas de configuração, testes da solução integrada, uso de IA e limitações serão detalhadas conforme a implementação avançar.
