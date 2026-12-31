'use strict';

// Download em streaming: o yt-dlp busca o vídeo (ele já lida com proxy,
// cookies e cliente do YouTube) e escreve na saída padrão. O ffmpeg apenas
// remuxa essa saída para MP4 fragmentado e entrega ao navegador byte a byte.
// Assim o arquivo começa a chegar segundos após o clique, sem esperar o
// download inteiro terminar em disco no servidor.

const { spawn } = require('node:child_process');
const youtubedl = require('youtube-dl-exec');
const { baseFlags, stopProcessGroup, YOUTUBE_PROXY } = require('./downloader');

// Tempo máximo sem finalizar o processo de stream. Vídeos grandes (1GB+) podem
// levar bem mais que 90s para baixar+remuxar; 90s matava downloads legítimos.
const STREAM_TIMEOUT_MS = Number(process.env.STREAM_TIMEOUT_MS || 30 * 60_000);
const STREAM_TOTAL_BUDGET_MS = Number(process.env.STREAM_TOTAL_BUDGET_MS || 10 * 60_000);
const YT_BINARY = youtubedl.constants.YOUTUBE_DL_PATH;
const YT_CLIENT_ATTEMPTS = [
  ['youtube:player_client=tv_embedded'],
  ['youtube:player_client=tv_embedded,android,web'],
  ['youtube:player_client=ios,web'],
  null
];

let ffmpegPath = null;
try {
  ffmpegPath = require('ffmpeg-static');
} catch {
  ffmpegPath = null;
}

function stopChild(child) {
  stopProcessGroup(child);
}

function spawnYtDlp({ url, platform, option, selector, clientArgs, signal }) {
  const flags = {
    ...baseFlags(platform),
    output: '-',
    format: selector
  };
  if (YOUTUBE_PROXY) flags.proxy = YOUTUBE_PROXY;
  if (platform === 'youtube') {
    if (clientArgs) flags.extractorArgs = clientArgs;
    else delete flags.extractorArgs;
  }

  if (option.kind !== 'audio') flags.mergeOutputFormat = 'mp4';

  const args = [...youtubedl.args(flags), '--', url];
  const child = spawn(YT_BINARY, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32'
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk.toString()).slice(-4000);
  });

  const timer = setTimeout(() => child.kill(), STREAM_TIMEOUT_MS);
  const abort = () => child.kill();
  if (signal) signal.addEventListener('abort', abort, { once: true });

  const done = new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else {
        reject(
          Object.assign(new Error(stderr || `yt-dlp encerrou com código ${code}.`), {
            stderr,
            exitCode: code,
            detail: stderr
          })
        );
      }
    });
  });

  return {
    child,
    done,
    cleanup: () => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', abort);
    }
  };
}

function spawnFfmpeg(signal, audio) {
  if (!ffmpegPath) throw new Error('ffmpeg indisponível no servidor.');

  // A saída do yt-dlp com "-o -" é MPEG-TS (não é seekable). O ffmpeg só
  // remuxa para MP4 fragmentado ou converte o áudio para MP3, sem acessar rede.
  //
  // MP3 em pipe não aceita cabeçalho Xing (o ffmpeg não consegue voltar para
  // gravá-lo). Com VBR, o player estima a duração pela taxa do primeiro quadro
  // e pode parar no meio do áudio. CBR mantém a duração correta mesmo sem Xing.
  const args = audio
    ? [
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        'pipe:0',
        '-vn',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '256k',
        '-f',
        'mp3',
        'pipe:1'
      ]
    : [
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        'pipe:0',
        '-map',
        '0',
        '-c',
        'copy',
        '-movflags',
        '+frag_keyframe+empty_moov',
        '-f',
        'mp4',
        'pipe:1'
      ];

  const child = spawn(ffmpegPath, args, {
    stdio: ['pipe', 'pipe', 'pipe'],
    detached: process.platform !== 'win32'
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk.toString()).slice(-4000);
  });

  const timer = setTimeout(() => child.kill(), STREAM_TIMEOUT_MS);
  const abort = () => child.kill();
  if (signal) signal.addEventListener('abort', abort, { once: true });

  const done = new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else {
        reject(
          Object.assign(new Error(stderr || `ffmpeg encerrou com código ${code}.`), {
            stderr,
            exitCode: code,
            detail: stderr
          })
        );
      }
    });
  });

  return {
    child,
    done,
    cleanup: () => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', abort);
    }
  };
}

function firstChunk(stream, done) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      stream.removeListener('data', onData);
      callback(value);
    };
    const onData = (chunk) => {
      stream.pause();
      settle(resolve, chunk);
    };
    stream.on('data', onData);
    done.then(
      () => settle(reject, new Error('O arquivo terminou antes de começar a ser enviado.')),
      (error) => settle(reject, error)
    );
  });
}

async function attempt({ url, platform, option, selector, clientArgs, signal }) {
  const audio = option.kind === 'audio';
  const yt = spawnYtDlp({ url, platform, option, selector, clientArgs, signal });
  let ff = null;
  let output = yt.child.stdout;
  let contentType = 'audio/mpeg';
  let done = yt.done;

  try {
    {
      ff = spawnFfmpeg(signal, audio);
      yt.child.stdout.on('error', (error) => ff.child.stdin.destroy(error));
      yt.child.stdout.pipe(ff.child.stdin);
      output = ff.child.stdout;
      contentType = audio ? 'audio/mpeg' : 'video/mp4';
      done = Promise.all([yt.done, ff.done]).then(
        () => undefined,
        (error) => {
          stopChild(yt.child);
          stopChild(ff.child);
          throw error;
        }
      );
    }

    const chunk = await firstChunk(output, done);
    return {
      stdout: output,
      firstChunk: chunk,
      done,
      contentType,
      cleanup: () => {
        yt.cleanup();
        if (ff) ff.cleanup();
      }
    };
  } catch (error) {
    stopChild(yt.child);
    if (ff) stopChild(ff.child);
    yt.cleanup();
    if (ff) ff.cleanup();
    throw error;
  }
}

async function createStream({ url, platform, option, signal }) {
  const selectors = [option.selector, ...(option.fallbacks || [])].filter(Boolean).slice(0, 3);
  const attempts = [];
  const clientOptions = platform === 'youtube' ? YT_CLIENT_ATTEMPTS : [null];
  for (const clientArgs of clientOptions) {
    for (const selector of selectors) {
      attempts.push({ selector, clientArgs });
    }
  }

  const startedAt = Date.now();
  let lastError = null;
  for (const config of attempts) {
    if (Date.now() - startedAt > STREAM_TOTAL_BUDGET_MS) break;
    try {
      const stream = await attempt({ url, platform, option, signal, ...config });
      return stream;
    } catch (error) {
      lastError = error;
      if (signal && signal.aborted) break;
    }
  }

  throw lastError || new Error('Não foi possível iniciar o download.');
}

module.exports = { createStream };
