'use strict';

const fs = require('node:fs');
const path = require('node:path');
const extraSections = require('./seo-extra');

// A data do sitemap e do JSON-LD acompanha o deploy de verdade: pegamos a
// modificação mais recente entre o HTML da home e este gerador de páginas.
// Calculado uma vez no início do processo para não ficar oscilando por request.
const SITE_LAST_MODIFIED = (() => {
  const files = [__filename, path.join(__dirname, '..', 'public', 'index.html')];
  let latest = '2026-11-24';
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  for (const file of files) {
    try {
      // Data no fuso do Brasil: usar UTC aqui pode gerar "amanhã" e fazer o
      // Google recusar o sitemap por lastmod no futuro.
      const value = formatter.format(fs.statSync(file).mtime);
      if (value > latest) latest = value;
    } catch {
      /* arquivo ausente em algum ambiente: mantém a data base */
    }
  }
  return latest;
})();

// Páginas de conteúdo otimizadas para busca. Cada página tem texto, passos e
// perguntas próprias para evitar conteúdo duplicado entre as URLs.
const pages = [
  {
    slug: 'youtube',
    title: 'Download de vídeo do YouTube grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do YouTube pelo link: cole a URL e baixe em MP4 ou MP3 grátis, sem cadastro e sem app. Funciona no celular e no PC.',
    keywords: 'download youtube video, baixar video do youtube, youtube download, baixar youtube, youtube video download, baixar vídeo do youtube, download video youtube, salvar video do youtube, baixar video youtube mp4, youtube downloader, youtube video downloader, baixar videos do youtube, download de video do youtube, baixar youtube gratis, baixar youtube online, baixar video youtube pelo link, salvar video youtube, youtube mp4, youtube mp3, baixar audio do youtube, baixar musica do youtube, download youtube mp3, youtube to mp3, youtube to mp4, baixar youtube hd, download youtube hd, baixar video do youtube no celular, baixar video do youtube no pc, youtube download video mp4, baixar video publico do youtube, baixar link do youtube, video downloader youtube, youtube download gratis, baixar youtube rapido, baixar youtube sem app, baixar youtube online gratis, download youtube mp4, como baixar video do youtube, site para baixar video do youtube, baixar shorts youtube, download shorts youtube, youtube shorts download, baixar video youtube 1080p, baixar youtube em mp3, baixar youtube em mp4, youtube download pelo link, baixar video youtube agora, salvar youtube, youtube video saver, baixar video do youtube gratis online',
    h1: 'Download de vídeo do YouTube pelo link',
    lead: 'Quer fazer download de vídeo do YouTube? Cole a URL de um vídeo público, escolha MP4 ou MP3 e salve direto no seu dispositivo. O PegaLink funciona no navegador, sem cadastro e sem instalar app.',
    about: {
      heading: 'O que o PegaLink faz com um link do YouTube',
      text: 'A ferramenta lê as informações públicas do vídeo a partir da URL e monta uma lista com os formatos realmente disponíveis. Você escolhe entre vídeo MP4 em diferentes resoluções ou áudio MP3, sem precisar copiar nada para um programa externo.',
      points: [
        'A busca começa automaticamente quando você cola o link.',
        'Resoluções verticais e horizontais aparecem quando o vídeo as oferece.',
        'O arquivo é salvo direto no seu dispositivo, sem etapas extras.'
      ]
    },
    steps: [
      'Abra o YouTube e copie a URL do vídeo que deseja salvar.',
      'Volte ao PegaLink e cole o link no campo “Cole a URL do vídeo”.',
      'Clique em “Buscar vídeo” e aguarde a leitura das opções disponíveis.',
      'Escolha a resolução em MP4 ou a opção “Áudio MP3” e clique para baixar.'
    ],
    tips: [
      'Vídeos públicos e com link compartilhável funcionam melhor.',
      'Se o vídeo tiver restrição de idade ou exigir login, o download pode falhar.',
      'No celular, o arquivo vai para a pasta de downloads ou para o app Arquivos.'
    ],
    faq: [
      ['Preciso instalar algum programa para baixar do YouTube?', 'Não. O PegaLink roda inteiro no navegador: você só precisa do link do vídeo.'],
      ['Posso escolher a qualidade do vídeo?', 'Sim. Depois da busca, mostramos as resoluções MP4 disponíveis para aquele vídeo.'],
      ['Dá para salvar só o áudio?', 'Sim. Selecione “Áudio MP3” para extrair o som do vídeo.'],
      ['Por que meu link do YouTube não funcionou?', 'Links privados, apagados ou com restrição de idade podem não ser acessíveis. Confira se o vídeo abre normalmente antes de colar.'],
      ['O PegaLink é oficial do YouTube?', 'Não. É um projeto independente e não é afiliado ao YouTube.'],
      ['O MP4 escolhido pelo PegaLink já vem com som?', 'Sim. O PegaLink entrega o MP4 com imagem e áudio juntos na resolução escolhida; quando o YouTube separa vídeo e áudio, o PegaLink une a faixa antes de entregar o arquivo. Quando só há áudio, a opção MP3 resolve a gravação de som.'],
      ['Funciona no celular?', 'Sim. Veja também o guia /youtube-celular para o passo a passo no Android e iPhone.']
    ]
  },
  {
    slug: 'tiktok',
    title: 'Download de vídeo do TikTok grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do TikTok pelo link: cole a URL e baixe em MP4 ou MP3 grátis, sem app e sem cadastro. Funciona no celular e no PC.',
    keywords: 'download tiktok video, baixar video do tiktok, tiktok download, baixar tiktok, tiktok video download, baixar vídeo do tiktok, download video tiktok, salvar video do tiktok, baixar video tiktok mp4, tiktok downloader, tiktok video downloader, baixar videos do tiktok, download de video do tiktok, baixar tiktok gratis, baixar tiktok online, baixar video tiktok pelo link, salvar video tiktok, tiktok mp4, tiktok mp3, baixar audio do tiktok, baixar musica do tiktok, download tiktok mp3, baixar tiktok sem marca dagua, download tiktok sem marca dagua, tiktok sem marca d agua download, baixar tiktok hd, download tiktok hd, baixar video do tiktok no celular, baixar video do tiktok no pc, tiktok download video mp4, baixar video publico do tiktok, baixar link do tiktok, video downloader tiktok, tiktok download gratis, baixar tiktok rapido, baixar tiktok sem app, baixar tiktok online gratis, download tiktok mp4, como baixar video do tiktok, site para baixar video do tiktok, baixar video tiktok agora, baixar tiktok pelo link, salvar tiktok, tiktok video saver, baixar video curto tiktok, download video curto tiktok, baixar tiktok 1080p, baixar tiktok em mp3, baixar tiktok em mp4, tiktok download pelo link',
    h1: 'Download de vídeo do TikTok pelo link',
    lead: 'Quer baixar vídeo do TikTok? Copie o link de compartilhamento, cole no PegaLink e escolha MP4 ou MP3. O download é rápido, grátis e funciona no navegador.',
    about: {
      heading: 'Por que usar o PegaLink para salvar TikToks',
      text: 'Vídeos do TikTok podem ser salvos em MP4 com imagem e som, ou em MP3 quando você quer apenas o áudio. O PegaLink lê o link de compartilhamento e mostra as qualidades reais disponíveis para aquele post.',
      points: [
        'O link é lido diretamente do compartilhamento do app.',
        'Posts com mais de uma versão podem oferecer qualidades diferentes.',
        'Funciona no celular sem instalar nenhum aplicativo.'
      ]
    },
    steps: [
      'No TikTok, toque em “Compartilhar” e depois em “Copiar link”.',
      'Cole o link copiado no campo do PegaLink.',
      'Clique em “Buscar vídeo” para carregar as opções.',
      'Escolha MP4 para manter o vídeo ou MP3 para salvar apenas o áudio.'
    ],
    tips: [
      'Links de vídeos públicos são os mais confiáveis.',
      'Alguns vídeos podem ser bloqueados pelo próprio TikTok conforme a região ou o IP.',
      'Em redes instáveis, tente novamente em instantes se a busca falhar.',
      "Se um MP4 em alta qualidade não abrir no seu aparelho, use o VLC ou escolha a opção Áudio MP3."
    ],
    faq: [
      ['Como copio o link de um vídeo do TikTok?', 'Abra o vídeo, toque no botão de compartilhar e escolha “Copiar link”.'],
      ['Dá para baixar o áudio do TikTok?', 'Sim. Depois de buscar o vídeo, selecione a opção “Áudio MP3”.'],
      ['Por que apareceu mensagem de IP bloqueado?', 'O TikTok pode limitar o acesso de alguns IPs. Nesse caso, tente outra rede ou aguarde alguns minutos.'],
      ['Funciona no iPhone?', 'Sim. No iOS, o arquivo costuma ser salvo no app Arquivos.'],
      ['O PegaLink é afiliado ao TikTok?', 'Não. Somos um serviço independente.'],
      ['O vídeo baixado em MP4 vem com som junto?', 'Sim. Quando o TikTok publica com a trilha no mesmo arquivo ou separa video e audio, o PegaLink une a faixa e entrega o MP4 com som. Quando so ha audio, a opcao Audio MP3 resolve a gravacao de som.'],
      ["O vídeo baixado não abre ou só toca o áudio. O que fazer?", "Alguns vídeos do TikTok em alta qualidade usam H.265/HEVC, que nem todo player suporta. Se não abrir, tente o VLC (ou outro player com HEVC) ou baixe a opção Áudio MP3."]
    ]
  },
  {
    slug: 'instagram',
    title: 'Download de vídeo do Instagram e Reels grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do Instagram pelo link: salve Reels e posts públicos em MP4 ou MP3 grátis. Sem cadastro, sem app, no celular ou no PC.',
    keywords: 'download instagram video, baixar video do instagram, instagram download, baixar instagram, instagram video download, baixar vídeo do instagram, download video instagram, salvar video do instagram, baixar reels instagram, download reels instagram, instagram reels download, baixar video instagram mp4, instagram downloader, instagram video downloader, baixar videos do instagram, download de video do instagram, baixar video do instagram gratis, baixar video do instagram online, baixar video instagram pelo link, salvar video instagram, baixar reels do instagram, download reels, reels downloader, instagram mp4, instagram mp3, baixar audio do instagram, baixar video instagram hd, baixar story instagram, download story instagram, instagram story download, baixar video do instagram no celular, baixar video do instagram no pc, instagram download video mp4, baixar midia do instagram, salvar reels instagram, download video reels, baixar postagem do instagram, baixar video publico do instagram, instagram salvar video, baixar link do instagram, video downloader instagram, instagram download gratis, baixar video instagram rapido, baixar video instagram sem app, baixar video instagram online gratis, download instagram mp4, download instagram reels mp3, baixar conteudo do instagram, como baixar video do instagram, site para baixar video do instagram',
    h1: 'Download de vídeo do Instagram pelo link',
    lead: 'Quer baixar vídeo ou Reels do Instagram? Cole a URL pública no PegaLink, escolha MP4 ou MP3 e faça o download no navegador, sem cadastro e sem app.',
    about: {
      heading: 'Salvar posts e Reels públicos com praticidade',
      text: 'O PegaLink acessa somente conteúdo público do Instagram a partir da URL. Não é preciso entrar na sua conta: o link do post ou do Reel é suficiente para gerar o arquivo em MP4 ou MP3.',
      points: [
        'Sem login, sem cadastro e sem aplicativo.',
        'Compatível com posts e Reels de contas públicas.',
        'Escolha MP4 para assistir ou MP3 para ouvir offline.'
      ]
    },
    steps: [
      'No Instagram, toque nos três pontos do post e escolha “Copiar link”.',
      'Cole a URL no campo do PegaLink.',
      'Clique em “Buscar vídeo” e aguarde as opções.',
      'Selecione o formato desejado e clique para salvar o arquivo.'
    ],
    tips: [
      'Conteúdos de contas públicas são os que funcionam melhor.',
      'Stories e mídias que exigem login podem não ser baixáveis.',
      'Para áudio de um Reel, escolha a opção MP3 após a busca.'
    ],
    faq: [
      ['Preciso estar logado no Instagram?', 'Não. Para vídeos públicos, basta o link.'],
      ['Posso baixar Reels?', 'Sim. Copie o link do Reel e cole no PegaLink.'],
      ['Consigo salvar somente o áudio?', 'Sim, escolhendo “Áudio MP3” entre as opções.'],
      ['Por que um post privado não aparece?', 'O serviço só acessa conteúdo público; posts privados exigem permissão do dono da conta.'],
      ['O PegaLink é oficial do Instagram?', 'Não. É um projeto independente e não afiliado ao Instagram.'],
      ['O Reel baixado em MP4 vem com som?', 'Sim. Quando o Reel tem trilha ou áudio, o MP4 inclui o som junto; se não houver áudio, use a opção Áudio MP3.'],
      ['Funciona no celular?', 'Sim. Veja também o guia /instagram-celular para salvar Reels e posts no Android e iPhone.']
    ]
  },
  {
    slug: 'mp3',
    title: 'Download MP3 pelo link grátis (YouTube, TikTok, Instagram) | PegaLink',
    description: 'Baixar MP3 pelo link: converta vídeo do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter) para áudio grátis, sem cadastro e sem app. Rápido no celular e no PC.',
    keywords: 'baixar mp3, baixar mp3 pelo link, extrair áudio de vídeo, converter vídeo para mp3, download mp3 grátis, youtube mp3, tiktok mp3',
    h1: 'Download de áudio em MP3 pelo link',
    lead: 'Quer baixar só o áudio de um vídeo? Cole o link do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter) e salve em MP3 grátis, direto no navegador.',
    about: {
      heading: 'Como funciona a extração de MP3',
      text: 'A ferramenta identifica a faixa de áudio disponível no vídeo original e a entrega pronta em MP3. Não há conversão manual: o arquivo acompanha o melhor áudio oferecido pela fonte.',
      points: [
        'Útil para músicas, podcasts, aulas e entrevistas.',
        'Funciona para links de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter).',
        'Salve o MP3 na pasta de músicas do celular para ouvir offline.'
      ]
    },
    steps: [
      'Copie a URL do vídeo na plataforma de origem.',
      'Cole o link no campo do PegaLink e clique em “Buscar vídeo”.',
      'Escolha a opção “Áudio MP3” na lista de formatos.',
      'Clique para baixar e salvar o arquivo no seu dispositivo.'
    ],
    tips: [
      'O MP3 é útil para músicas, podcasts e vídeos que você quer ouvir sem imagem.',
      'A disponibilidade depende do áudio original do vídeo.',
      'Respeite direitos autorais: baixe apenas conteúdo seu ou autorizado.'
    ],
    faq: [
      ['O MP3 é gratuito?', 'Sim. Não há cadastro nem cobrança para extrair o áudio.'],
      ['Qual a qualidade do áudio?', 'A qualidade acompanha o áudio disponível no vídeo original.'],
      ['Funciona para TikTok e Instagram?', 'Sim, além do YouTube.'],
      ['Preciso converter depois?', 'Não. O arquivo já vem pronto em MP3.'],
      ['Posso usar o áudio comercialmente?', 'Somente se você tiver direitos sobre o conteúdo.'],
      ["O MP3 funciona no celular?", "Sim. O arquivo MP3 toca na maioria dos players de celular e computador."]
    ]
  },
  {
    slug: 'mp4',
    title: 'Download de vídeo em MP4 grátis pelo link (HD) | PegaLink',
    description: 'Baixar vídeo em MP4 pelo link: YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter) com qualidade disponível (HD quando houver). Grátis, sem cadastro e sem app.',
    keywords: 'baixar mp4, download video mp4, baixar video em mp4, salvar vídeo em mp4, baixar vídeo hd, mp4 pelo link, downloader de vídeo mp4',
    h1: 'Download de vídeos em MP4 pelo link',
    lead: 'Quer baixar vídeo em MP4? Cole o link do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter), escolha a qualidade e salve no celular ou PC. Grátis e sem app.',
    about: {
      heading: 'Por que escolher MP4 para salvar seus vídeos',
      text: 'MP4 é o formato mais aceito por celulares, computadores e televisões. No PegaLink você recebe o vídeo já com imagem e som, na resolução escolhida, sem precisar converter depois.',
      points: [
        'Abre no player padrão do seu dispositivo.',
        'Entrega a melhor qualidade quando o original oferece HD.',
        'Oferece versões mais leves para economizar dados no celular.'
      ]
    },
    steps: [
      'Copie o link do vídeo que deseja manter com imagem e som.',
      'Cole a URL no PegaLink e clique em “Buscar vídeo”.',
      'Escolha a resolução MP4 desejada entre as opções listadas.',
      'Clique para baixar; o arquivo vai para a pasta de downloads.'
    ],
    tips: [
      'Resoluções maiores geram arquivos maiores.',
      'MP4 funciona em praticamente todos os players atuais.',
      'Se uma resolução falhar, tente a seguinte na lista.'
    ],
    faq: [
      ['Qual resolução devo escolher?', 'Melhor qualidade entrega o teto superior do vídeo; 720p equilibra qualidade e tamanho; 480p é mais leve para celular.'],
      ['O vídeo sai com áudio?', 'Sim, as opções MP4 mantêm o som quando ele está disponível na fonte.'],
      ['Posso baixar em HD?', 'Sim, quando o vídeo original oferece essa resolução.'],
      ['Funciona em qualquer plataforma?', 'Funciona para links públicos de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter).'],
      ['Preciso instalar um player?', 'Não. O MP4 abre no player padrão do seu dispositivo.'],
      ["O MP4 sai com áudio?", "Sim. O PegaLink prioriza MP4 com vídeo e áudio juntos. Se a plataforma separar as faixas, o serviço une antes de entregar."]
    ]
  },
  {
    slug: 'youtube-mp3',
    title: 'YouTube para MP3: converter e baixar grátis | PegaLink',
    description: 'Quer baixar YouTube em MP3? Cole o link, converta e faça download do áudio grátis, sem cadastro e sem app. Funciona no celular e no PC.',
    keywords: 'youtube mp3, converter youtube para mp3, baixar mp3 youtube, baixar áudio do youtube, youtube para mp3 online, extrair mp3 do youtube, download mp3 youtube',
    h1: 'Converter YouTube para MP3 pelo link',
    lead: 'Quer baixar áudio do YouTube em MP3? Cole o link do vídeo público, clique em buscar e salve o áudio no seu dispositivo. Rápido, grátis e sem instalar app.',
    steps: [
      'Copie a URL do vídeo do YouTube.',
      'Cole no PegaLink e clique em “Buscar vídeo”.',
      'Escolha “Áudio MP3” na lista de formatos.',
      'Clique para baixar o arquivo de áudio.'
    ],
    tips: [
      'Use apenas vídeos que você tem permissão para salvar.',
      'A extração depende do áudio original estar disponível.',
      'Para ouvir offline, salve o MP3 na pasta de músicas do seu celular.'
    ],
    faq: [
      ['A conversão é online?', 'Sim, você não precisa instalar nenhum conversor.'],
      ['Preciso criar conta?', 'Não. O serviço é gratuito e sem cadastro.'],
      ['Posso converter playlists inteiras?', 'Não. O PegaLink trabalha com um link de vídeo por vez.'],
      ['O áudio sai em boa qualidade?', 'A qualidade segue a faixa de áudio original do vídeo.'],
      ['É permitido?', 'Use apenas com conteúdo próprio ou autorizado e respeite os termos da plataforma.'],
      ["O áudio vem com boa qualidade?", "O PegaLink extrai o áudio disponível do vídeo e entrega em MP3 para tocar no seu aparelho."]
    ]
  },
  {
    slug: 'shorts',
    title: 'Download de YouTube Shorts grátis (MP4/MP3) | PegaLink',
    description: 'Baixar YouTube Shorts pelo link: cole a URL e salve em MP4 ou MP3 grátis, sem app e sem cadastro. Funciona no celular e no PC.',
    keywords: 'baixar youtube shorts, download shorts, salvar shorts, youtube shorts mp4, shorts mp3, baixar video curto do youtube, baixar shorts pelo link',
    h1: 'Download de YouTube Shorts pelo link',
    lead: 'Quer baixar Shorts do YouTube? Copie o link do vídeo curto, cole no PegaLink e escolha MP4 ou MP3. Rápido, grátis e sem instalar app.',
    about: {
      heading: 'Baixar Shorts em vídeo ou áudio',
      text: 'Links de YouTube Shorts são tratados como qualquer outro vídeo do YouTube. O PegaLink reconhece o formato vertical e oferece MP4 na maior resolução disponível ou MP3 para guardar apenas o som.',
      points: [
        'Funciona com links curtos de compartilhamento do YouTube.',
        'O MP4 sai em formato vertical, pronto para o celular.',
        'O MP3 permite reutilizar o áudio do Short.'
      ]
    },
    steps: [
      'Abra o Short no YouTube e use “Compartilhar” para copiar o link.',
      'Cole a URL no campo do PegaLink.',
      'Clique em “Buscar vídeo”.',
      'Escolha MP4 ou MP3 e salve o arquivo.'
    ],
    tips: [
      'Funciona da mesma forma que um vídeo comum do YouTube.',
      'Links de Shorts públicos são lidos normalmente pela ferramenta.',
      'Se o Short tiver sido apagado, o link não retornará o arquivo.'
    ],
    faq: [
      ['Shorts são tratados como vídeos normais?', 'Sim, basta o link de compartilhamento.'],
      ['Dá para salvar só o som?', 'Sim, escolhendo MP3.'],
      ['Preciso de cadastro?', 'Não, o PegaLink é gratuito e aberto.'],
      ['Funciona no celular?', 'Sim, em Android e iPhone pelo navegador.'],
      ['Por que falhou?', 'Verifique se o link abre e se o vídeo é público.'],
      ["Posso baixar Shorts no celular?", "Sim. Copie o link do Short, cole no PegaLink pelo navegador do celular e escolha MP4 ou MP3."]
    ]
  },
  {
    slug: 'reels',
    title: 'Download de Reels do Instagram grátis (MP4/MP3) | PegaLink',
    description: 'Baixar Reels do Instagram pelo link: cole a URL e salve em MP4 ou MP3 grátis, sem login e sem app. Funciona no celular e no PC.',
    keywords: 'baixar reels, baixar reels do instagram, download reels instagram, salvar reels, reels mp4, reels mp3, baixar vídeo de reels pelo link',
    h1: 'Download de Reels do Instagram pelo link',
    lead: 'Quer baixar Reels do Instagram? Copie o link do Reel público, cole no PegaLink e escolha MP4 ou MP3. Download rápido no navegador, sem login.',
    steps: [
      'No Reel, toque nos três pontos e escolha “Copiar link”.',
      'Cole o link no PegaLink.',
      'Clique em “Buscar vídeo” e aguarde as opções.',
      'Selecione MP4 ou MP3 e faça o download.'
    ],
    tips: [
      'Reels de contas públicas são acessíveis pelo link.',
      'Conteúdos com restrição de idade podem não funcionar.',
      'No celular, o arquivo pode ir para a galeria ou app Arquivos.'
    ],
    faq: [
      ['Preciso de login para baixar Reels?', 'Não, para Reels públicos basta o link.'],
      ['Posso salvar o áudio do Reel?', 'Sim, escolha a opção MP3 após a busca.'],
      ['Funciona para qualquer Reel?', 'Funciona para conteúdo público; reels privados não são acessíveis.'],
      ['O arquivo sai sem marca d’água?', 'O arquivo segue o que a plataforma disponibiliza publicamente.'],
      ['É gratuito?', 'Sim, sem cadastro e sem cobrança.'],
      ["Posso baixar Reels no celular?", "Sim. Use o navegador do celular, cole o link do Reel e escolha MP4 ou MP3. Veja também o guia /instagram-celular."]
    ]
  },
  {
    slug: 'como-baixar-video',
    title: 'Como baixar vídeo pelo link (guia grátis) | PegaLink',
    description: 'Como baixar vídeo pelo link no celular ou PC: copie a URL do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter) e salve em MP4 ou MP3 grátis, sem app.',
    keywords: 'como baixar vídeo, baixar vídeo pelo link, tutorial baixar vídeo, salvar vídeo do celular, baixar vídeo online, guia download de vídeo',
    h1: 'Como baixar vídeo pelo link (passo a passo)',
    lead: 'Quer baixar vídeo pelo link? Copie a URL do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter), cole no PegaLink e salve em MP4 ou MP3. Funciona no celular e no computador.',
    steps: [
      'Abra o aplicativo ou site onde o vídeo está publicado.',
      'Use o botão de compartilhar e escolha “Copiar link”.',
      'No PegaLink, cole o link e clique em “Buscar vídeo”.',
      'Escolha MP4 para vídeo ou MP3 para áudio e clique para salvar.'
    ],
    tips: [
      'Sempre confira se o link copiado começa com https://.',
      'Vídeos privados ou apagados não podem ser recuperados.',
      'Use apenas conteúdo próprio ou com autorização dos direitos autorais.'
    ],
    faq: [
      ['Quais plataformas são aceitas?', 'YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter).'],
      ['Funciona sem instalar aplicativo?', 'Sim, tudo acontece no navegador.'],
      ['Posso escolher a qualidade?', 'Sim, quando a plataforma oferece mais de uma resolução.'],
      ['O que fazer se der erro?', 'Confira o link, tente outra rede e verifique se o vídeo é público.'],
      ['É legal baixar qualquer vídeo?', 'Não. Respeite direitos autorais e os termos de uso das plataformas.'],
      ["Funciona em Android e iPhone?", "Sim. O PegaLink funciona no navegador do celular, sem instalar aplicativo."]
    ]
  },
  {
    slug: 'video-gratis',
    title: 'Baixar vídeo grátis pelo link (YouTube, TikTok, Instagram) | PegaLink',
    description: 'Baixar vídeo grátis pelo link: YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter) em MP4 ou MP3. Sem cadastro, sem assinatura e sem instalar app.',
    keywords: 'baixar vídeo grátis, download gratis, downloader gratuito, salvar vídeo sem pagar, baixar mp4 grátis, baixar mp3 grátis',
    h1: 'Baixar vídeos grátis pelo link',
    lead: 'Quer baixar vídeo grátis? Cole o link do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter) e salve em MP4 ou MP3 no navegador, sem conta e sem pagar.',
    steps: [
      'Copie o link do vídeo que você quer guardar.',
      'Cole o link no campo do PegaLink.',
      'Clique em “Buscar vídeo”.',
      'Escolha MP4 ou MP3 e salve gratuitamente no seu dispositivo.'
    ],
    tips: [
      'Sem assinatura: a ferramenta é livre para uso pessoal.',
      'Sem instalação: funciona em qualquer navegador moderno.',
      'Use com responsabilidade e respeite os direitos dos criadores.'
    ],
    faq: [
      ['O download é realmente grátis?', 'Sim, não cobramos pelo uso básico da ferramenta.'],
      ['Preciso de cartão ou cadastro?', 'Não.'],
      ['Tem limite de downloads?', 'Pode haver limite temporário para evitar sobrecarga do servidor.'],
      ['Quais formatos são gratuitos?', 'MP4 e MP3.'],
      ['Posso usar em vídeos de terceiros?', 'Apenas com autorização ou para conteúdo público permitido.'],
      ["Posso usar no celular?", "Sim. Funciona no navegador do Android e do iPhone, sem instalar aplicativo."]
    ]
  },
  {
    slug: 'tiktok-sem-marca-dagua',
    title: "Baixar TikTok sem marca d'água grátis (quando disponível) | PegaLink",
    description: "Baixar TikTok sem marca d'água pelo link: cole a URL e salve em MP4 grátis no celular ou PC, sem cadastro e sem app, quando disponível.",
    keywords: "tiktok sem marca d'agua, baixar tiktok sem marca d'agua, download tiktok sem marca d'agua, salvar video tiktok sem marca d'agua, tiktok hd sem marca d'agua",
    h1: "Baixar TikTok sem marca d'água pelo link",
    lead: "Quer baixar TikTok sem marca d'água? Cole o link no PegaLink e salve em MP4. Quando o TikTok disponibiliza uma versão sem marca, o PegaLink tenta usar essa opção.",
    steps: [
      "No TikTok, toque em “Compartilhar” e escolha “Copiar link”.",
      "Cole o link no campo do PegaLink e clique em “Buscar vídeo”.",
      "Escolha uma opção MP4 na lista de formatos.",
      "Clique para baixar e salve o arquivo no seu dispositivo."
    ],
    tips: [
      "Não prometemos remover marcas d'água: o arquivo segue o que o TikTok oferece publicamente.",
      "Vídeos públicos costumam ter mais formatos disponíveis do que links de contas privadas.",
      "Se aparecer aviso de IP bloqueado, tente outra rede ou aguarde alguns minutos."
    ],
    faq: [
      ["O PegaLink remove a marca d'água do TikTok?", "Não editamos o vídeo. Salvamos a versão pública disponível; se ela já vier sem marca d'água, é essa que você recebe."],
      ["Preciso instalar um aplicativo?", "Não. O download acontece pelo navegador."],
      ["Posso salvar o áudio desse vídeo?", "Sim. Escolha “Áudio MP3” depois da busca."],
      ["Por que o arquivo ainda tem marca d'água?", "Algumas publicações só são disponibilizadas com marca d'água pela própria plataforma."],
      ["É afiliado ao TikTok?", "Não. O PegaLink é um projeto independente."],
      ["Posso baixar no celular?", "Sim. Cole o link no navegador do celular e salve o MP4 disponível."]
    ]
  },
  {
    slug: 'tiktok-mp3',
    title: 'Baixar TikTok em MP3 grátis pelo link | PegaLink',
    description: 'Baixar TikTok em MP3: cole o link e extraia só o áudio grátis, sem app e sem cadastro. Funciona no celular e no PC.',
    keywords: 'tiktok mp3, baixar tiktok mp3, baixar áudio do tiktok, tiktok para mp3, extrair mp3 do tiktok, download mp3 tiktok',
    h1: 'Baixar TikTok em MP3 pelo link',
    lead: 'Quer baixar o áudio de um TikTok em MP3? Copie o link, cole no PegaLink e salve só o som no celular ou computador.',
    steps: [
      'Abra o vídeo no TikTok e toque em “Compartilhar”.',
      'Escolha “Copiar link” e cole a URL no PegaLink.',
      'Clique em “Buscar vídeo” e aguarde aparecerem as opções.',
      'Selecione “Áudio MP3” e clique para baixar o som.'
    ],
    tips: [
      'A qualidade do MP3 depende da faixa de áudio original do vídeo.',
      'Use apenas áudio que você tenha permissão para salvar.',
      'No celular, o arquivo pode aparecer no app Arquivos ou na pasta de downloads.'
    ],
    faq: [
      ['O MP3 do TikTok é gratuito?', 'Sim, sem cadastro e sem assinatura.'],
      ['Dá para escolher a qualidade do áudio?', 'A ferramenta usa a melhor faixa de áudio disponibilizada no vídeo.'],
      ['Funciona para qualquer TikTok?', 'Funciona para vídeos públicos acessíveis pelo link.'],
      ['Preciso converter o arquivo depois?', 'Não. O download já chega em formato MP3.'],
      ['Posso usar o áudio em um vídeo meu?', 'Somente com autorização de quem detém os direitos.'],
      ["Funciona no celular?", "Sim. Cole o link do TikTok no navegador do celular e escolha Áudio MP3."]
    ]
  },
  {
    slug: 'tiktok-stories',
    title: 'Baixar Stories do TikTok grátis pelo link | PegaLink',
    description: 'Baixar Stories do TikTok pelo link quando estiver público: cole a URL e salve em MP4 ou MP3 grátis, sem app e sem cadastro.',
    keywords: 'baixar story tiktok, download stories tiktok, salvar story tiktok, baixar stories do tiktok, story tiktok download',
    h1: 'Baixar Stories do TikTok pelo link',
    lead: 'Quer baixar Stories do TikTok? Cole o link público no PegaLink e veja os formatos disponíveis para salvar em MP4 ou MP3.',
    steps: [
      'Copie o link de compartilhamento do story ou slideshow no TikTok.',
      'Cole a URL no campo do PegaLink.',
      'Clique em “Buscar vídeo” para verificar se há mídia pública disponível.',
      'Selecione MP4 ou MP3 e salve o arquivo.'
    ],
    tips: [
      'Stories que exigem login ou seguem apenas uma lista restrita podem não ser acessíveis.',
      'Se o link apontar para várias imagens, o resultado depende do que a plataforma disponibiliza.',
      'Use o botão “Nova busca” para testar outro link sem recarregar a página.'
    ],
    faq: [
      ['Consigo baixar stories sem entrar na minha conta?', 'Para stories públicos, basta o link. Conteúdo que exige login não é acessível.'],
      ['Slideshows viram um único arquivo?', 'O resultado depende de como o TikTok publica a mídia; quando há um arquivo de vídeo, ele aparece na lista de formatos.'],
      ['Posso salvar só o áudio?', 'Sim, quando há faixa de áudio disponível, escolha “Áudio MP3”.'],
      ['Por que a busca falhou?', 'O link pode ter expirado, ser privado ou estar bloqueado para o IP do servidor.'],
      ['O PegaLink é oficial do TikTok?', 'Não. É um serviço independente.'],
      ["Funciona no celular?", "Sim. Copie o link do story/slideshow no celular, cole no PegaLink e escolha o formato."]
    ]
  },
  {
    slug: 'tiktok-hd',
    title: 'Baixar TikTok em HD grátis pelo link (MP4) | PegaLink',
    description: 'Baixar TikTok em HD: cole o link e salve em MP4 com a melhor qualidade disponível, grátis, sem cadastro e sem app.',
    keywords: 'baixar tiktok hd, tiktok hd, baixar video tiktok em hd, download tiktok hd, salvar tiktok em alta qualidade, tiktok full hd',
    h1: 'Baixar TikTok em HD pelo link',
    lead: 'Quer baixar TikTok em HD? Cole o link no PegaLink e escolha a maior resolução disponível para salvar em MP4.',
    steps: [
      'Abra o vídeo no TikTok e toque em “Compartilhar”.',
      'Escolha “Copiar link” e cole a URL no campo do PegaLink.',
      'A busca começa sozinha; aguarde aparecer a lista de formatos.',
      'Selecione a opção “Melhor qualidade” para baixar a maior resolução disponível.'
    ],
    tips: [
      'A resolução depende do arquivo original publicado no TikTok.',
      '“Qualidade leve” gera um arquivo menor quando você quer economizar espaço ou dados.',
      'O PegaLink não aumenta a resolução: ele entrega o que a plataforma disponibiliza.',
      'MP4 em H.265/HEVC pode não abrir em alguns aparelhos; o VLC costuma reproduzir sem problemas.'
    ],
    faq: [
      ['O download sai em Full HD?', 'Quando o vídeo original tem essa resolução, a opção de melhor qualidade aparece na lista.'],
      ['Por que a qualidade foi menor do que eu esperava?', 'O TikTok pode publicar versões diferentes conforme o dispositivo de origem; o site mostra o que está disponível.'],
      ['Preciso pagar para baixar em HD?', 'Não. O PegaLink é gratuito e é mantido por anúncios.'],
      ['Posso escolher um arquivo menor?', 'Sim. Use a opção “Qualidade leve” depois da busca.'],
      ['Funciona no iPhone?', 'Sim. O arquivo costuma aparecer na pasta Downloads do app Arquivos.'],
      ["O vídeo HD não abre no meu celular. Por quê?", "Pode ser o codec H.265/HEVC, comum em vídeos HD do TikTok e não compatível com todos os players. Use o VLC ou baixe o áudio em MP3."]
    ]
  },
  {
    slug: 'tiktok-video-download',
    title: 'TikTok video download: salve vídeos pelo link — PegaLink',
    description: 'Faça seu TikTok video download em MP4 ou MP3 pelo navegador. Cole o link, escolha o formato e salve o arquivo sem cadastro e sem aplicativo.',
    keywords: 'tiktok video download, video download tiktok, tiktok downloader online, baixar video tiktok pelo link, salvar video tiktok gratis, download video tiktok mp4',
    h1: 'TikTok video download: como salvar pelo link',
    lead: 'O jeito mais direto de fazer o download de um vídeo do TikTok é copiar a URL de compartilhamento e colá-la aqui. O PegaLink lê o link e já mostra as opções de MP4 e MP3.',
    steps: [
      'Copie o link do vídeo no aplicativo do TikTok.',
      'Cole a URL no campo do PegaLink; a busca inicia automaticamente.',
      'Confira o título e a miniatura para confirmar se é o vídeo certo.',
      'Clique em MP4 para manter a imagem ou em “Áudio MP3” para salvar só o som.'
    ],
    tips: [
      'Links curtos do tipo vm.tiktok.com também costumam funcionar.',
      'Vídeos de contas públicas são os mais acessíveis.',
      'Se o TikTok bloquear o IP do servidor, tente outra rede ou aguarde alguns minutos.'
    ],
    faq: [
      ['Quais links do TikTok funcionam?', 'Links de vídeos públicos com @usuario/video, links curtos e links de slideshow.'],
      ['O download é gratuito?', 'Sim, sem cadastro e sem assinatura.'],
      ['O arquivo fica salvo no servidor?', 'Não mantemos cópias permanentes; o arquivo é entregue direto para o seu navegador.'],
      ['Dá para baixar o áudio separado?', 'Sim, escolhendo “Áudio MP3” na lista de formatos.'],
      ['É um site oficial?', 'Não. O PegaLink é independente e não é afiliado ao TikTok.'],
      ["O MP4 vem com som?", "Sim. O PegaLink entrega o vídeo com áudio quando a plataforma disponibiliza as faixas."]
    ]
  },
  {
    slug: 'tiktok-slideshow',
    title: 'Baixar slideshow do TikTok grátis em MP4 | PegaLink',
    description: 'Baixar slideshow do TikTok pelo link: cole a URL e salve em MP4 grátis, sem app e sem cadastro, quando disponível.',
    keywords: 'baixar slideshow tiktok, salvar slideshow tiktok, tiktok slideshow mp4, apresentação de slides tiktok, slide tiktok download',
    h1: 'Baixar slideshow do TikTok em MP4',
    lead: 'Quer baixar slideshow do TikTok? Cole o link da publicação no PegaLink e salve em MP4 quando o formato estiver disponível.',
    steps: [
      'No TikTok, abra a publicação em slideshow e toque em “Compartilhar”.',
      'Escolha “Copiar link” e cole a URL no PegaLink.',
      'Clique em “Buscar vídeo” se a busca automática não iniciar.',
      'Se houver um arquivo de vídeo na lista, selecione MP4 e baixe.'
    ],
    tips: [
      'O resultado depende de como o TikTok publicou o slideshow.',
      'Quando há áudio, a opção “Áudio MP3” também aparece.',
      'Se o link trouxer apenas imagens soltas, o download em vídeo pode não estar disponível.'
    ],
    faq: [
      ['Slideshow sempre vira um MP4?', 'Nem sempre. Depende do formato em que o TikTok disponibiliza a publicação.'],
      ['A música vem junto?', 'Quando o arquivo de vídeo inclui a trilha, sim.'],
      ['Posso salvar as fotos separadamente?', 'O PegaLink trabalha com o arquivo de vídeo oferecido pelo link.'],
      ['Preciso entrar na minha conta?', 'Não, para conteúdo público basta o link.'],
      ['Por que não apareceu nenhum formato?', 'O conteúdo pode ser privado, ter expirado ou estar bloqueado para o servidor.'],
      ["Consigo salvar no celular?", "Sim. Abra o PegaLink no navegador do celular, cole o link do slideshow e baixe o MP4."]
    ]
  },
  {
    slug: 'tiktok-celular',
    title: 'Baixar TikTok no celular grátis (Android/iPhone) | PegaLink',
    description: 'Baixar TikTok no celular: cole o link no navegador e salve em MP4 ou MP3 grátis, sem instalar app. Funciona no Android e no iPhone.',
    keywords: 'baixar tiktok no celular, baixar video do tiktok no celular, download tiktok android, baixar tiktok iphone, salvar video tiktok no celular',
    h1: 'Baixar TikTok no celular (Android e iPhone)',
    lead: 'Quer baixar TikTok no celular? Cole o link no PegaLink pelo navegador e salve em MP4 ou MP3. Sem app, grátis e rápido no Android ou iPhone.',
    steps: [
      'No app do TikTok, toque em “Compartilhar” e em “Copiar link”.',
      'Abra o PegaLink no Chrome (Android) ou no Safari (iPhone).',
      'Cole a URL no campo; a busca começa sozinha.',
      'Escolha MP4 ou MP3 e toque para baixar.'
    ],
    tips: [
      'No Android, o arquivo costuma ir para a pasta Download.',
      'No iPhone, abra o app Arquivos para encontrar o download; toque em Compartilhar para enviar para Fotos.',
      'Use uma conexão estável para arquivos maiores em HD.'
    ],
    faq: [
      ['Funciona no Android?', 'Sim, com qualquer navegador moderno, sem app extra.'],
      ['Funciona no iPhone?', 'Sim. O Safari salva na pasta Downloads do app Arquivos.'],
      ['Preciso de permissão de acesso aos arquivos?', 'Apenas a permissão normal do navegador para salvar downloads.'],
      ['O vídeo aparece na galeria?', 'No Android costuma aparecer; no iPhone, salve pelo app Arquivos.'],
      ['É seguro?', 'O site não pede login nem senha. Os anúncios ajudam a manter o serviço gratuito.']
    ]
  },
  {
    slug: 'tiktok-pc',
    title: 'Baixar TikTok no PC grátis pelo link (MP4/MP3) | PegaLink',
    description: 'Baixar TikTok no PC: cole o link no navegador e salve em MP4 ou MP3 grátis no Windows, Mac ou Linux, sem instalar programa.',
    keywords: 'baixar tiktok no pc, download tiktok computador, salvar video tiktok no windows, tiktok downloader pc, baixar video tiktok no computador',
    h1: 'Baixar TikTok no PC pelo link',
    lead: 'Quer baixar TikTok no computador? Copie o link do vídeo, cole no PegaLink e salve em MP4 ou MP3 sem instalar nada.',
    steps: [
      'Abra o vídeo no TikTok pelo navegador e copie o endereço da página.',
      'Cole a URL no campo do PegaLink e aguarde a busca automática.',
      'Escolha a resolução em MP4 ou a opção “Áudio MP3”.',
      'Clique para baixar; o arquivo vai para a pasta Downloads do navegador.'
    ],
    tips: [
      'Funciona em Windows, macOS e Linux, sem instalar software.',
      'Resoluções maiores podem gerar arquivos maiores.',
      'Use o botão “Nova busca” para testar outro link sem recarregar a página.'
    ],
    faq: [
      ['Preciso instalar um programa no PC?', 'Não. O download é feito pelo navegador.'],
      ['Quais navegadores funcionam?', 'Chrome, Edge, Firefox e Safari, entre outros navegadores modernos.'],
      ['Onde o arquivo é salvo?', 'Na pasta definida como padrão de downloads do seu navegador.'],
      ['Consigo baixar só o áudio?', 'Sim, selecionando “Áudio MP3”.'],
      ['Por que a busca falhou?', 'O vídeo pode ser privado, ter sido apagado ou estar bloqueado para o IP do servidor.'],
      ["O vídeo baixado no PC vem com som?", "Sim. O MP4 é entregue com áudio quando disponível; também há opção de MP3."]
    ]
  },
  {
    slug: 'instagram-video',
    title: 'Baixar vídeo do Instagram grátis (MP4/MP3) | PegaLink',
    description: 'Baixar vídeo do Instagram pelo link: cole a URL do post público e salve em MP4 ou MP3 grátis, sem login e sem app.',
    keywords: 'baixar video do instagram, instagram video download, salvar video do instagram, download instagram mp4, baixar post do instagram',
    h1: 'Baixar vídeos do Instagram pelo link',
    lead: 'Quer baixar vídeo do Instagram? Cole o link do post público no PegaLink e escolha MP4 ou MP3 para salvar no celular ou PC.',
    steps: [
      'No Instagram, toque nos três pontos do post e escolha “Copiar link”.',
      'Cole a URL no campo do PegaLink; a busca inicia sozinha.',
      'Confira se o título e a miniatura correspondem ao post desejado.',
      'Selecione MP4 ou MP3 e clique para baixar.'
    ],
    tips: [
      'Conteúdos de contas públicas são os que funcionam melhor.',
      'Publicações que exigem login podem não ser acessíveis.',
      'Respeite direitos autorais e baixe apenas conteúdo próprio ou permitido.'
    ],
    faq: [
      ['Preciso estar logado no Instagram?', 'Não. Para posts públicos, o link é suficiente.'],
      ['Funciona para fotos?', 'O foco do PegaLink é vídeo e áudio; o resultado depende do que o link disponibiliza.'],
      ['Posso salvar o áudio do post?', 'Sim, quando há faixa de áudio, escolha “Áudio MP3”.'],
      ['Por que nada apareceu?', 'O post pode ser privado, ter sido removido ou estar restrito.'],
      ['O PegaLink é oficial?', 'Não. Somos independentes e não afiliados ao Instagram.'],
      ["O vídeo vem com som?", "Sim. Quando a publicação pública tem áudio, o MP4 é entregue com som."]
    ]
  },
  {
    slug: 'instagram-stories',
    title: 'Baixar Stories do Instagram grátis pelo link | PegaLink',
    description: 'Baixar Stories do Instagram pelo link quando for público: cole a URL e salve em MP4 ou MP3 grátis, sem app e sem login.',
    keywords: 'baixar stories do instagram, download stories instagram, salvar story instagram, story downloader instagram, baixar story instagram',
    h1: 'Baixar Stories do Instagram pelo link',
    lead: 'Quer baixar Stories do Instagram? Cole o link público no PegaLink e veja se há MP4 ou MP3 disponível para download.',
    steps: [
      'Copie o link de compartilhamento do story no Instagram.',
      'Cole a URL no campo do PegaLink.',
      'Aguarde a busca automática carregar as opções.',
      'Se aparecer um formato MP4, selecione-o e baixe o arquivo.'
    ],
    tips: [
      'Stories que exigem login ou seguem listas restritas podem falhar.',
      'Links de stories temporários podem expirar rapidamente.',
      'Conteúdo de contas privadas não é acessível sem autorização.'
    ],
    faq: [
      ['Consigo baixar story sem entrar na minha conta?', 'Para stories públicos com link, sim. Conteúdo restrito não é acessível.'],
      ['Por que o link expirou?', 'Stories desaparecem após o prazo da plataforma; links antigos deixam de funcionar.'],
      ['O story vira um vídeo?', 'Quando a mídia publicada é um vídeo, ela aparece como MP4 na lista.'],
      ['Dá para salvar o áudio?', 'Se o story tiver áudio, a opção MP3 também aparece.'],
      ['É gratuito?', 'Sim, sem cadastro.'],
      ["Dá para baixar no celular?", "Sim. Cole o link do story público no navegador do celular e tente salvar em MP4."]
    ]
  },
  {
    slug: 'youtube-mp4',
    title: 'Baixar vídeo do YouTube em MP4 (HD) grátis | PegaLink',
    description: 'Baixar vídeo do YouTube em MP4 com áudio: cole o link, escolha a qualidade (HD quando houver) e faça download grátis, sem app e sem cadastro.',
    keywords: 'baixar youtube mp4, youtube mp4, baixar video do youtube em mp4, download video youtube mp4, youtube video download mp4, salvar video youtube mp4, download youtube hd',
    h1: 'Baixar vídeo do YouTube em MP4',
    lead: 'Quer baixar vídeo do YouTube em MP4? Cole o link do vídeo público, escolha a resolução e faça o download com áudio no navegador. Grátis, sem cadastro e sem app.',
    steps: [
      'Copie o link do vídeo no app do YouTube ou na barra de endereços.',
      'Cole a URL no PegaLink; a busca começa automaticamente.',
      'Escolha “Melhor qualidade”, “Qualidade leve” ou uma resolução disponível.',
      'Clique para baixar o MP4 e salve no seu dispositivo.'
    ],
    tips: [
      'Links youtube.com, youtu.be, Shorts e vídeos de playlist funcionam, um por vez.',
      'Resoluções maiores, como 1080p e 4K, geram arquivos maiores.',
      'Vídeos privados, apagados ou com restrição de idade podem não ser acessíveis.'
    ],
    faq: [
      ['O MP4 vem com áudio?', 'Sim, quando a plataforma disponibiliza as faixas de vídeo e áudio.'],
      ['Posso baixar em 1080p ou 4K?', 'Se o vídeo original oferecer essas resoluções, elas aparecem na lista.'],
      ['Funciona com Shorts?', 'Sim. Um Short é tratado como um vídeo comum.'],
      ['Posso baixar uma playlist inteira?', 'Não. O PegaLink baixa um vídeo por vez.'],
      ['Por que apareceu aviso de bloqueio?', 'O YouTube pode limitar acessos de alguns IPs; tente novamente em instantes.'],
      ["Funciona no celular?", "Sim. Cole o link pelo navegador do celular e escolha a resolução MP4 desejada."]
    ]
  },
  {
    slug: 'shorts-mp3',
    title: 'Baixar Shorts em MP3 grátis pelo link | PegaLink',
    description: 'Baixar Shorts em MP3: cole o link do YouTube Shorts e extraia só o áudio grátis, sem app e sem cadastro.',
    keywords: 'shorts mp3, baixar audio de shorts, youtube shorts mp3, extrair mp3 do shorts, salvar som do shorts, download mp3 youtube shorts',
    h1: 'Baixar áudio de YouTube Shorts em MP3',
    lead: 'Quer baixar o áudio de um Short? Cole o link no PegaLink e escolha “Áudio MP3” para salvar só o som, grátis e sem app.',
    steps: [
      'Abra o Short no YouTube e toque em “Compartilhar”.',
      'Escolha “Copiar link” e cole a URL no PegaLink.',
      'Aguarde a busca automática mostrar os formatos.',
      'Selecione “Áudio MP3” e clique para baixar.'
    ],
    tips: [
      'A qualidade segue a faixa de áudio original do Short.',
      'Use apenas áudio que você tenha permissão para salvar.',
      'No celular, o MP3 costuma ir para a pasta de downloads.'
    ],
    faq: [
      ['Shorts têm áudio extraível?', 'Sim, quando o vídeo original possui faixa de áudio.'],
      ['Preciso converter depois?', 'Não. O arquivo já chega em MP3.'],
      ['É gratuito?', 'Sim, sem cadastro.'],
      ['Funciona no celular?', 'Sim, em Android e iPhone pelo navegador.'],
      ['Posso usar o áudio em outro vídeo?', 'Somente com autorização de quem detém os direitos.'],
      ["Funciona no Android e iPhone?", "Sim. O PegaLink funciona no navegador do celular, sem cadastro."]
    ]
  },
  {
    slug: 'converter-video-mp3',
    title: 'Converter vídeo para MP3 grátis pelo link | PegaLink',
    description: 'Converter vídeo para MP3 online: cole o link do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter) e baixe só o áudio grátis, sem cadastro e sem app.',
    keywords: 'converter video para mp3, video para mp3 online, extrair audio de video, converter youtube para mp3, converter tiktok para mp3, download mp3 de video',
    h1: 'Converter vídeo para MP3 online',
    lead: 'Quer converter vídeo para MP3? Cole o link no PegaLink, escolha “Áudio MP3” e baixe o áudio no celular ou PC, sem instalar programa.',
    steps: [
      'Copie o link do vídeo na plataforma de origem.',
      'Cole a URL no campo do PegaLink e aguarde a busca automática.',
      'Selecione a opção “Áudio MP3” na lista de formatos.',
      'Clique para baixar e salve o MP3 no celular ou computador.'
    ],
    tips: [
      'A conversão acontece no servidor; você não instala nenhum programa.',
      'A qualidade depende do áudio original do vídeo.',
      'Respeite direitos autorais: converta apenas conteúdo próprio ou autorizado.'
    ],
    faq: [
      ['O conversor é gratuito?', 'Sim. Sem cadastro e sem assinatura.'],
      ['Quais plataformas funcionam?', 'YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter), por links públicos.'],
      ['O MP3 sai em alta qualidade?', 'A ferramenta usa a melhor faixa de áudio disponibilizada no vídeo.'],
      ['Preciso instalar algo?', 'Não. Tudo acontece no navegador.'],
      ['Posso converter vários vídeos de uma vez?', 'Não. O PegaLink processa um link por vez.'],
      ["Posso converter no celular?", "Sim. Cole o link no navegador do celular e escolha Áudio MP3."]
    ]
  },
  {
    slug: 'mapa-do-site',
    title: 'Mapa do site PegaLink — todos os guias de download',
    description: 'Navegue por todos os guias do PegaLink: YouTube, TikTok, Instagram, MP4, MP3, Shorts, Reels e muito mais. Encontre rapidamente a página que você precisa.',
    keywords: 'mapa do site pegalink, todos os guias, navegar site, sitemap html, download de video guides',
    h1: 'Mapa do site PegaLink',
    lead: 'Aqui estão todos os guias e páginas do PegaLink em um só lugar. Escolha o assunto ou a plataforma desejada e comece a baixar seu vídeo em MP4 ou MP3.',
    steps: [
      'Escolha abaixo o guia da plataforma: YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter).',
      'Abra a página para ver o passo a passo específico e as perguntas frequentes.',
      'Volte ao início, cole o link do vídeo e escolha MP4 ou MP3.'
    ],
    tips: [
      'Prefira vídeos públicos, com link compartilhável.',
      'Todos os guias funcionam no celular e no computador, pelo navegador.',
      'O mapa em XML para mecanismos de busca está disponível em /sitemap.xml.'
    ],
    faq: [
      ['O que é o mapa do site?', 'É uma lista com links para todas as páginas do PegaLink, para facilitar a navegação de pessoas e buscadores.'],
      ['Onde está o sitemap XML?', 'Em https://pegalink.xyz/sitemap.xml, usado pelo Google e outros mecanismos de busca.'],
      ['Preciso criar conta para usar os guias?', 'Não. Todo o conteúdo é livre e o download não pede cadastro.'],
      ['Quais plataformas têm guia?', 'YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter), incluindo Shorts, Reels, stories, MP4 e MP3.'],
      ['Posso sugerir um novo guia?', 'Sim. Use os canais de contato do projeto para enviar sua sugestão.'],
      ['Quais guias para celular existem?', 'Há guias para YouTube no celular, Instagram no celular e TikTok no celular, além dos guias por formato (MP4/MP3).']
    ]
  },
  {
    slug: 'reddit',
    title: 'Download de vídeo do Reddit grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do Reddit pelo link: cole a URL do post público e salve em MP4 ou MP3 grátis, sem cadastro e sem app. Funciona no celular e no PC.',
    keywords: 'baixar video do reddit, download reddit video, reddit video downloader, salvar video do reddit, reddit mp4, reddit mp3, baixar video reddit pelo link',
    h1: 'Download de vídeo do Reddit pelo link',
    lead: 'Quer fazer download de vídeo do Reddit? Cole o link do post público no PegaLink e salve em MP4 ou MP3. Rápido, grátis e sem instalar app.',
    about: {
      heading: 'Como funciona o download de vídeos do Reddit',
      text: 'O PegaLink lê o link público do post do Reddit e mostra as opções disponíveis para baixar em MP4 ou MP3. Funciona no navegador, sem cadastro e sem aplicativo.',
      points: [
        'Aceita links do reddit.com, redd.it e posts públicos com vídeo.',
        'Quando disponível, permite salvar em MP4 (vídeo) ou MP3 (áudio).',
        'Se o Reddit bloquear temporariamente, tente novamente em instantes.'
      ]
    },
    steps: [
      'Abra o post do Reddit com vídeo e copie o link de compartilhamento.',
      'Cole a URL no campo do PegaLink.',
      'Clique em "Buscar vídeo" e aguarde as opções disponíveis.',
      'Escolha MP4 ou MP3 e clique para baixar.'
    ],
    tips: [
      'Funciona melhor com posts públicos que tenham vídeo.',
      'Se o post não tiver vídeo, o download não será possível.',
      'Links do reddit.com, redd.it e v.redd.it podem funcionar.',
      'Se o Reddit bloquear temporariamente, tente novamente em instantes.'
    ],
    faq: [
      ['Posso baixar vídeos do Reddit pelo link?', 'Sim. Cole o link de um post público com vídeo e escolha MP4 ou MP3.'],
      ['Funciona com links do redd.it?', 'Sim, quando o link aponta para um post/vídeo público.'],
      ['Dá para baixar só o áudio?', 'Sim, escolhendo a opção Áudio MP3 quando disponível.'],
      ['Por que não encontrou o vídeo?', 'O post pode ser privado, sem vídeo, removido ou bloqueado temporariamente.'],
      ['É gratuito?', 'Sim, sem cadastro e sem aplicativo.']
    ]
  },
  {
    slug: 'facebook',
    title: 'Download de vídeo do Facebook grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do Facebook pelo link: cole a URL pública e salve em MP4 ou MP3 grátis, sem cadastro e sem app. Funciona no celular e no PC.',
    keywords: 'download facebook video, baixar video do facebook, facebook download, baixar facebook, facebook video download, baixar vídeo do facebook, download video facebook, salvar video do facebook, baixar video facebook mp4, facebook downloader, facebook video downloader, baixar videos do facebook, download de video do facebook, baixar facebook gratis, baixar facebook online, baixar video facebook pelo link, salvar video facebook, facebook mp4, facebook mp3, baixar audio do facebook, download facebook mp3, baixar video do facebook no celular, baixar video do facebook no pc, facebook download video mp4, baixar video publico do facebook, baixar link do facebook, video downloader facebook, facebook download gratis, baixar facebook rapido, baixar facebook sem app, baixar facebook online gratis, download facebook mp4, como baixar video do facebook, site para baixar video do facebook, baixar video facebook agora, baixar facebook pelo link, salvar facebook, facebook video saver, baixar video do facebook hd, download facebook hd, baixar reels facebook, download reels facebook, facebook reels download, baixar stories facebook, download stories facebook, fb video download, baixar video fb, download fb video, fb downloader, baixar video do fb',
    h1: 'Download de vídeo do Facebook pelo link',
    lead: 'Quer fazer download de vídeo do Facebook? Cole o link do vídeo público no PegaLink e salve em MP4 ou MP3. Grátis, sem cadastro e sem app.',
    about: {
      heading: 'Como funciona o download de vídeos do Facebook',
      text: 'O PegaLink usa o link público do vídeo do Facebook para carregar as opções de download em MP4 ou MP3. Tudo acontece no navegador, sem instalar programa.',
      points: [
        'Funciona melhor com vídeos públicos do Facebook e links fb.watch.',
        'Permite escolher MP4 para vídeo ou MP3 para áudio quando disponível.',
        'Se o vídeo for privado ou exigir login, o download pode falhar.'
      ]
    },
    steps: [
      'Abra o vídeo do Facebook e copie o link (Compartilhar > Copiar link).',
      'Cole a URL no campo do PegaLink.',
      'Clique em "Buscar vídeo" e aguarde carregar as opções.',
      'Escolha MP4 ou MP3 e faça o download.'
    ],
    tips: [
      'Vídeos públicos funcionam melhor. Conteúdo privado/exigindo login pode falhar.',
      'Links do facebook.com e fb.watch são aceitos.',
      'Se a qualidade não aparecer, tente outra opção da lista.',
      'No celular, o arquivo vai para a pasta de downloads.'
    ],
    faq: [
      ['Posso baixar vídeo do Facebook pelo link?', 'Sim, para vídeos públicos. Cole o link e escolha o formato.'],
      ['Funciona com fb.watch?', 'Sim, links curtos fb.watch são aceitos.'],
      ['Dá para baixar em MP3?', 'Sim, quando o vídeo tiver áudio disponível.'],
      ['Por que falhou?', 'O vídeo pode ser privado, restrito, removido ou exigir login.'],
      ['Preciso instalar app?', 'Não. Funciona no navegador do celular ou PC.']
    ]
  },
  {
    slug: 'twitter',
    title: 'Download de vídeo do X (Twitter) grátis (MP4/MP3) | PegaLink',
    description: 'Download de vídeo do X (Twitter) pelo link: cole a URL do post público e salve em MP4 ou MP3 grátis, sem cadastro e sem app. Funciona no celular e no PC.',
    keywords: 'baixar video do twitter, baixar video do x, download twitter video, x video downloader, salvar video do twitter, twitter mp4, twitter mp3, baixar video x pelo link',
    h1: 'Download de vídeo do X (Twitter) pelo link',
    lead: 'Quer fazer download de vídeo do X (Twitter)? Cole o link do post público no PegaLink e salve em MP4 ou MP3. Grátis, sem cadastro e sem app.',
    about: {
      heading: 'Como funciona o download de vídeos do X (Twitter)',
      text: 'O PegaLink lê o link público do post no X/Twitter e oferece as opções de download em MP4 ou MP3. Não precisa de conta nem de aplicativo.',
      points: [
        'Aceita links x.com e twitter.com de posts públicos com vídeo.',
        'Você pode salvar em MP4 (vídeo) ou MP3 (áudio).',
        'Posts privados, removidos ou sem vídeo podem não funcionar.'
      ]
    },
    steps: [
      'Abra o post no X/Twitter e copie o link do post.',
      'Cole a URL no campo do PegaLink.',
      'Clique em "Buscar vídeo" para carregar os formatos.',
      'Escolha MP4 ou MP3 e salve no seu dispositivo.'
    ],
    tips: [
      'Use links de posts públicos que contenham vídeo.',
      'Links x.com e twitter.com são aceitos.',
      'Se o post tiver múltiplas mídias, o resultado depende do que a plataforma disponibiliza.',
      'Para áudio, escolha MP3 após a busca.'
    ],
    faq: [
      ['Posso baixar vídeo do X/Twitter?', 'Sim. Cole o link de um post público com vídeo.'],
      ['Funciona com links x.com e twitter.com?', 'Sim, ambos são aceitos.'],
      ['Dá para baixar em MP3?', 'Sim, quando houver áudio disponível.'],
      ['Por que não funcionou?', 'O post pode ser privado, removido, sem vídeo ou restrito.'],
      ['É gratuito?', 'Sim, sem cadastro e sem app.']
    ]
  },
  {
    slug: 'sobre',
    title: 'Sobre o PegaLink',
    description: 'PegaLink é uma ferramenta online e gratuita para baixar vídeos públicos de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter) pelo link em MP4 ou MP3, sem cadastro e sem aplicativo.',
    keywords: 'sobre pegalink, quem é pegalink, pegalink grátis, baixador de vídeo, downloader youtube tiktok instagram, projeto independente',
    h1: 'Sobre o PegaLink',
    lead: 'Ferramenta online e gratuita para salvar vídeos públicos pelo link, sem conta e sem instalar nada.',
    about: {
      heading: 'O que é',
      text: 'PegaLink é um projeto independente que reúne, num só lugar, o download de vídeos públicos de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter). Você cola o link, escolhe a qualidade disponível e baixa em MP4 (com som, na maior qualidade) ou em MP3.',
      points: [
        'Gratuito e sem cadastro.',
        'Não pede aplicativo nem extensão.',
        'Não é afiliado, patrocinado nem endossado por YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter).',
        'Mantido por anúncios; nenhum dado pessoal do proprietário é publicado.',
        'Projeto independente: não pertence a empresa de nenhuma das plataformas.',
        'Uso pensado para salvar e compartilhar conteúdo público com simplicidade.'
      ]
    },
    steps: [
      'Copie o link público do vídeo.',
      'Cole no PegaLink.',
      'Escolha a qualidade disponível (ou Áudio MP3).',
      'Salve o arquivo no seu dispositivo.'
    ],
    tips: [
      'Use vídeos públicos; privados, apagados, com restrição de idade ou que exigem login podem falhar.',
      'A qualidade oferecida depende do que cada plataforma entrega para aquele vídeo; nem sempre há 1080p.',
      'Respeite os direitos dos criadores e os termos das plataformas.'
    ],
    faq: [
      ['É gratuito?', 'Sim. Não pede cadastro; é mantido por anúncios.'],
      ['É oficial do YouTube/TikTok/Instagram?', 'Não. É um projeto independente, sem afiliação.'],
      ['Quem é o dono?', 'É um projeto PegaLink; não publicamos dados pessoais do proprietário.']
    ]
  },
  {
    slug: 'privacidade',
    title: 'Política de privacidade — PegaLink',
    description: 'PegaLink não exige conta, não mantém histórico nem guarda vídeos. Saiba o que é processado, o que é temporário, o papel da Cloudflare, do Render, das plataformas e da publicidade (Adsterra).',
    keywords: 'privacidade pegalink, política de privacidade, dados, cookies, anúncios adsterra, cloudflare render',
    h1: 'Política de privacidade',
    lead: 'Sem conta e sem histórico. O link é processado para gerar o arquivo; vídeos temporários são apagados.',
    steps: [
      'Você cola um link público.',
      'O servidor consulta a plataforma e processa só o necessário.',
      'O arquivo temporário é removido após o envio.',
      'Não guardamos histórico nem pedemos conta.'
    ],
    tips: [
      'Não pedimos nome, e-mail, senha nem pagamento para baixar.',
      'Não publicamos dados pessoais do proprietário.',
      'Não usamos analytics próprio; há medições das plataformas (GSC/Adsterra).'
    ],
    faq: [
      ['Guardo o que você baixa?', 'Não. Arquivos temporários são apagados; não há conta nem histórico.'],
      ['Coleta meus dados pessoais?', 'Não pedimos nome/e-mail/senha para baixar; links públicos são processados só para gerar o arquivo.'],
      ['Tem anúncios?', 'Sim, mantidos por anúncios; terceiros (ex.: Adsterra) podem ter políticas próprias.']
    ]
  },
  {
    slug: 'termos',
    title: 'Termos de uso — PegaLink',
    description: 'Termos de uso do PegaLink: vídeos públicos, sem garantia, sem afiliação com YouTube/TikTok/Instagram, respeito a direitos autorais e termos das plataformas, sem responsabilidade por uso indevido.',
    keywords: 'termos de uso pegalink, condições, responsabilidade, direitos autorais, uso permitido',
    h1: 'Termos de uso',
    lead: 'Use para vídeos públicos que você tem direito de salvar; sem garantia e sem afiliação.',
    steps: [
      'Use links públicos e respeite os direitos dos criadores.',
      'Respeite os termos de cada plataforma.',
      'Não baixe conteúdo protegido ou que exija login sem permissão.'
    ],
    tips: [
      'Serviço oferecido "no estado em que se encontra", sem garantia de disponibilidade, velocidade ou qualidade.',
      'A qualidade depende do que YouTube/TikTok/Instagram expõem.',
      'Não nos responsabilizamos por uso indevido nem por mudanças das plataformas.'
    ],
    faq: [
      ['Posso baixar qualquer vídeo?', 'Só vídeos públicos que você tenha direito de salvar; respeite direitos autorais e termos das plataformas.'],
      ['É afiliado às plataformas?', 'Não.'],
      ['Há garantia?', 'Não; sem garantia de disponibilidade, velocidade ou qualidade.']
    ]
  },
  {
    slug: 'youtube-celular',
    title: 'Baixar vídeo do YouTube no celular grátis (Android/iPhone) | PegaLink',
    description: 'Baixar vídeo do YouTube no celular: cole o link no navegador, escolha MP4 ou MP3 e salve grátis sem app no Android ou iPhone.',
    keywords: 'baixar youtube no celular, baixar video do youtube no celular, download youtube android, baixar youtube iphone, salvar video youtube no celular',
    h1: 'Baixar vídeo do YouTube no celular',
    lead: 'Quer baixar vídeo do YouTube no celular? Copie o link, cole no PegaLink e escolha MP4 ou MP3. Funciona no Android e no iPhone, sem instalar app.',
    about: {
      heading: 'Salvar vídeos do YouTube direto no navegador do celular',
      text: 'O PegaLink foi pensado para funcionar no celular sem aplicativo: o link do vídeo é lido pelo navegador e o download é entregue para o aparelho. Você escolhe entre MP4 com imagem e som ou MP3 com o áudio.',
      points: [
        'Funciona no Android com Chrome e no iPhone com Safari.',
        'Sem cadastro, sem aplicativo e sem assinatura.',
        'O MP4 sai na resolução disponível; o MP3 traz o áudio.'
      ]
    },
    steps: [
      'No YouTube, toque em “Compartilhar” e escolha “Copiar link”.',
      'Abra o PegaLink no navegador do celular e cole a URL.',
      'Clique em “Buscar vídeo” e aguarde as opções.',
      'Escolha MP4 para vídeo ou MP3 para áudio e salve o arquivo.'
    ],
    tips: [
      'No iPhone, o download costuma ficar no app Arquivos.',
      'No Android, o arquivo vai para a pasta de downloads.',
      'Conexão estável ajuda em arquivos maiores em HD.'
    ],
    faq: [
      ['Funciona no Android?', 'Sim. Qualquer navegador moderno com o link do YouTube basta.'],
      ['Funciona no iPhone?', 'Sim. O Safari abre o download e o arquivo fica disponível no app Arquivos.'],
      ['Dá para baixar só o áudio?', 'Sim, com a opção Áudio MP3.'],
      ['O MP4 sai com som?', 'Sim, quando o YouTube disponibiliza o áudio junto com o vídeo.'],
      ['Funciona com YouTube Shorts no celular?', 'Sim. Copie o link do Short, cole no PegaLink e escolha MP4 ou MP3.'],
      ['Onde o arquivo fica salvo?', 'No Android, geralmente na pasta Downloads. No iPhone/iPad, no app Arquivos (Downloads).'],
      ['Preciso de cadastro?', 'Não. O serviço é gratuito e sem cadastro.']
    ]
  },
  {
    slug: 'instagram-celular',
    title: 'Baixar Instagram no celular grátis (Android/iPhone) | PegaLink',
    description: 'Baixar Instagram no celular: salve Reels e vídeos pelo navegador em MP4 ou MP3 grátis, sem app, no Android ou iPhone.',
    keywords: 'baixar instagram no celular, baixar reels no celular, download instagram android, baixar instagram iphone, salvar reels do instagram no celular',
    h1: 'Baixar Instagram no celular (Reels e vídeos)',
    lead: 'Quer baixar Reels ou vídeos do Instagram no celular? Cole o link no PegaLink e salve em MP4 ou MP3 pelo navegador, sem instalar app.',
    about: {
      heading: 'Salvar conteúdo público do Instagram direto no navegador do celular',
      text: 'O PegaLink foi pensado para funcionar no celular sem aplicativo: o link público do post ou Reel é lido pelo navegador e o download é entregue para o aparelho. Você escolhe entre MP4 com imagem e som ou MP3 com o áudio.',
      points: [
        'Funciona no Android com Chrome e no iPhone com Safari.',
        'Sem cadastro, sem aplicativo e sem assinatura.',
        'MP4 para vídeo com som; MP3 para apenas o áudio.'
      ]
    },
    steps: [
      'No Instagram, toque nos três pontos do post ou Reel e escolha “Copiar link”.',
      'Abra o PegaLink no navegador do celular e cole a URL.',
      'Clique em “Buscar vídeo” e aguarde as opções.',
      'Escolha MP4 para vídeo ou MP3 para áudio e salve o arquivo.'
    ],
    tips: [
      'No iPhone, o download costuma ficar no app Arquivos.',
      'No Android, o arquivo vai para a pasta de downloads.',
      'Conteúdos privados ou com restrição de idade podem não ser acessíveis.'
    ],
    faq: [
      ['Preciso estar logado no Instagram?', 'Não. Para conteúdo público, o link basta.'],
      ['Posso baixar Reels no celular?', 'Sim. Copie o link do Reel e cole no PegaLink; escolha MP4 ou MP3.'],
      ['Dá para salvar só o áudio?', 'Sim, com a opção Áudio MP3.'],
      ['O MP4 sai com som?', 'Sim, quando o conteúdo público traz áudio junto com a imagem.'],
      ['Funciona com Stories e posts?', 'Stories públicos podem depender da disponibilidade do link; posts e Reels públicos costumam funcionar melhor.'],
      ['Onde o arquivo fica salvo?', 'No Android, geralmente na pasta Downloads. No iPhone/iPad, no app Arquivos (Downloads).'],
      ['Funciona no iPhone?', 'Sim. O Safari abre o download e o arquivo fica no app Arquivos.']
    ]
  },
];

