# BATCH PLAN - 2026-12-22
# Batch 1 (200): confiabilidade downloads + UX erros + self-heal + observabilidade + SEO tecnico seguro
# Batch 2 (200): performance/frontend + paginas SEO + conteudo + acessibilidade
# Batch 3 (100+): testes automatizados, monitoramento externo, hardening final

Batch 1 - implementar agora (prioridade alta)
1-20  Confiabilidade: watchdog slots, token slot, timeout/abort, fila de espera, retry busy, stall timeout, cleanup temp periodico
21-40 YouTube: normalizacao URL, clientes fallback, 403/429/nsig, mensagens cookies expirados, budgets
41-60 API: requestId, retry-after, erros padronizados, selftest endpoint protegido, health detalhado
61-80 Frontend: botoes topo/recarregar, auto retry busy, mensagens claras, suporte reddit/facebook/x, timeout busca/download
81-100 SEO tecnico seguro: cache headers corretos, robots/sitemap ok, canonical fix, noindex api, llms/manifest/favicon ok
101-140 Plataformas: validar formatos/URLs, fallback H264, instagram/tiktok/facebook/reddit/x smoke tests reais
141-170 Observabilidade: logs com requestId, selftest hourly, script smoke/selftest, status lastSelfTest
171-200 UX/conteudo: textos de erro por caso, dicas bot youtube, aviso playlist/album, melhorar fluxo mobile

Status inicial: iniciar Batch 1.
