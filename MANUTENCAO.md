# PegaLink — Manutenção rápida (quando algo quebrar)

## Se o YouTube der "bloqueou como bot"
1. Exporte um `cookies.txt` (Netscape) de uma conta logada no YouTube.
2. No Render (serviço `pegalink`) > Environment, atualize `YOUTUBE_COOKIES_CONTENT` com o conteúdo do arquivo.
3. Faça Manual Deploy.
4. Teste: `POST /api/info` com um link do YouTube.

## Variáveis úteis (Render > Environment)
- `YOUTUBE_COOKIES_CONTENT` = conteúdo do cookies.txt (Netscape) do YouTube
- `YTDLP_COOKIES_CONTENT` = cookies.txt genérico (fallback)
- `YTDLP_COOKIES` = caminho para arquivo de cookies no servidor
- `YOUTUBE_PROXY` = proxy (já configurado no Dockerfile)
- `YOUTUBE_PLAYER_CLIENTS` = lista de clientes yt-dlp (opcional)
- `MAX_CONCURRENT_DOWNLOADS` = limite de downloads simultâneos

## Quando um download falha
- Teste o link em `/api/info` primeiro.
- Veja `/api/health` (confere `youtubeCookiesConfigured`, `youtubeCookiesLikelyValid`, `activeDownloads`).
- Se `activeDownloads` ficar preso, faça Manual Deploy (reinicia o processo).

## Atualizar yt-dlp (recomendado periodicamente)
O Dockerfile já instala yt-dlp no build. Para pegar versão nova:
- faça um Manual Deploy (rebuild) no Render.

## Limite importante
Não existe garantia 100% permanente para YouTube/TikTok/Instagram/Reddit/Facebook/X, porque essas plataformas mudam bloqueios/regras. O projeto foi preparado com fallback, diagnóstico e configuração por variáveis de ambiente para recuperar rápido.