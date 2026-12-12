# Corrida Mágiluca

Jogo de corrida mágica e caótica para **2 a 8 jogadores**, direto no navegador (celular ou computador).
Cada jogador recruta 4 atletas com poderes malucos e disputa 4 corridas. Quem somar mais pontos vence.

## Como jogar online com os amigos
1. Quem vai ser o anfitrião abre o site, digita o nome e clica em **Criar sala**.
2. Copie o link da sala (ou passe o código de 4 letras) para os amigos.
3. Cada amigo abre o link no próprio celular, digita o nome e clica em **Entrar**.
4. Com todos na sala, o anfitrião clica em **Começar**.

Ninguém precisa de conta. A conexão é direta entre os aparelhos (WebRTC, via [PeerJS](https://peerjs.com)).
O anfitrião processa as jogadas, então precisa manter a página aberta até o fim. Se a página dele fechar, ele pode clicar em **Reabrir minha sala** e os amigos se reconectam sozinhos.

Também dá para jogar todos no mesmo aparelho, em **Jogar neste aparelho**.

## Arquivos
- `engine.js`: as regras, obstáculos e os 37 atletas (sem interface).
- `board3d.js`: tabuleiro, personagens e dados em 3D (Three.js).
- `vendor/three.min.js`: Three.js r160 (licença MIT).
- `app.js`: a interface e a sala online.
- `index.html`: a página.
- `vendor/peerjs.min.js`: PeerJS 1.5.4 (licença MIT).
- `REGRAS.md`: resumo das regras e lista de atletas.

Site estático: funciona em qualquer hospedagem simples, como o GitHub Pages.