// Preenche as seções exclusivas dos guias mais curtos sem repetir texto.
for (const page of pages) {
  if (!page.about && extraSections[page.slug]) page.about = extraSections[page.slug];
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Termos de busca observados nos sites de referência do nicho, reescritos com a
// marca própria. A meta keywords tem peso baixo no Google, mas ajuda a alinhar
// título, descrição, conteúdo e intenção de busca em cada página.
const COMMON_SEARCH_TAGS = [
  'baixar vídeo pelo link',
  'download de vídeo online',
  'salvar vídeo no celular',
  'baixar vídeo no computador',
  'sem cadastro',
  'sem aplicativo',
  'sem assinatura',
  'grátis',
  // Erros de digitação comuns e variações em inglês, mantidos de propósito
  // porque é assim que muita gente procura no Google.
  'dowload video',
  'donwload video',
  'downloat video',
  'downlod video',
  'video download',
  'baixar video gratis',
  'baixar video sem cadastro',
  'downloader de video rapido'
];

function keywordsFor(page) {
  const slug = page.slug;
  const extra = [];

  if (slug.includes('tiktok') || slug.includes('reels')) {
    extra.push(
      'tiktok video download',
      'baixar video tiktok sem marca d agua',
      'video tiktok sem marca',
      'baixar tiktok hd',
      'salvar video tiktok',
      'converter tiktok para mp4',
      'baixar slideshow tiktok',
      'download tiktok video gratis',
      'downloat tiktok video',
      'tiktok downoad',
      'tiktok video downlod',
      'download video tiktok',
      'baixar tiktok full hd',
      'tiktok sem marca dagua'
    );
  }
  if (slug.includes('youtube') || slug.includes('shorts')) {
    extra.push(
      'baixador de videos do youtube',
      'youtube video download',
      'baixar video do youtube',
      'youtube 1080p 2k 4k',
      'salvar video do youtube',
      'baixar youtube pelo celular',
      'youtube music',
      'link youtu.be',
      'youtube downoad',
      'youtube downlod',
      'downloat youtube video',
      'download youtube video',
      'baixar youtube full hd',
      'youtube 1080p download'
    );
  }
  if (slug.includes('instagram')) {
    extra.push(
      'baixar video do instagram',
      'instagram video download',
      'reels video download',
      'salvar reels do instagram',
      'baixar stories do instagram',
      'download instagram sem login',
      'download instagram video',
      'downloat instagram video',
      'instagram downoad',
      'instagram video downlod',
      'download video instagram',
      'baixar instagram full hd'
    );
  }
  if (slug.includes('mp3') || slug.includes('audio')) {
    extra.push('extrair audio de video', 'converter video para mp3', 'download mp3 gratis', 'salvar audio de video');
  }
  if (slug.includes('mp4') || slug.includes('hd')) {
    extra.push('video em mp4', 'baixar video hd', 'salvar video em mp4', 'video com audio');
  }

  return Array.from(
    new Set([
      ...page.keywords.split(',').map((tag) => tag.trim()),
      ...COMMON_SEARCH_TAGS,
      ...extra
    ].filter(Boolean))
  ).join(', ');
}

const platformPages = require('./seo-platforms');

function getPages() {
  const all = pages.concat(platformPages);
  const seen = new Set();
  return all.filter((page) => {
    if (!page || !page.slug || seen.has(page.slug)) return false;
    seen.add(page.slug);
    return true;
  });
}

function findPage(slug) {
  return getPages().find((page) => page.slug === slug);
}

function renderPage(page, base) {
  const url = `${base}/${page.slug}`;
  const keywords = escapeHtml(keywordsFor(page));
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);

  const steps = page.steps
    .map((step, index) => `<li><strong>${index + 1}.</strong> ${escapeHtml(step)}</li>`)
    .join('\n');
  const tips = page.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('\n');
  const aboutHtml = page.about
    ? `<section id="sobre">
        <h2>${escapeHtml(page.about.heading)}</h2>
        <p>${escapeHtml(page.about.text)}</p>
        <ul>${page.about.points.map((point) => `<li>${escapeHtml(point)}</li>`).join('\n')}</ul>
      </section>`
    : '';
  const faqHtml = page.faq
    .map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`)
    .join('\n');
  // Links internos contextuais: prioriza guias da mesma plataforma e do mesmo
  // formato. Isso ajuda o Google a entender o tema de cada página e distribui
  // autoridade para as páginas mais relacionadas.
  function platformOf(slug) {
    if (slug.includes('tiktok')) return 'tiktok';
    if (slug.includes('instagram') || slug.includes('reels') || slug.includes('stories')) return 'instagram';
    if (slug.includes('youtube') || slug.includes('shorts')) return 'youtube';
    if (slug === 'reddit') return 'reddit';
    if (slug === 'facebook') return 'facebook';
    if (slug === 'twitter') return 'twitter';
    return null;
  }

  const currentPlatform = platformOf(page.slug);
  const related = pages
    .map((item, index) => {
      let score = 0;
      if (item.slug === page.slug) score -= 100;
      if (currentPlatform && platformOf(item.slug) === currentPlatform) score += 10;
      if (page.slug.includes('mp3') && item.slug.includes('mp3')) score += 8;
      if (page.slug.includes('mp4') && item.slug.includes('mp4')) score += 6;
      if (page.slug.includes('celular') && item.slug.includes('celular')) score += 6;
      if (page.slug.includes('sem-marca-dagua') && item.slug.includes('sem-marca-dagua')) score += 6;
      if (page.slug.includes('hd') && item.slug.includes('hd')) score += 5;
      if (item.slug === 'mapa-do-site') score += 1;
      return { item, index, score };
    })
    .filter((entry) => entry.item.slug !== page.slug)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 8)
    .map((entry) => `<a href="/${entry.item.slug}">${escapeHtml(entry.item.h1)}</a>`)
    .join('\n');

  const links = pages
    .map((item) => `<a href="/${item.slug}">${escapeHtml(item.h1)}</a>`)
    .join('\n');

  const mapGroups = [
    { title: 'YouTube', match: (slug) => slug.includes('youtube') || slug.includes('shorts') },
    { title: 'TikTok', match: (slug) => slug.includes('tiktok') },
    { title: 'Instagram', match: (slug) => slug.includes('instagram') || slug.includes('reels') },
    { title: 'MP3 e MP4', match: (slug) => slug === 'mp3' || slug === 'mp4' || slug === 'converter-video-mp3' },
    { title: 'Outros guias e páginas', match: () => true }
  ];
  const used = new Set();
  const siteMapLinks = mapGroups.map((group) => {
    const items = pages.filter((item) => {
      if (used.has(item.slug)) return false;
      if (!group.match(item.slug)) return false;
      used.add(item.slug);
      return true;
    });
    if (!items.length) return '';
    const anchors = items.map((item) => `<a href="/${item.slug}">${escapeHtml(item.h1)}</a>`).join('\n');
    return `<div class="map-group"><h3 class="map-group-title">${escapeHtml(group.title)}</h3><div class="feature-grid">${anchors}</div></div>`;
  }).join('\n');

  const faqEntities = (page.faq || []).map(([question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer }
  }));
  const howToSteps = (page.steps || []).map((step, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: step.slice(0, 60),
    text: step
  }));
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: 'PegaLink',
        url: `${base}/`,
        logo: { '@type': 'ImageObject', url: `${base}/logo-512.png`, width: 512, height: 512 },
        image: `${base}/logo-512.png`,
        description: 'Ferramenta online para salvar vídeos públicos pelo link em MP4 e MP3.'
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        name: 'PegaLink',
        url: `${base}/`,
        image: `${base}/logo-512.png`,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${base}/#organization` }
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        keywords: keywordsFor(page),
        isPartOf: { '@id': `${base}/#website` },
        inLanguage: 'pt-BR',
        dateModified: SITE_LAST_MODIFIED,
        breadcrumb: { '@id': `${url}#breadcrumb` },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${base}/og-image.png`, width: 1200, height: 630 }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: page.h1 || page.title, item: url }
        ]
      },
      ...(howToSteps.length ? [{
        '@type': 'HowTo',
        '@id': `${url}#howto`,
        name: page.h1 || page.title,
        description: page.description,
        totalTime: 'PT1M',
        step: howToSteps
      }] : []),
      ...(faqEntities.length ? [{
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqEntities
      }] : [])
    ]
  };

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b1020">
  <meta name="application-name" content="PegaLink">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="keywords" content="${keywords}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1">
  <meta name="googlebot" content="index, follow, max-snippet:-1">
  <meta name="author" content="PegaLink">
  <meta name="creator" content="PegaLink">
  <meta name="publisher" content="PegaLink">
  <meta name="category" content="technology">
  <meta name="google" content="notranslate">
  <meta name="language" content="pt-BR">
  <meta http-equiv="content-language" content="pt-BR">
  <meta name="format-detection" content="telephone=no">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="color-scheme" content="dark light">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="pt-BR" href="${url}">
  <link rel="alternate" hreflang="x-default" href="${url}">
  <link rel="sitemap" type="application/xml" title="Mapa do site PegaLink" href="/sitemap.xml">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="preconnect" href="https://bellnewyork.org" crossorigin>
  <link rel="dns-prefetch" href="//bellnewyork.org">
  <meta property="og:type" content="article">
  <meta property="article:modified_time" content="${SITE_LAST_MODIFIED}">
  <meta property="og:site_name" content="PegaLink">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${base}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="PegaLink — download de vídeos pelo link em MP4 e MP3">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${url}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${base}/og-image.png">
  <meta name="twitter:image:alt" content="PegaLink — download de vídeos pelo link em MP4 e MP3">
  <link rel="preload" href="/styles.css?v=20261227a" as="style">
  <link rel="stylesheet" href="/styles.css?v=20261227a">
  <script type="application/ld+json">${JSON.stringify(structuredData)}</script>
