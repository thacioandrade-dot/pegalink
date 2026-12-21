# PegaLink — 500 melhorias importantes (backlog real)

Legenda: [x] feito | [ ] pendente


## Confiabilidade e downloads (1-80)

1.  [x] Detectar bloqueio do YouTube (bot check) e retornar código de erro claro.
2.  [x] Fallback sem cookies quando cookies do YouTube parecem inválidos.
3.  [x] Fallback sem cookies mesmo quando cookies existem (cobrir cookies expirados).
4.  [x] Mensagem de erro clara quando cookies do YouTube são inválidos.
5.  [x] Expor `youtubeCookiesConfigured` no /api/health.
6.  [x] Expor `youtubeCookiesLikelyValid` no /api/health.
7.  [x] Expor `activeDownloads` no /api/health.
8.  [x] Corrigir import quebrado de `getActiveDownloads` que derrubou deploy.
9.  [x] Evitar classificar erro de Instagram/Facebook/X como erro de YouTube.
10.  [x] Suporte a links do Reddit.
11.  [x] Suporte a links do Facebook.
12.  [x] Suporte a links do X/Twitter.
13.  [x] Validar host permitido por plataforma.
14.  [x] Bloquear URL com credenciais embutidas.
15.  [x] Bloquear portas personalizadas em URLs.
16.  [x] Limite de tamanho de URL.
17.  [x] Sanitizar nome de arquivo para download.
18.  [x] Content-Disposition seguro (ascii + filename* UTF-8).
19.  [x] Limpeza de arquivos temporários antigos no startup.
20.  [x] Limite de downloads concorrentes no servidor.
21.  [x] Suporte a `YTDLP_COOKIES` por caminho.
22.  [x] Suporte a `YTDLP_COOKIES_CONTENT` genérico.
23.  [x] Suporte a `YOUTUBE_COOKIES_CONTENT`.
24.  [x] Manter compatibilidade com `YOUTUBE_COOKIES`.
25.  [x] Proxy configurável por env (`YOUTUBE_PROXY`).
26.  [ ] Adicionar teste de fumaça automatizado pós-deploy (info/download por plataforma).
27.  [ ] Criar endpoint interno de status de filas (protegido).
28.  [ ] Medir tempo de resposta por plataforma no /api/health detalhado.
29.  [ ] Adicionar timeout configurável por plataforma.
30.  [ ] Adicionar retry automático para falhas temporárias de rede.
31.  [ ] Implementar backoff exponencial para retries.
32.  [ ] Registrar código de erro por falha (métrica agregada).
33.  [ ] Separar erro “privado/login” de “bloqueio bot”.
34.  [ ] Separar erro “removido/404” de “formato indisponível”.
35.  [ ] Detectar link de live e retornar mensagem específica.
36.  [ ] Detectar conteúdo com restrição de idade e orientar.
37.  [ ] Detectar vídeo DRM e orientar.
38.  [ ] Melhorar suporte a links curtos/redirecionamentos.
39.  [ ] Validar URLs de shorts/youtu.be com mais testes.
40.  [ ] Testar links do Facebook watch/fb.watch.
41.  [ ] Testar links do Reddit v.redd.it.
42.  [ ] Testar links do X com mídia múltipla.
43.  [ ] Testar links do Instagram stories/reels/carrossel.
44.  [ ] Adicionar fallback de formato quando merge falhar.
45.  [ ] Adicionar fallback para só áudio quando vídeo falhar.
46.  [ ] Melhorar seleção de melhor MP4 compatível (H.264).
47.  [ ] Garantir transcodificação segura quando codec não compatível.
48.  [ ] Registrar quando transcodificação foi aplicada.
49.  [ ] Limitar tamanho máximo de download configurável.
50.  [ ] Limitar duração máxima configurável.
51.  [ ] Retornar erro amigável para arquivo muito grande.
52.  [ ] Retornar erro amigável para vídeo muito longo.
53.  [ ] Evitar processos zumbis em todos os caminhos.
54.  [ ] Garantir liberação de slot em qualquer exceção (auditar).
55.  [ ] Cancelar job ao fechar conexão do cliente (auditar todos fluxos).
56.  [ ] Adicionar watchdog para jobs presos.
57.  [ ] Limpeza periódica de diretórios temporários órfãos.
58.  [ ] Limpar temp também por idade ao iniciar request.
59.  [ ] Evitar colisão de nomes em downloads simultâneos.
60.  [ ] Adicionar ID de request nos logs.
61.  [ ] Incluir plataforma no log de erro de download.
62.  [ ] Incluir código de erro no log de erro de download.
63.  [ ] Ocultar detalhes sensíveis de cookies em logs.
64.  [ ] Ocultar URL de proxy em mensagens públicas.
65.  [ ] Criar teste para “slot ocupado” e recuperação.
66.  [ ] Criar teste para abort do cliente.
67.  [ ] Criar teste para timeout do yt-dlp.
68.  [ ] Criar teste para falha de ffmpeg.
69.  [ ] Criar teste para URL sem protocolo.
70.  [ ] Criar teste para URL com porta inválida.
71.  [ ] Criar teste para URL com usuário/senha.
72.  [ ] Criar teste para plataforma não suportada.
73.  [ ] Criar teste para escolha de formato inválido.
74.  [ ] Criar teste para info de vídeo válido.
75.  [ ] Criar teste para download de áudio válido.
76.  [ ] Criar teste para download de vídeo válido.
77.  [ ] Adicionar monitoramento de uptime externo (UptimeRobot).
78.  [ ] Adicionar alerta de downtime por e-mail/Telegram.
79.  [ ] Adicionar alerta de erro 5xx alto.
80.  [ ] Documentar procedimento de rollback no Render.
81.  [ ] Documentar checklist pós-deploy.

