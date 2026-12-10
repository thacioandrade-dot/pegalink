'use strict';

// Verificação rápida das opções oferecidas para cada plataforma, sem rede.
// Executar com: node scripts/verify-quality.js

const assert = require('node:assert/strict');
const { buildFormatOptions, resolveOption } = require('../lib/formats');

const youtubeHorizontal = {
  id: 'yt-h',
  title: 'Teste horizontal',
  formats: [
    { format_id: '18', vcodec: 'avc1', acodec: 'aac', width: 640, height: 360 },
    { format_id: '135', vcodec: 'avc1', acodec: 'none', width: 854, height: 480 },
    { format_id: '136', vcodec: 'avc1', acodec: 'none', width: 1280, height: 720 },
    { format_id: '137', vcodec: 'avc1', acodec: 'none', width: 1920, height: 1080 }
  ]
};

const youtubeShort = {
  id: 'yt-v',
  title: 'Teste vertical',
  formats: [
    { format_id: '18', vcodec: 'avc1', acodec: 'aac', width: 360, height: 640 },
    { format_id: '135', vcodec: 'avc1', acodec: 'none', width: 480, height: 854 },
    { format_id: '136', vcodec: 'avc1', acodec: 'none', width: 720, height: 1278 }
  ]
};

const tiktok = {
  id: 'tt-1',
  title: 'Teste TikTok',
  formats: [
    { format_id: 'play', vcodec: 'h264', acodec: 'aac', width: 1080, height: 1920, tbr: 2500, url: 'https://cdn/play', format_note: 'Direct video' },
    { format_id: 'download', vcodec: 'h264', acodec: 'aac', width: 1080, height: 1920, tbr: 3000, url: 'https://cdn/wm', format_note: 'watermarked' },
    { format_id: 'h264_720p_1', vcodec: 'h264', acodec: 'aac', width: 720, height: 1280, tbr: 900, url: 'https://cdn/720', format_note: 'Playback video' },
    { format_id: 'h264_480p_1', vcodec: 'h264', acodec: 'aac', width: 480, height: 854, tbr: 600, url: 'https://cdn/480', format_note: 'Playback video' },
    { format_id: 'h264_360p_1', vcodec: 'h264', acodec: 'aac', width: 360, height: 640, tbr: 350, url: 'https://cdn/360', format_note: 'Playback video' }
  ]
};

const tiktokSingle = {
  id: 'tt-2',
  title: 'Teste TikTok com um só arquivo',
  formats: [
    { format_id: 'play', vcodec: 'h264', acodec: 'aac', width: 1080, height: 1920, tbr: 2500, url: 'https://cdn/play' }
  ]
};

// O yt-dlp cria IDs terminados em -0, -1 para os espelhos de um mesmo formato.
const tiktokMirrors = {
  id: 'tt-3',
  title: 'Teste TikTok com espelhos do mesmo arquivo',
  formats: [
    { format_id: 'bytevc1_1080p_808907-0', vcodec: 'h265', acodec: 'aac', width: 1080, height: 1920, tbr: 2500, url: 'https://cdn/a' },
    { format_id: 'bytevc1_1080p_808907-1', vcodec: 'h265', acodec: 'aac', width: 1080, height: 1920, tbr: 2500, url: 'https://cdn/b' },
    { format_id: 'h264_720p_504085-0', vcodec: 'h264', acodec: 'aac', width: 720, height: 1280, tbr: 900, url: 'https://cdn/c' }
  ]
};

const instagram = {
  id: 'ig-1',
  title: 'Teste Instagram',
  formats: [
    { format_id: 'video_360p', vcodec: 'h264', width: 360, height: 640 },
    { format_id: 'video_480p', vcodec: 'h264', width: 480, height: 854 },
    { format_id: 'video_720p', vcodec: 'h264', width: 720, height: 1280 },
    { format_id: 'video_1080p', vcodec: 'h264', width: 1080, height: 1920 }
  ]
};

// 720p com bitrate maior que o 1080p: o botão principal deve escolher pelo
// tamanho real do arquivo, e o botão 720p deve ficar abaixo dele.
const youtubeBitrateTrap = {
  id: 'yt-size',
  title: 'Teste bitrate',
  duration: 100,
  formats: [
    { format_id: '137', vcodec: 'avc1', acodec: 'none', width: 1920, height: 1080, tbr: 1000 },
    { format_id: '136', vcodec: 'avc1', acodec: 'none', width: 1280, height: 720, tbr: 5000 },
    { format_id: '136-1', vcodec: 'avc1', acodec: 'none', width: 1280, height: 720, tbr: 3000 },
    { format_id: '135', vcodec: 'avc1', acodec: 'none', width: 854, height: 480, tbr: 500 }
  ]
};