</head>
<body>
  <div class="aurora" aria-hidden="true"></div>
  <header class="site-header">
    <a class="brand" href="/" aria-label="PegaLink, atualizar página" onclick="event.preventDefault(); location.reload(); return false;">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5L8 5.5z"/></svg></span>
      <span class="brand-name">Pega<span>Link</span></span>
    </a>
    <nav class="header-nav" aria-label="Navegação principal">
      <a href="/">Início</a>
      <a href="/youtube">YouTube</a>
      <a href="/tiktok">TikTok</a>
      <a href="/instagram">Instagram</a>
      <a href="/reddit">Reddit</a>
      <a href="/facebook">Facebook</a>
      <a href="/twitter">X (Twitter)</a>
      <a href="/mapa-do-site">Mapa do site</a>
    </nav>
  </header>

  <noscript><div style="padding:12px;margin:12px;border:1px solid #f59e0b;border-radius:10px;background:#2a1f05;color:#fff">O PegaLink precisa de JavaScript ativado para buscar e baixar vídeos.</div></noscript>
  <main id="topo">
    <div class="ad-slot ad-leaderboard" data-ad-slot="leaderboard" hidden></div>
    <article class="section seo-page">
      <nav class="breadcrumb" aria-label="Trilha de navegação"><a href="/">Início</a> › <span>${escapeHtml(page.h1)}</span></nav>
      <div class="section-head">
        <span class="section-kicker">Guia PegaLink</span>
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="lead">${escapeHtml(page.lead)}</p>
        <p class="hero-actions-row"><a class="primary-btn" href="/#topo">Baixar um vídeo agora</a> <button type="button" id="share-page-btn" class="share-btn share-btn-small" aria-label="Compartilhar esta página">Compartilhar</button> <span id="share-page-feedback" class="share-feedback" aria-live="polite"></span></p>
      </div>

      ${aboutHtml}

      <section>
        <h2>Passo a passo</h2>
        <ol class="steps-ol">${steps}</ol>
      </section>

      <section>
        <h2>Dicas importantes</h2>
        <ul>${tips}</ul>
      </section>

      <section id="faq">
        <h2>Perguntas frequentes</h2>
        <div class="faq-list">${faqHtml}</div>
      </section>

      <section>
        <h2>${page.slug === 'mapa-do-site' ? 'Todas as páginas do PegaLink' : 'Explore outros guias'}</h2>
        ${page.slug === 'mapa-do-site' ? siteMapLinks : `<div class="feature-grid">${related}</div>`}
        ${page.slug === 'mapa-do-site' ? '' : '<p class="section-note">Ver também: <a href="/mapa-do-site">mapa do site</a> com todos os guias do PegaLink.</p>'}
      </section>
    </article>

    <div class="ad-slot ad-sidebar ad-sidebar-left" data-ad-slot="sidebar" hidden></div>
    <div class="ad-slot ad-sidebar ad-sidebar-right" data-ad-slot="sidebarRight" hidden></div>
    <div class="ad-slot ad-footer" data-ad-slot="footer" hidden></div>

      <section id="tags" class="section section-alt">
        <div class="section-head">
          <span class="section-kicker">Buscas populares</span>
          <h2>Tags relacionadas</h2>
        </div>
        <p class="section-note" style="line-height:1.9">${(function(){ 
          const slug = page.slug || '';
          let p = 'youtube';
          if (slug.includes('tiktok')) p='tiktok';
          else if (slug.includes('instagram') || slug.includes('reels') || slug==='instagram-celular' || slug==='instagram-video' || slug==='instagram-stories') p='instagram';
          else if (slug==='facebook') p='facebook';
          else if (slug==='reddit') p='reddit';
          else if (slug==='twitter') p='twitter';
          else if (slug.includes('youtube') || slug.includes('shorts') || slug==='mp3' || slug==='mp4' || slug==='converter-video-mp3' || slug==='como-baixar-video' || slug==='video-gratis' || slug==='mapa-do-site' || slug==='sobre' || slug==='privacidade' || slug==='termos') p='youtube';
          const map = {"youtube":["download youtube video","baixar video do youtube","youtube downloader","youtube mp3","youtube mp4","youtube to mp3","youtube to mp4","baixar youtube gratis","baixar video youtube pelo link","download youtube mp3","download youtube mp4","salvar video do youtube","baixar shorts youtube","youtube video download","baixar youtube online","youtube download gratis","baixar audio do youtube","baixar video do youtube no celular","baixar youtube hd","youtube download pelo link","como baixar video do youtube","site para baixar video do youtube","baixar video do youtube gratis","youtube video downloader","baixar musica do youtube"],"tiktok":["download tiktok video","baixar video do tiktok","tiktok downloader","tiktok mp3","tiktok mp4","baixar tiktok sem marca dagua","download tiktok mp4","download tiktok mp3","salvar video do tiktok","tiktok video download","baixar tiktok gratis","baixar video tiktok pelo link","baixar tiktok online","tiktok download gratis","baixar tiktok hd","baixar audio do tiktok","baixar video do tiktok no celular","baixar tiktok sem app","baixar tiktok pelo link","tiktok video downloader","como baixar video do tiktok","site para baixar video do tiktok","tiktok sem marca d agua download","baixar musica do tiktok","download tiktok hd"],"instagram":["download instagram video","baixar video do instagram","instagram downloader","instagram video download","download reels instagram","baixar reels instagram","instagram mp4","instagram mp3","salvar video do instagram","baixar instagram gratis","baixar video instagram pelo link","instagram reels download","baixar stories instagram","download story instagram","baixar video do instagram no celular","instagram download gratis","baixar audio do instagram","instagram video downloader","download instagram reels","salvar reels instagram","como baixar video do instagram","site para baixar video do instagram","baixar video do instagram gratis","download instagram mp4","baixar reels do instagram"],"facebook":["download facebook video","baixar video do facebook","facebook downloader","facebook video download","facebook mp4","facebook mp3","salvar video do facebook","baixar facebook gratis","baixar video facebook pelo link","download facebook mp4","download facebook mp3","baixar video do facebook no celular","facebook download gratis","facebook video downloader","baixar reels facebook","download reels facebook","fb video download","fb downloader","baixar video facebook online","facebook download pelo link","como baixar video do facebook","site para baixar video do facebook","baixar video do facebook gratis","download facebook hd","baixar video do fb"],"reddit":["download reddit video","baixar video do reddit","reddit downloader","reddit video download","reddit mp4","reddit mp3","salvar video do reddit","baixar reddit gratis","baixar video reddit pelo link","download reddit mp4","download reddit mp3","reddit video downloader","baixar video do reddit no celular","reddit download gratis","baixar video do reddit online","reddit download pelo link","baixar gif do reddit","download video reddit com audio","reddit save video","baixar video reddit hd","como baixar video do reddit","site para baixar video do reddit","baixar video do reddit gratis","reddit download video","baixar videos do reddit"],"twitter":["download twitter video","baixar video do twitter","twitter downloader","twitter video download","download x video","baixar video do x","x video downloader","twitter mp4","twitter mp3","salvar video do twitter","baixar twitter gratis","baixar video twitter pelo link","download twitter mp4","download twitter mp3","twitter video downloader","baixar video do twitter no celular","x downloader","baixar video do x online","twitter download gratis","x video download","como baixar video do twitter","site para baixar video do twitter","baixar video do twitter gratis","download x twitter video","x video saver"]};
          const common = ["download de video","baixar video pelo link","baixar video gratis","baixar video online","baixar mp4","baixar mp3","video downloader","salvar video","download de videos","baixar video no celular"];
          const list = [...(map[p]||map.youtube), ...common];
          const seen = new Set(); const out=[]; for(const t of list){ const k=t.toLowerCase(); if(seen.has(k)) continue; seen.add(k); out.push(t); }
          return out.join(', ');
        })()}</p>
      </section>
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <span class="footer-brand">Pega<span>Link</span></span>
      <nav class="footer-links" aria-label="Links de SEO">${links}</nav>
      <p>Use apenas para conteúdo próprio ou autorizado. Respeite direitos autorais e os termos das plataformas.</p>
      <span class="footer-note">Projeto independente · Não afiliado a YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter).</span>
    </div>
  </footer>

  <script src="/ads-config.js?v=20261208a" defer></script>
  <script src="/ads.js?v=20261208a" defer></script>
  <script>
  (() => {
    const btn = document.getElementById('share-page-btn');
    const fb = document.getElementById('share-page-feedback');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const url = window.location.href;
      const title = document.title;
      try {
        if (navigator.share) { await navigator.share({ title, url }); if (fb) { fb.textContent = 'Compartilhado!'; setTimeout(()=>fb.textContent='',2000);} return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); if (fb) { fb.textContent = 'Link copiado!'; setTimeout(()=>fb.textContent='',2000);} }
      catch (_) { if (fb) fb.textContent = url; }
    });
  })();
  </script>
</body>
</html>`;
}

module.exports = { getPages, findPage, renderPage, escapeHtml, SITE_LAST_MODIFIED };