## API e segurança (81-160)

82.  [x] Desativar `x-powered-by`.
83.  [x] `X-Robots-Tag` noindex/nofollow em `/api/*`.
84.  [x] `Cache-Control: no-store` em `/api/*`.
85.  [x] Rate limit básico por IP.
86.  [x] `Retry-After` em resposta 429.
87.  [x] Validação de URL server-side.
88.  [x] Rejeitar protocolos não HTTP/HTTPS.
89.  [x] Rejeitar URL com credenciais.
90.  [x] Limitar tamanho de body JSON (50kb).
91.  [x] Resposta JSON para erro 404 em API.
92.  [x] Mensagens públicas sem stack trace.
93.  [ ] Padronizar formato de erro `{error, code, requestId}`.
94.  [ ] Adicionar `requestId` em todas as respostas de erro.
95.  [ ] Adicionar header de segurança CSP revisada para novas necessidades.
96.  [ ] Revisar CORS para permitir apenas origens necessárias (opcional).
97.  [ ] Adicionar proteção simples contra burst por rota.
98.  [ ] Rate limit separado para /api/info e /api/download.
99.  [ ] Limite de tamanho de resposta de erro.
100.  [ ] Validar `quality` com schema estrito.
101.  [ ] Validar `name` com limite de tamanho.
102.  [ ] Validar `url` antes de qualquer processamento pesado.
103.  [ ] Bloquear host localhost/IP interno (SSRF hardening).
104.  [ ] Bloquear IPs privados/reservados em resolução DNS.
105.  [ ] Bloquear redirects para IP interno.
106.  [ ] Revisar uso de proxy para evitar abuso.
107.  [ ] Limitar número de redirects seguidos.
108.  [ ] Definir timeout de conexão.
109.  [ ] Definir timeout de leitura.
110.  [ ] Definir timeout total por job.
111.  [ ] Sanitizar logs de stdout/stderr.
112.  [ ] Não salvar cookies em logs.
113.  [ ] Não expor caminhos internos em erros.
114.  [ ] Não expor comandos completos em erros.
115.  [ ] Revisar dependências npm com `npm audit`.
116.  [ ] Atualizar dependências com vulnerabilidades.
117.  [ ] Fixar versão mínima segura do Node.
118.  [ ] Fixar versão do yt-dlp no build (opcional).
119.  [ ] Atualizar yt-dlp regularmente (processo).
120.  [ ] Atualizar ffmpeg regularmente via imagem base.
121.  [ ] Adicionar política de segredo para cookies.
122.  [ ] Remover arquivos de cookies temporários com permissão restrita (feito parcialmente).
123.  [ ] Garantir permissão 600 no arquivo de cookies.
124.  [ ] Evitar gravar cookies em disco quando possível.
125.  [ ] Adicionar variação por plataforma para cookies.
126.  [ ] Suporte a cookies para Instagram (env).
127.  [ ] Suporte a cookies para TikTok (env).
128.  [ ] Suporte a cookies para Facebook (env).
129.  [ ] Suporte a cookies para X (env).
130.  [ ] Suporte a cookies para Reddit (env).
131.  [ ] Documentar rotação de cookies (feito base).
132.  [ ] Criar alerta quando cookies inválidos.
133.  [ ] Adicionar checagem de formato Netscape mais rigorosa.
134.  [ ] Rejeitar cookies vazios com aviso claro.
135.  [ ] Adicionar teste de SSRF (localhost/127.0.0.1).
136.  [ ] Adicionar teste de SSRF (rede privada).
137.  [ ] Adicionar teste de URL file://.
138.  [ ] Adicionar teste de URL ftp://.
139.  [ ] Adicionar teste de URL com porta estranha.
140.  [ ] Adicionar teste de payload grande.
141.  [ ] Adicionar teste de JSON inválido.
142.  [ ] Adicionar teste de método não permitido.
143.  [ ] Revisar headers CORS.
144.  [ ] Adicionar OPTIONS só onde necessário.
145.  [ ] Restringir métodos por rota.
146.  [ ] Adicionar proteção contra path traversal em arquivos estáticos.
147.  [ ] Garantir que downloads servem só arquivos gerados.
148.  [ ] Validar ID de formato vindo do cliente (já existe base).
149.  [ ] Melhorar mensagem para formato inválido.
150.  [ ] Adicionar limite de taxa para IPs abusivos.
151.  [ ] Adicionar bloqueio temporário por abuso.
152.  [ ] Adicionar captcha apenas se abuso real (futuro).
153.  [ ] Revisar logs de acesso sensíveis.
154.  [ ] Revisar política de privacidade.
155.  [ ] Revisar termos de uso.
156.  [ ] Adicionar página DMCA/contato.
157.  [ ] Adicionar processo de remoção de conteúdo.
158.  [ ] Criar checklist de segurança mensal.
159.  [ ] Criar checklist de atualização de dependências.
160.  [ ] Criar backup de configuração do Render.
161.  [ ] Documentar variáveis de ambiente.
162.  [ ] Documentar procedimento de incidente.