function labels(options) {
  return options.map((option) => option.label);
}

function checkPlatform(name, info, expected, expectMp3 = true) {
  const options = buildFormatOptions(info, name);
  const actual = labels(options);
  for (const label of expected) {
    assert.ok(actual.includes(label), `${name}: falta "${label}" (${actual.join(', ')})`);
  }
  if (expectMp3) {
    assert.ok(actual.includes('Áudio MP3'), `${name}: falta MP3`);
  }
  assert.equal(new Set(options.map((option) => option.id)).size, options.length, `${name}: IDs repetidos`);
  console.log(`${name}: ${actual.join(' | ')}`);
  return options;
}

const yt = checkPlatform('youtube', youtubeHorizontal, [
  'Melhor qualidade',
  'HD 720p',
  'SD 480p',
  'Áudio MP3'
]);
assert.deepEqual(labels(yt), ['Melhor qualidade', 'HD 720p', 'SD 480p', 'Áudio MP3'], 'YouTube deve ter exatamente 4 botões');
assert.equal(yt[0].id, 'top-137', 'Melhor qualidade deve apontar para o maior formato real');
assert.equal(yt[0].selector, '137+bestaudio', 'Melhor qualidade deve baixar o formato exato com áudio');
assert.ok(yt[0].fallbacks.some((item) => item.includes('[height<=1080]')), 'Melhor qualidade mantém fallback no teto');
assert.ok(!yt[0].fallbacks.includes('best'), 'Melhor qualidade não pode cair para progressivo menor');
assert.ok(yt[0].detail.includes('superior'), 'Melhor qualidade deve ser descrita como superior');
assert.equal(yt[1].id, 'vid-136', '720p deve apontar para o ID exato do formato');
assert.equal(yt[1].selector, '136+bestaudio', '720p deve juntar o formato exato com o áudio');
assert.equal(yt[2].id, 'vid-135', '480p deve apontar para o ID exato do formato');
assert.equal(yt[2].selector, '135+bestaudio', '480p deve juntar o formato exato com o áudio');
assert.ok(yt[2].fallbacks.some((item) => item.includes('[height<=480]')), '480p mantém fallback horizontal');
assert.ok(yt[2].fallbacks.some((item) => item.includes('[width<=480]')), '480p mantém fallback vertical');

const short = checkPlatform('youtube', youtubeShort, [
  'Melhor qualidade',
  'HD 720p',
  'SD 480p',
  'Áudio MP3'
]);
assert.deepEqual(labels(short), ['Melhor qualidade', 'HD 720p', 'SD 480p', 'Áudio MP3'], 'Short mantém as mesmas opções');
assert.equal(short[0].selector, '136+bestaudio', 'Short usa o maior formato vertical real, não um genérico menor');
assert.equal(short[1].selector, '136+bestaudio', 'Short 720p usa o formato vertical exato');
assert.equal(short[2].selector, '135+bestaudio', 'Short 480p usa o formato vertical exato, não 240p');

const tt = checkPlatform('tiktok', tiktok, ['Full HD 1080p', 'HD 720p', 'Áudio MP3']);
assert.deepEqual(labels(tt), ['Full HD 1080p', 'HD 720p', 'Áudio MP3'], 'TikTok deve ter exatamente Full HD + HD comprimido + MP3');
const ttBest = tt[0];
assert.equal(ttBest.id, 'orig-play', 'O botão Full HD deve apontar para o ID exato do melhor arquivo');
assert.equal(ttBest.selector, 'play', 'O botão Full HD não pode usar seletor genérico');
assert.ok(!ttBest.fallbacks.some((item) => item === 'best'), 'O botão Full HD não pode cair para best');
assert.equal(ttBest.detail.includes('sem recompressão'), true, 'O detalhe deve dizer que o arquivo é original e sem recompressão');
assert.equal(tt[1].id, 'fmt-h264_720p_1', 'HD 720p deve usar o arquivo comprimido real');
assert.equal(tt[1].detail.includes('comprimida'), true, 'HD deve ser descrito como alta qualidade comprimida');
assert.equal(tt[2].id, 'audio', 'MP3 deve estar sempre presente');
assert.equal(tt[0].notice, null, 'TikTok com progresso H.264 não deve levar aviso de codec');

const ttSingle = checkPlatform('tiktok', tiktokSingle, ['Full HD 1080p', 'Áudio MP3']);
assert.deepEqual(labels(ttSingle), ['Full HD 1080p', 'Áudio MP3'], 'sem HD comprimido real, não anunciar HD 720p');

