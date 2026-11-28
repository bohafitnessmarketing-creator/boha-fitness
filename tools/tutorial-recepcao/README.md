# Tutoriais em vídeo do sistema (recepção e gerente)

Gera o vídeo `videos/tutorial-recepcao.mp4` (motion design + narração) **por código**, usando as telas reais do sistema com dados fictícios. Quando o sistema mudar, basta rodar de novo.

Passo a passo (a partir desta pasta):

1. Servir o site e a pasta do vídeo: `python3 -m http.server 8811` na raiz do repositório e `python3 -m http.server 8812` nesta pasta.
2. `node shots.js` tira as telas (Playwright) e grava as posições dos botões em `boxes.json`. Os dados de exemplo ficam em `fixtures/`.
3. Edite `scenes.js` (roteiro: o que é falado, onde dar zoom, qual botão destacar, onde clica o cursor).
4. `node tts.js` gera a voz de cada trecho (OpenAI TTS, voz `coral`) e a linha do tempo `timeline.json`. Precisa de `OPENAI_API_KEY` no ambiente.
5. `node mkdata.js` atualiza `sistema/manuais-data.js` (capítulos mostrados no módulo Manuais).
6. `node render.js` renderiza os quadros (30 fps) em `frames/`; `node mix.js` monta a trilha de voz.
7. `ffmpeg -framerate 30 -i frames/%06d.jpg -i narracao.m4a -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart -c:a copy -shortest ../../videos/tutorial-recepcao.mp4`

Para criar **outro manual**: copie `scenes.js`, ajuste o roteiro e acrescente um item em `sistema/manuais-data.js` (`window.MANUAIS`).

## Tutorial do gerente

Mesma esteira, com a variável `M=-gerente` (usa `scenes-gerente.js`, `timeline-gerente.json`, `frames-gerente/`):

- `node shots_g.js` tira as telas do gerente em `shotsg/` e grava `boxes_g.json` (usa `fixtures/hier-live.html` como Hierarquia de exemplo).
- `M=-gerente node tts.js`, `node mkdata.js`, `M=-gerente node render.js`, `M=-gerente node mix.js`, e o `ffmpeg` do passo 7 com `frames-gerente` e `narracao-gerente.m4a`, gravando `videos/tutorial-gerente.mp4`.
- `M=-gerente node allstills.js` gera uma imagem por trecho para conferir enquadramento e destaques antes de renderizar.
- Os vídeos ficam visíveis a todos os perfis (módulo Manuais): **nunca mostre dados reais de resultados ou financeiro nas telas.**

## Tutorial do marketing

Mesma esteira com `M=-marketing` (`scenes-marketing.js`, `shots_m.js` → `shotsm/` e `boxes_m.json`). O vídeo só aparece para marketing e administrador (`visibleTo` em `mkdata.js`). Depois de gerar qualquer tutorial novo, rode `node mkdata.js` para atualizar `sistema/manuais-data.js`.