## Frontend e UX (161-260)

163.  [x] Mensagem de erro melhor para YouTube bloqueado.
164.  [x] UI mostra TikTok/Instagram funcionando quando YouTube falha (texto).
165.  [x] Input de URL com `inputmode=url`.
166.  [ ] Botão colar link no campo (mobile).
167.  [ ] Botão limpar campo.
168.  [ ] Mostrar validação de URL antes de enviar.
169.  [ ] Detectar plataforma ao colar link e mostrar ícone.
170.  [ ] Mostrar placeholder dinâmico por plataforma.
171.  [ ] Melhorar estado de loading com etapas.
172.  [ ] Mostrar progresso estimado de download.
173.  [ ] Mostrar tempo decorrido.
174.  [ ] Permitir cancelar download em andamento.
175.  [ ] Desabilitar botões durante processamento (já parcial).
176.  [ ] Evitar duplo envio de formulário.
177.  [ ] Mostrar tamanho estimado do formato.
178.  [ ] Mostrar resolução/codec/áudio claramente.
179.  [ ] Marcar formato recomendado.
180.  [ ] Lembrar último formato escolhido.
181.  [ ] Lembrar última plataforma usada.
182.  [ ] Melhorar layout dos cards de formato no mobile.
183.  [ ] Melhorar contraste dos botões.
184.  [ ] Melhorar foco visível no teclado.
185.  [ ] Melhorar navegação por teclado.
186.  [ ] Adicionar labels/aria em todos controles.
187.  [ ] Melhorar mensagens para leitores de tela.
188.  [ ] Adicionar estado vazio elegante.
189.  [ ] Adicionar estado de erro com retry.
190.  [ ] Adicionar estado de sucesso com próximo passo.
191.  [ ] Mostrar dica quando link for privado.
192.  [ ] Mostrar dica quando link for de plataforma não suportada.
193.  [ ] Sugestões de exemplos de links.
194.  [ ] Melhorar preview da miniatura (fallback).
195.  [ ] Lazy-load de imagens (onde faltar).
196.  [ ] Evitar layout shift (CLS).
197.  [ ] Melhorar LCP da home.
198.  [ ] Otimizar CSS crítico.
199.  [ ] Remover CSS não usado.
200.  [ ] Reduzir JS não usado.
201.  [ ] Minificar assets no build (se aplicável).
202.  [ ] Versionar assets (feito base).
203.  [ ] Adicionar Service Worker só se não quebrar downloads.
204.  [ ] Melhorar página offline (se PWA).
205.  [ ] Melhorar manifest/ícones (já base).
206.  [ ] Adicionar ícones maskable corretos.
207.  [ ] Testar instalação PWA no Android.
208.  [ ] Testar instalação PWA no desktop.
209.  [ ] Melhorar favicon em vários tamanhos (já base).
210.  [ ] Melhorar meta theme-color por contexto.
211.  [ ] Adicionar página de status/ajuda.
212.  [ ] Adicionar bloco “problemas comuns”.
213.  [ ] Adicionar bloco “como copiar link” por plataforma.
214.  [ ] Adicionar bloco para Reddit/Facebook/X na home.
215.  [ ] Atualizar chips de plataformas na home.
216.  [ ] Atualizar texto hero com novas plataformas.
217.  [ ] Atualizar FAQ da home com novas plataformas.
218.  [ ] Atualizar footer com novas plataformas/páginas.
219.  [ ] Melhorar pagina 404 com busca/link úteis (já base).
220.  [ ] Adicionar página 500 amigável.
221.  [ ] Melhorar consistência visual entre páginas SEO.
222.  [ ] Adicionar breadcrumb visual nas páginas SEO.
223.  [ ] Adicionar botão voltar ao topo.
224.  [ ] Adicionar link “reportar problema”.
225.  [ ] Adicionar formulário de feedback simples.
226.  [ ] Salvar preferência de formato localmente.
227.  [ ] Salvar preferência de idioma (futuro).
228.  [ ] Melhorar copy de confiança (sem promessas falsas).
229.  [ ] Mostrar aviso legal de uso autorizado.
230.  [ ] Melhorar banner de cookies/consentimento se necessário.
231.  [ ] Melhorar links de privacidade/termos.
232.  [ ] Adicionar aviso sobre conteúdo privado/login.
233.  [ ] Adicionar aviso sobre disponibilidade por plataforma.
234.  [ ] Testar no Chrome Android.
235.  [ ] Testar no Safari iPhone.
236.  [ ] Testar no Firefox desktop.
237.  [ ] Testar no Edge desktop.
238.  [ ] Testar com telas pequenas (320px).
239.  [ ] Testar com leitores de tela.
240.  [ ] Corrigir qualquer texto truncado no mobile.
241.  [ ] Corrigir botões quebrando linha mal.
242.  [ ] Melhorar espaçamento dos cards.
243.  [ ] Melhorar legibilidade em modo escuro.
244.  [ ] Melhorar legibilidade em modo claro.
245.  [ ] Garantir contraste AA.
246.  [ ] Evitar animações excessivas.
247.  [ ] Respeitar prefers-reduced-motion.
248.  [ ] Melhorar carregamento de fontes.
249.  [ ] Usar fallback de fonte seguro.
250.  [ ] Evitar FOIT/FOUT ruim.
251.  [ ] Adicionar skeleton loading.
252.  [ ] Adicionar mensagem quando API estiver lenta.
253.  [ ] Adicionar mensagem quando API estiver offline.
254.  [ ] Adicionar retry automático suave em falha de rede.
255.  [ ] Mostrar health/status simples para o usuário.
256.  [ ] Melhorar tradução/consistência de termos.
257.  [ ] Revisar ortografia em todas as páginas.
258.  [ ] Revisar links quebrados internos.
259.  [ ] Revisar links externos com rel seguro.
260.  [ ] Adicionar testes visuais básicos.