const ttMirrors = buildFormatOptions(tiktokMirrors, 'tiktok');
assert.deepEqual(labels(ttMirrors), ['Full HD 1080p', 'HD 720p', 'Áudio MP3']);
assert.equal(ttMirrors[0].id, 'orig-bytevc1_1080p_808907-0');
assert.equal(ttMirrors[0].selector, 'bytevc1_1080p_808907-0');
assert.deepEqual(ttMirrors[0].fallbacks, ['bytevc1_1080p_808907-1', 'bytevc1_1080p_808907-2'], 'espelhos só como fallback da mesma qualidade');
assert.equal(ttMirrors[1].id, 'fmt-h264_720p_504085-0');
assert.equal(ttMirrors[0].notice, null, 'TikTok Full HD em H.265 deve sair compatível sem depender de VLC');
assert.equal(ttMirrors[0].transcodeH264, true, 'TikTok Full HD em H.265 deve ser convertido para H.264 compatível');
assert.ok(ttMirrors[0].detail.includes('compatível'), 'Detalhe deve indicar compatibilidade');
assert.equal(ttMirrors[1].notice, null, 'TikTok HD 720p em H.264 não deve levar aviso');
assert.equal(ttMirrors[1].transcodeH264 || false, false, 'TikTok HD 720p em H.264 não precisa transcodificar');

const ig = checkPlatform('instagram', instagram, ['Melhor qualidade', 'HD 720p', 'SD 480p', 'Áudio MP3']);
assert.deepEqual(labels(ig), ['Melhor qualidade', 'HD 720p', 'SD 480p', 'Áudio MP3'], 'Instagram deve ter exatamente 4 botões');
assert.equal(ig[0].selector, 'video_1080p+bestaudio');
assert.equal(ig[1].selector, 'video_720p+bestaudio');
assert.equal(ig[2].selector, 'video_480p+bestaudio');

// Quando o Instagram não expõe 720p nem 480p, ainda deve existir um botão
// alternativo com a maior resolução real abaixo da Melhor qualidade.
const instagramSem720 = {
  id: 'ig-2',
  title: 'Teste Instagram sem 720p',
  formats: [
    { format_id: 'video_360p', vcodec: 'h264', width: 360, height: 640 },
    { format_id: 'video_540p', vcodec: 'h264', width: 540, height: 960 },
    { format_id: 'video_1080p', vcodec: 'h264', width: 1080, height: 1920 }
  ]
};
const igAlt = checkPlatform('instagram-sem-720', instagramSem720, ['Melhor qualidade', 'SD 540p', 'Áudio MP3']);
assert.deepEqual(labels(igAlt), ['Melhor qualidade', 'SD 540p', 'Áudio MP3'], 'sem 720p/480p, o alternativo usa a próxima resolução real');
assert.equal(igAlt[1].selector, 'video_540p+bestaudio');
assert.ok(igAlt[1].detail.includes('Alternativa menor'));

const instagramSo360 = {
  id: 'ig-3',
  title: 'Teste Instagram 1080p e 360p',
  formats: [
    { format_id: 'video_360p', vcodec: 'h264', width: 360, height: 640 },
    { format_id: 'video_1080p', vcodec: 'h264', width: 1080, height: 1920 }
  ]
};
const ig360 = buildFormatOptions(instagramSo360, 'instagram');
assert.deepEqual(labels(ig360), ['Melhor qualidade', 'SD 360p', 'Áudio MP3']);
assert.equal(ig360[1].selector, 'video_360p+bestaudio');

const trap = checkPlatform('youtube-bitrate', youtubeBitrateTrap, [
  'Melhor qualidade',
  'HD 720p',
  'SD 480p',
  'Áudio MP3'
]);
assert.equal(trap[0].id, 'top-136', 'botão principal escolhe o maior arquivo, não a maior resolução comprimida');
assert.equal(trap[0].selector, '136+bestaudio');
assert.equal(trap[1].selector, '136-1+bestaudio', 'HD 720p fica abaixo do principal quando há dois 720p');
assert.equal(trap[2].selector, '135+bestaudio');

