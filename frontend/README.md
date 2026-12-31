# Prévia do front-end

Interface React em JavaScript. A lista de lotes consulta a API; há uma carga parcial de seis lotes fictícios e ainda falta a carga completa exigida pelo desafio. As imagens dependem das URLs cadastradas e de conexão com a internet.

Fotos gratuitas sob a [licença Pexels](https://www.pexels.com/license/):
- [Sedã](https://www.pexels.com/photo/a-silver-sedan-car-parked-on-the-road-4753032/), Garvin St. Villier.
- [Veículo de passeio](https://www.pexels.com/photo/a-silver-sedan-car-parked-on-the-road-7400548/), Kamshotthat.
- [Casa](https://www.pexels.com/photo/modern-house-exterior-7587880/), Max Vakhtbovych.
- [Veículo de passeio](https://www.pexels.com/photo/a-silver-sedan-car-on-the-road-9827758/), Erik Mclean.
- [Casa com jardim](https://www.pexels.com/photo/modern-minimalist-house-exterior-with-garden-30278097/), Pew Nguyen.
- [Carro preto](https://www.pexels.com/photo/parked-black-vehicle-5180908/), Garvin St. Villier.

Execute `npm install`, `npm run dev`, `npm test` e `npm run build` nesta pasta.

## Login Google

Copie `.env.example` para `.env.local` e preencha a configuração do aplicativo web do Firebase (configuração pública, sem chave privada). No projeto Firebase, habilite o provedor Google e confira os domínios autorizados para o endereço usado no navegador. `VITE_FIREBASE_USE_EMULATOR=false` usa o projeto real; para o emulador local, use `true`, inicie-o na porta 9099 e use o mesmo ID de projeto no frontend e na API. O emulador no frontend só é permitido em modo de desenvolvimento. As variáveis `VITE_` ficam visíveis no navegador e não devem conter segredos.

O administrador entra pela tela Administração com e-mail e senha do Firebase Authentication, em sessão separada da conta Google do participante. O provedor e-mail/senha deve estar habilitado, a conta precisa existir no Firebase e seu e-mail deve ser verificado. A API exige que o e-mail corresponda a `FIREBASE_ADMIN_EMAIL` no `.env` da raiz. Nunca coloque senhas em arquivos do projeto.

O botão permite entrar e sair; a tela mostra o usuário conectado. Após login ou restauração da sessão, a interface consulta o perfil na API: se estiver incompleto, abre o cadastro; se estiver completo, segue para a lista. Nome e CPF são enviados à API com o token do Firebase. Se a consulta falhar, é possível tentar novamente.

Para testar localmente, inicie o banco pelo Docker e a API conforme `backend/README.md`, na porta 5000; o Vite encaminha `/api` para `http://127.0.0.1:5000`. Reinicie o Vite após alterar sua configuração. Para outra implantação, `VITE_API_BASE_URL` define o endereço da API e o servidor deve estar configurado para receber requisições do frontend.

A área administrativa consulta a permissão na API, lista os lotes e permite cadastrar com horário de Brasília e opção de iniciar agora. A API precisa estar em execução com o e-mail administrador configurado. Faltam lances, histórico real, tempo restante e atualização por polling. A tela de detalhes usa os dados recebidos na listagem; ainda não consulta um endpoint próprio de detalhes.