## SEO técnico e conteúdo (261-380)

261.  [x] Canonical correto na home.
262.  [x] Meta robots index/follow na home.
263.  [x] Sitemap XML com URLs canônicas.
264.  [x] robots.txt com sitemap.
265.  [x] Página 404 com noindex.
266.  [x] Títulos/meta otimizados em páginas principais (lote feito).
267.  [x] Títulos/meta otimizados em páginas secundárias (lote feito).
268.  [x] Aliases 301 para buscas comuns.
269.  [x] Páginas SEO para Reddit/Facebook/X.
270.  [x] Links internos na home.
271.  [ ] Criar página “Baixar vídeo do Facebook” no menu/home.
272.  [ ] Criar página “Baixar vídeo do Reddit” no menu/home.
273.  [ ] Criar página “Baixar vídeo do X (Twitter)” no menu/home.
274.  [ ] Adicionar cards das novas plataformas na home.
275.  [ ] Adicionar FAQs das novas plataformas na home.
276.  [ ] Criar página “baixar vídeo do Facebook no celular”.
277.  [ ] Criar página “baixar vídeo do Reddit no celular”.
278.  [ ] Criar página “baixar vídeo do X no celular”.
279.  [ ] Criar página “Facebook para MP3” (se aplicável).
280.  [ ] Criar página “X/Twitter para MP3” (se aplicável).
281.  [ ] Criar página “Reddit para MP3” (se aplicável).
282.  [ ] Melhorar schema WebSite/SearchAction conforme uso real.
283.  [ ] Adicionar schema Organization completo.
284.  [ ] Adicionar schema BreadcrumbList nas páginas SEO.
285.  [ ] Adicionar schema FAQPage em todas páginas com FAQ.
286.  [ ] Adicionar schema HowTo em páginas passo a passo.
287.  [ ] Validar JSON-LD no Rich Results Test.
288.  [ ] Corrigir warnings de schema.
289.  [ ] Adicionar OG image por página principal.
290.  [ ] Adicionar Twitter image por página principal.
291.  [ ] Melhorar meta description para CTR (páginas restantes).
292.  [ ] Melhorar titles para CTR (páginas restantes).
293.  [ ] Evitar títulos duplicados.
294.  [ ] Evitar descriptions duplicadas.
295.  [ ] Revisar H1 único por página.
296.  [ ] Revisar hierarquia H2/H3.
297.  [ ] Adicionar texto útil acima da dobra nas páginas SEO.
298.  [ ] Adicionar seção “erros comuns” nas páginas SEO.
299.  [ ] Adicionar seção “formatos suportados” nas páginas SEO.
300.  [ ] Adicionar seção “compatibilidade” nas páginas SEO.
301.  [ ] Adicionar links internos contextuais no corpo.
302.  [ ] Adicionar “páginas relacionadas” por intenção (feito base).
303.  [ ] Melhorar anchor text interno.
304.  [ ] Criar cluster YouTube completo.
305.  [ ] Criar cluster TikTok completo.
306.  [ ] Criar cluster Instagram completo.
307.  [ ] Criar cluster Facebook completo.
308.  [ ] Criar cluster Reddit completo.
309.  [ ] Criar cluster X/Twitter completo.
310.  [ ] Atualizar mapa do site HTML com novas páginas.
311.  [ ] Garantir que mapa do site liste todas páginas.
312.  [ ] Adicionar última atualização visível nas páginas.
313.  [ ] Adicionar data de modificação no sitemap (já existe).
314.  [ ] Melhorar páginas com poucas impressões no GSC.
315.  [ ] Melhorar páginas com CTR baixa no GSC.
316.  [ ] Criar conteúdo para consultas long-tail.
317.  [ ] Adicionar página “baixar vídeo por link” (já existe) e reforçar.
318.  [ ] Adicionar página “baixar vídeo online”.
319.  [ ] Adicionar página “baixar vídeo pelo celular”.
320.  [ ] Adicionar página “baixar vídeo no PC”.
321.  [ ] Otimizar para “download video youtube” em PT-BR sem spam.
322.  [ ] Otimizar para “baixar video tiktok sem marca d’água”.
323.  [ ] Otimizar para “baixar reels instagram”.
324.  [ ] Otimizar para “baixar video facebook”.
325.  [ ] Otimizar para “baixar video reddit”.
326.  [ ] Otimizar para “baixar video twitter/x”.
327.  [ ] Revisar canibalização de keywords.
328.  [ ] Consolidar páginas fracas.
329.  [ ] Melhorar links de breadcrumb.
330.  [ ] Adicionar paginação/listas úteis no mapa do site.
331.  [ ] Verificar indexação no GSC (feito parcial).
332.  [ ] Solicitar indexação após mudanças grandes (feito parcial).
333.  [ ] Corrigir URLs com erro no GSC.
334.  [ ] Corrigir páginas excluídas “rastreada, não indexada”.
335.  [ ] Melhorar conteúdo das páginas não indexadas.
336.  [ ] Aumentar autoridade com menções reais.
337.  [ ] Criar perfis oficiais do PegaLink.
338.  [ ] Linkar site nos perfis oficiais.
339.  [ ] Publicar tutoriais úteis com link para página certa.
340.  [ ] Criar imagens/prints para compartilhamento.
341.  [ ] Criar vídeo curto demonstrando uso.
342.  [ ] Otimizar texto para featured snippets (FAQ).
343.  [ ] Adicionar respostas curtas diretas nas FAQs.
344.  [ ] Marcar perguntas frequentes reais dos usuários.
345.  [ ] Melhorar legibilidade (parágrafos curtos).
346.  [ ] Revisar português/gramática.
347.  [ ] Revisar consistência de marca “PegaLink”.
348.  [ ] Padronizar “MP4/MP3/HD”.
349.  [ ] Evitar claims enganosos.
350.  [ ] Adicionar nota de uso responsável em todas páginas.
351.  [ ] Adicionar nota sobre conteúdo público/privado.
352.  [ ] Adicionar nota sobre disponibilidade variável.
353.  [ ] Criar changelog público.
354.  [ ] Criar página de novidades/atualizações.
355.  [ ] Melhorar página Sobre com transparência.
356.  [ ] Melhorar confiança (contato, política, termos).
357.  [ ] Adicionar selo/aviso “não afiliado”. (já base)
358.  [ ] Revisar links externos na política de privacidade.
359.  [ ] Atualizar datas de política/termos quando mudar.
360.  [ ] Adicionar sitemap HTML para usuários.
361.  [ ] Melhorar links no rodapé para SEO e UX.
362.  [ ] Adicionar link para novas plataformas no rodapé.
363.  [ ] Adicionar link para manutenção/status interno (não indexar).
364.  [ ] Garantir que páginas novas entrem no sitemap (feito automático).
365.  [ ] Testar renderização sem JS.
366.  [ ] Garantir conteúdo SEO no HTML inicial.
367.  [ ] Evitar conteúdo importante só via JS.
368.  [ ] Verificar canonical em todas páginas novas.
369.  [ ] Verificar status 200 em todas páginas novas.
370.  [ ] Verificar meta robots em todas páginas novas.
371.  [ ] Incluir novas páginas no GSC.