for (const id of ['best', 'fast', '1080p', '720p', '480p', '360p', 'light', 'audio', 'fmt-h264_720p_1', 'orig-bytevc1_1080p_808907-0', 'fullhd-bytevc1_1080p_808907-0', 'vid-135', 'vida-135', 'top-137', 'topa-137']) {
  assert.ok(resolveOption(id), `resolveOption(${id}) retornou nulo`);
}
assert.ok(resolveOption('1080p').selector.includes('[height<=1080]'));
assert.ok(resolveOption('1080p').selector.includes('[width<=1080]'));
assert.ok(
  !resolveOption('720p').fallbacks.includes('best'),
  'ID antigo 720p não pode cair para best e ultrapassar o botão principal'
);
assert.equal(resolveOption('fmt-h264_720p_1').selector, 'h264_720p_1');
assert.deepEqual(resolveOption('fmt-h264_720p_1').fallbacks, [], 'formato exato não deve cair para best');
assert.equal(resolveOption('orig-bytevc1_1080p_808907-0').selector, 'bytevc1_1080p_808907-0');
assert.equal(resolveOption('fullhd-bytevc1_1080p_808907-0').selector, 'bytevc1_1080p_808907-0');
assert.equal(resolveOption('vid-135').selector, '135+bestaudio');
assert.equal(resolveOption('vida-135').selector, '135');
assert.ok(
  resolveOption('vid-136').fallbacks.some((item) => item.includes('[height<=720]')),
  'fallback do botão 720p não pode subir para 1080p'
);
assert.ok(
  !resolveOption('vid-136').fallbacks.some((item) => item === 'best' || item === 'bestaudio/best'),
  'fallback do botão 720p não pode ser genérico'
);
assert.ok(
  resolveOption('vid-135').fallbacks.some((item) => item.includes('[width<=480]')),
  'fallback do botão 480p respeita retrato'
);
assert.equal(resolveOption('top-137').selector, '137+bestaudio');
assert.equal(resolveOption('topa-137').selector, '137');
assert.ok(resolveOption('fast').selector.includes('bestvideo') && resolveOption('fast').selector.includes('bestaudio'), 'ID antigo fast não pode baixar versão pequena');
assert.ok(resolveOption('best', 'tiktok').selector.includes('watermark'), 'resolveOption deve respeitar a plataforma');
assert.deepEqual(resolveOption('best', 'tiktok').fallbacks, [], 'TikTok best não pode degradar para best genérico');
assert.equal(resolveOption('best').fallbacks.includes('best'), false, 'YouTube/Instagram best não pode cair para best progressivo');
assert.equal(resolveOption('resize-1080'), null, 'opções de recompressão não devem ser aceitas');

// Formatos que precisam juntar vídeo + áudio separados NÃO podem usar o
// streaming em stdout: o yt-dlp troca para MPEG-TS e descarta o áudio.
assert.equal(yt[0].streamable, false, 'Melhor qualidade com áudio separado deve ser mesclada em disco');
assert.equal(yt[1].streamable, false, '720p com áudio separado deve ser mesclado em disco');
assert.equal(yt[2].streamable, false, '480p com áudio separado deve ser mesclado em disco');
assert.equal(yt[3].streamable, true, 'MP3 pode continuar em streaming');
assert.equal(short[0].streamable, false, 'Short também precisa mesclar o áudio');
assert.equal(ig[0].streamable, false, 'Instagram DASH precisa mesclar o áudio');
assert.equal(ig[1].streamable, false, 'Instagram 720p DASH precisa mesclar o áudio');
assert.equal(ig[3].streamable, true, 'MP3 do Instagram pode continuar em streaming');
assert.equal(tt[0].streamable, true, 'TikTok progressivo pode continuar em streaming');
assert.equal(tt[1].streamable, true, 'TikTok 720p progressivo pode continuar em streaming');
assert.equal(resolveOption('vid-135').streamable, false, 'ID vid- precisa mesclar antes de enviar');
assert.equal(resolveOption('vida-135').streamable, true, 'ID vida- é progressivo e pode transmitir');
assert.equal(resolveOption('top-137').streamable, false, 'ID top- precisa mesclar antes de enviar');
assert.equal(resolveOption('topa-137').streamable, true, 'ID topa- é progressivo e pode transmitir');
assert.equal(resolveOption('best').streamable, false, 'best genérico não pode ir pelo streaming');
assert.equal(resolveOption('fast').streamable, false, 'fast antigo não pode ir pelo streaming');
assert.equal(resolveOption('audio').streamable, true, 'MP3 fixo pode continuar em streaming');

