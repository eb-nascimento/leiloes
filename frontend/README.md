# Prévia do front-end

Interface React em JavaScript para apresentar a direção visual e os fluxos. Os quatro lotes são fictícios e ficam apenas no navegador. Não são a carga exigida pelo desafio. As fotos são ilustrativas e não retratam lotes reais; dependem de conexão com a internet.

Fotos gratuitas sob a [licença Pexels](https://www.pexels.com/license/):
- [Sedã](https://www.pexels.com/photo/a-silver-sedan-car-parked-on-the-road-4753032/), Garvin St. Villier.
- [Veículo de passeio](https://www.pexels.com/photo/a-silver-sedan-car-parked-on-the-road-7400548/), Kamshotthat.
- [Casa](https://www.pexels.com/photo/modern-house-exterior-7587880/), Max Vakhtbovych.
- [Veículo de passeio](https://www.pexels.com/photo/a-silver-sedan-car-on-the-road-9827758/), Erik Mclean.

Execute `npm install`, `npm run dev`, `npm test` e `npm run build` nesta pasta.

## Login Google

Copie `.env.example` para `.env.local` e preencha a configuração do aplicativo web do Firebase (configuração pública, sem chave privada). No projeto Firebase, habilite o provedor Google e confira os domínios autorizados para o endereço usado no navegador. `VITE_FIREBASE_USE_EMULATOR=false` usa o projeto real; para o emulador local, use `true`, inicie-o na porta 9099 e use o mesmo ID de projeto no frontend e na API. O emulador no frontend só é permitido em modo de desenvolvimento. As variáveis `VITE_` ficam visíveis no navegador e não devem conter segredos.

O botão permite entrar e sair; a tela mostra o usuário conectado. A verificação real no servidor acontece quando uma operação protegida usa o token, mas as telas de cadastro ainda não enviam pedidos à API. O login real depende da configuração no console Firebase e ainda precisa ser verificado com uma conta Google.

Esta é uma prévia, não uma aplicação integrada. As telas de perfil e administração permitem examinar os campos; o CPF recebe máscara e validação local, mas nenhum dado é salvo. Faltam cadastro obrigatório efetivo, integração da área administrativa, lances, histórico real, tempo restante e atualização por polling. Os botões que poderiam sugerir operações reais estão desabilitados. As datas e situações apresentadas são ilustrativas.