## Performance, operação e crescimento (381-500)

372.  [ ] Medir Core Web Vitals (LCP/INP/CLS).
373.  [ ] Otimizar imagem LCP.
374.  [ ] Definir width/height em imagens.
375.  [ ] Preload de CSS crítico (já base).
376.  [ ] Reduzir tamanho do CSS.
377.  [ ] Remover regras CSS mortas.
378.  [ ] Reduzir tamanho do JS.
379.  [ ] Dividir JS por página se necessário.
380.  [ ] Evitar scripts bloqueantes.
381.  [ ] Usar defer/async corretamente (já base).
382.  [ ] Comprimir respostas (gzip/br).
383.  [ ] Cache longo para assets estáticos (já base).
384.  [ ] Cache curto para HTML.
385.  [ ] ETag/Last-Modified adequados.
386.  [ ] Otimizar fontes.
387.  [ ] Pré-conectar a domínios necessários.
388.  [ ] Remover preconnects desnecessários.
389.  [ ] Reduzir third-party scripts.
390.  [ ] Carregar ads de forma responsável.
391.  [ ] Medir impacto de ads no LCP/INP.
392.  [ ] Adiar scripts não críticos.
393.  [ ] Usar fila para jobs pesados.
394.  [ ] Limitar uso de CPU por download.
395.  [ ] Limitar uso de memória por processo.
396.  [ ] Monitorar uso de disco em /tmp.
397.  [ ] Limpar arquivos temporários periodicamente (feito base).
398.  [ ] Monitorar tempo médio de download.
399.  [ ] Monitorar taxa de sucesso por plataforma.
400.  [ ] Dashboard simples de métricas.
401.  [ ] Alertas para erro de YouTube.
402.  [ ] Alertas para erro geral.
403.  [ ] Healthcheck externo a cada 5 min.
404.  [ ] Warmup para evitar cold start.
405.  [ ] Avaliar plano always-on no Render.
406.  [ ] Configurar UptimeRobot.
407.  [ ] Configurar página de status.
408.  [ ] Documentar escalonamento.
409.  [ ] Separar worker de API no futuro.
410.  [ ] Usar fila persistente no futuro.
411.  [ ] Usar storage temporário gerenciado no futuro.
412.  [ ] Teste de carga básico.
413.  [ ] Teste de concorrência (2+ downloads).
414.  [ ] Teste de arquivo grande.
415.  [ ] Teste de múltiplas plataformas.
416.  [ ] Teste de reconexão do cliente.
417.  [ ] Teste de cold start.
418.  [ ] Teste de deploy quebrado (já ocorreu, corrigido).
419.  [ ] Pipeline CI com lint/test/syntax.
420.  [ ] Rodar `node -c` nos arquivos principais no CI.
421.  [ ] Testes unitários para validate.
422.  [ ] Testes unitários para formats.
423.  [ ] Testes unitários para friendlyError.
424.  [ ] Testes integração /api/info.
425.  [ ] Testes integração /api/download.
426.  [ ] Teste de smoke pós-deploy automático.
427.  [ ] Checklist de release.
428.  [ ] Checklist de rollback.
429.  [ ] Versionamento semântico.
430.  [ ] Changelog técnico.
431.  [ ] Registro de incidentes.
432.  [ ] Postmortem para falha de deploy.
433.  [ ] Postmortem para bloqueio do YouTube.
434.  [ ] Monitorar mudanças do yt-dlp.
435.  [ ] Atualização programada do yt-dlp.
436.  [ ] Monitorar mudanças de plataformas.
437.  [ ] Processo para adicionar nova plataforma rápido.
438.  [ ] Template de nova página SEO por plataforma.
439.  [ ] Template de teste por plataforma.
440.  [ ] Documentar variáveis de ambiente (feito base).
441.  [ ] Revisar custos Render.
442.  [ ] Revisar necessidade de CDN.
443.  [ ] Revisar logs de abuso.
444.  [ ] Revisar uso de proxy.
445.  [ ] Revisar segurança de cookies.
446.  [ ] Revisar backups de configuração.
447.  [ ] Revisar acesso ao Render/GitHub.
448.  [ ] Habilitar 2FA nas contas.
449.  [ ] Confirmar auto-deploy ou processo manual claro.
450.  [ ] Criar ambiente de staging.
451.  [ ] Testar em staging antes de produção.
452.  [ ] Comparar métricas antes/depois de SEO.
453.  [ ] Acompanhar consultas no GSC.
454.  [ ] Acompanhar páginas top no GSC.
455.  [ ] Otimizar CTR das páginas top.
456.  [ ] Melhorar páginas com queda de posição.
457.  [ ] Atualizar conteúdo sazonal.
458.  [ ] Criar conteúdo para novas tendências.
459.  [ ] Adicionar idiomas (EN/ES) no futuro.
460.  [ ] Hreflang para novos idiomas.
461.  [ ] Traduzir páginas principais.
462.  [ ] Localizar FAQs por idioma.
463.  [ ] Medir conversão por idioma.
464.  [ ] Revisar compliance de anúncios.
465.  [ ] Revisar UX de anúncios.
466.  [ ] Evitar anúncios intrusivos.
467.  [ ] Melhorar retenção de usuários.
468.  [ ] Melhorar confiança da marca.
469.  [ ] Criar canal oficial de suporte.
470.  [ ] Criar página de contato.
471.  [ ] Coletar feedback de erros por plataforma.
472.  [ ] Priorizar correções por impacto.
473.  [ ] Repetir este backlog mensalmente.
474.  [ ] Marcar itens concluídos com data.
475.  [ ] Revisar backlog com dados reais do GSC/logs.
476.  [ ] Manter foco em melhorias que afetam usuário e indexação.
477. [ ] Adicionar validação visual do status do deploy no checklist.
478. [ ] Criar teste de regressão para erro 524/timeout.
479. [ ] Adicionar cache de resultado de info por URL curta.
480. [ ] Criar página SEO /baixar-video-online.
481. [ ] Criar página SEO /baixar-video-no-celular.
482. [ ] Criar página SEO /baixar-video-no-pc.
483. [ ] Criar página SEO /facebook-mp3.
484. [ ] Criar página SEO /twitter-mp3.
485. [ ] Criar página SEO /reddit-mp3.
486. [ ] Adicionar FAQ específica para Facebook.
487. [ ] Adicionar FAQ específica para Reddit.
488. [ ] Adicionar FAQ específica para X/Twitter.
489. [ ] Adicionar cards de Facebook/Reddit/X na home.
490. [ ] Adicionar links de Facebook/Reddit/X no rodapé.
491. [ ] Melhorar texto do hero com novas plataformas.
492. [ ] Adicionar teste manual de Facebook link público.
493. [ ] Adicionar teste manual de Reddit link público.
494. [ ] Adicionar teste manual de X link público.
495. [ ] Monitorar falhas por nova plataforma.
496. [ ] Criar fallback de mensagem para login obrigatório.
497. [ ] Criar fallback de mensagem para vídeo privado.
498. [ ] Criar fallback de mensagem para geo-block.
499. [ ] Adicionar documentação de cookies por plataforma.
500. [ ] Revisar Search Console após novas páginas.