// TikTok sem 1080p nem 720p real: o botão principal precisa continuar
// existindo, com o nome "Melhor qualidade" em vez de parecer que só há SD.
const tiktokLow = {
  id: 'tt-low',
  title: 'Teste TikTok 576p',
  duration: 206,
  formats: [
    { format_id: 'h264_540p_414333-0', vcodec: 'h264', acodec: 'aac', width: 576, height: 1024, tbr: 414, filesize: 10672564, url: 'https://cdn/a' },
    { format_id: 'audio', vcodec: 'none', acodec: 'mp3', url: 'https://cdn/c' }
  ]
};
const ttLow = buildFormatOptions(tiktokLow, 'tiktok');
assert.deepEqual(labels(ttLow), ['Melhor qualidade', 'Áudio MP3'], 'TikTok sem 720p/1080p mantém Melhor qualidade + MP3');
assert.equal(ttLow[0].selector, 'h264_540p_414333-0', 'TikTok usa o melhor arquivo progressivo (com áudio)');
assert.equal(ttLow[0].streamable, true, 'progressivo pode transmitir direto');
assert.equal(ttLow[0].mergeAudioAac, false, 'progressivo não precisa unir áudio');
assert.equal(ttLow[0].size, 10672564, 'tamanho estimado do botão principal');
assert.ok(ttLow[0].detail.includes('576×1024'), 'detalhe mostra a resolução real');

// TikTok "versão full": 1080p/720p só em H.265 sem som + faixa de áudio
// separada. O site deve UNIR vídeo + áudio e entregar a qualidade máxima.
const tiktokFull = {
  id: 'tt-full',
  title: 'Teste TikTok 1080p sem som + áudio',
  duration: 206,
  formats: [
    { format_id: 'h264_540p_414333-0', vcodec: 'h264', acodec: 'aac', width: 576, height: 1024, tbr: 414, filesize: 10672564, url: 'https://cdn/a' },
    { format_id: 'bytevc1_720p_832585-0', vcodec: 'h265', acodec: 'none', width: 720, height: 1280, tbr: 832, filesize: 14821987, url: 'https://cdn/b' },
    { format_id: 'bytevc1_1080p_1877629-0', vcodec: 'h265', acodec: 'none', width: 1080, height: 1920, tbr: 1877, filesize: 26972107, url: 'https://cdn/c' },
    { format_id: 'bytevc1_1080p_1877629-1', vcodec: 'h265', acodec: 'none', width: 1080, height: 1920, tbr: 1877, filesize: 26972107, url: 'https://cdn/d' },
    { format_id: 'audio', vcodec: 'none', acodec: 'mp3', url: 'https://cdn/e' }
  ]
};
const ttFull = buildFormatOptions(tiktokFull, 'tiktok');
assert.deepEqual(labels(ttFull), ['Full HD 1080p', 'HD 720p', 'Áudio MP3'], 'TikTok full mantém Full HD + HD + MP3');
assert.equal(ttFull[0].label, 'Full HD 1080p');
assert.equal(ttFull[0].selector, 'bytevc1_1080p_1877629-0+bestaudio', '1080p sem som pede o áudio separado');
assert.equal(ttFull[0].streamable, false, 'vídeo + áudio separado é mesclado em disco');
assert.equal(ttFull[0].mergeAudioAac, true, 'áudio é convertido para AAC ao unir');
assert.ok(ttFull[0].detail.includes('vídeo + áudio unidos'), 'detalhe informa que vídeo + áudio são unidos');
assert.ok(ttFull[0].fallbacks.includes('bytevc1_1080p_1877629-1+bestaudio'), 'espelho pedido de novo com áudio');
assert.ok(ttFull[0].fallbacks.includes('h264_540p_414333-0'), 'cai para progressivo se juntar o áudio falhar');
assert.equal(ttFull[0].notice, null, 'TikTok Full HD em H.265 não deve depender de VLC');
assert.equal(ttFull[0].transcodeH264, true, 'TikTok Full HD em H.265 deve ser convertido para H.264');
assert.equal(ttFull[1].notice, null, 'TikTok HD 720p em H.265 também não deve depender de VLC');
assert.equal(ttFull[1].transcodeH264, true, 'TikTok HD 720p em H.265 deve ser convertido para H.264');
assert.equal(ttFull[1].label, 'HD 720p');
assert.equal(ttFull[1].selector, 'bytevc1_720p_832585-0+bestaudio', '720p H.265 sem som pede áudio separado');
assert.equal(ttFull[1].streamable, false);
assert.equal(ttFull[1].mergeAudioAac, true);

assert.ok(trap[0].size > 0, 'tamanho estimado mesmo quando o 720p é maior que o 1080p');

console.log('\nOK: TikTok tem Full HD, HD comprimido e MP3; YouTube/Instagram têm exatamente Melhor qualidade (superior, sem queda), HD 720p, SD 480p e MP3.');
