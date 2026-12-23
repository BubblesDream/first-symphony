// 公會歌播放器（城堡頁）。
// - 預設不出聲：訪客按下「播放公會歌」才開始下載與播放。
// - 一首播完接下一首，最後一首播完回到第一首。
// - 音樂在遊戲畫布外播放，換房間不會中斷。
// 新增歌曲：不用改程式。音檔放 assets/audio/castle/，在 assets/audio/castle/songs.json（歌單）加一筆：
//   { "title": "曲名", "file": "整首.mp3", "ensemble": "合奏資料夾", "parts": ["六個聲部的樂器名稱"] }
//   file：公會歌播放器播的整首（不填就只用在合奏）
//   ensemble＋parts：演奏室合奏用，資料夾 assets/audio/castle/ensemble/<ensemble>/ 放 part1.mp3～part6.mp3
//   （不填就只當公會歌）。加完執行 node tools/check_castle.mjs 檢查檔案齊不齊。
// 歌單讀不到或格式不對時，沿用下面內建的兩首。

const DIR = 'assets/audio/castle/';

export const SONGS = [
  { title: '第一交響樂團-公會主題歌', src: `${DIR}guild_song_1.mp3` },
  { title: '第一交響樂團-公會抽卡祈禱歌', src: `${DIR}guild_song_2.mp3` },
];

export const ENSEMBLE_SONGS = [
  { title: '第一交響樂團-公會主題歌', dir: `${DIR}ensemble/guild_song_1/`, parts: ['魯特琴（主旋律）', '曼陀林', '大提琴', '長笛', '小提琴', '定音鼓'] },
  { title: '第一交響樂團-公會抽卡祈禱歌', dir: `${DIR}ensemble/guild_song_2/`, parts: ['魯特琴（主旋律）', '曼陀林', '蕭姆管', '木琴', '魯特琴', '小提琴'] },
];

export const SONG_LIST = `${DIR}songs.json`;
export const ENSEMBLE_PARTS = 6; // 演奏室的合奏座位數
const SAFE_NAME = /^[A-Za-z0-9_-]+$/;
const SAFE_FILE = /^[A-Za-z0-9_-]+\.(mp3|m4a|ogg)$/;

/**
 * 歌單（songs.json 的內容）→ { songs, ensemble, problems }。格式不對的那一首略過，原因放在 problems。
 * 檔名只接受英數字、底線、連字號，避免歌單指到網站以外的地方。
 */
export function parseSongList(list) {
  const songs = [];
  const ensemble = [];
  const problems = [];
  if (!Array.isArray(list)) return { songs, ensemble, problems: ['歌單不是清單（最外層要是 [ ]）'] };
  list.forEach((row, i) => {
    const label = `第 ${i + 1} 首`;
    const title = typeof row?.title === 'string' ? row.title.trim() : '';
    if (!title) { problems.push(`${label}：沒有 title`); return; }
    if (row.file !== undefined && row.file !== '') {
      if (typeof row.file === 'string' && SAFE_FILE.test(row.file)) songs.push({ title, src: `${DIR}${row.file}` });
      else problems.push(`${title}：file 只能是英數字檔名，結尾 .mp3／.m4a／.ogg`);
    }
    if (row.ensemble !== undefined && row.ensemble !== '') {
      const parts = Array.isArray(row.parts) ? row.parts.map((p) => (typeof p === 'string' ? p.trim() : '')) : [];
      if (typeof row.ensemble !== 'string' || !SAFE_NAME.test(row.ensemble)) problems.push(`${title}：ensemble 只能是英數字資料夾名稱`);
      else if (parts.length !== ENSEMBLE_PARTS || parts.some((p) => !p)) problems.push(`${title}：parts 要剛好 ${ENSEMBLE_PARTS} 個樂器名稱`);
      else ensemble.push({ title, dir: `${DIR}ensemble/${row.ensemble}/`, parts });
    }
  });
  return { songs, ensemble, problems };
}

/** 讀歌單，成功就換掉內建的 SONGS／ENSEMBLE_SONGS（原地替換，其他檔案拿到的是同一個陣列） */
export async function loadSongList(url = SONG_LIST) {
  try {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { songs, ensemble, problems } = parseSongList(await response.json());
    if (problems.length) console.warn('歌單有幾首格式不對，已略過：', problems);
    if (songs.length) SONGS.splice(0, SONGS.length, ...songs);
    if (ensemble.length) ENSEMBLE_SONGS.splice(0, ENSEMBLE_SONGS.length, ...ensemble);
  } catch (error) {
    console.warn('歌單讀取失敗，使用內建的公會歌', error);
  }
}

let backgroundPlayer = null;
let backgroundPaused = false;
let backgroundRequested = false;
export function pauseBackgroundMusic() {
  backgroundPaused = true;
  backgroundRequested = false;
  const playing = backgroundPlayer && !backgroundPlayer.audio.paused;
  backgroundPlayer?.audio.pause();
  return Boolean(playing);
}
export function resumeBackgroundMusic(playing = false) {
  backgroundPaused = false;
  if (playing || backgroundRequested) backgroundPlayer?.start();
  backgroundRequested = false;
}

const VOLUME = 0.6;

/** 在 container 裡建立播放按鈕。文字一律用 textContent。 */
export function createMusicPlayer(container, songs = SONGS) {
  if (!container || !songs.length) return null;

  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = VOLUME;
  let index = 0;

  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'btn';
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'btn';
  next.textContent = '下一首';
  next.hidden = songs.length < 2;
  const status = document.createElement('span');
  status.className = 'castle__music-status';
  status.setAttribute('aria-live', 'polite');
  container.append(play, next, status);

  const render = (message, important = false) => {
    const playing = !audio.paused;
    play.textContent = playing ? '暫停音樂' : '播放公會歌';
    play.setAttribute('aria-pressed', String(playing));
    status.classList.toggle('is-important', important);
    status.textContent = message ?? (playing ? `正在播放：${songs[index].title}` : '');
  };

  const load = (i) => {
    index = (i + songs.length) % songs.length;
    audio.src = songs[index].src;
  };

  const start = () => {
    if (backgroundPaused) {
      backgroundRequested = true;
      render('合奏中，結束後播放公會歌。', true);
      return;
    }
    if (!audio.src) load(index);
    audio.play().then(() => render()).catch(() => render('無法播放，請稍後再試。', true));
  };

  play.addEventListener('click', () => {
    if (audio.paused) start();
    else {
      audio.pause();
      render();
    }
  });
  next.addEventListener('click', () => {
    load(index + 1);
    start();
  });
  audio.addEventListener('ended', () => {
    load(index + 1);
    start();
  });
  audio.addEventListener('error', () => {
    if (audio.src) render('載入失敗，請稍後再試。', true);
  });

  audio.addEventListener('pause', () => render());
  render();
  backgroundPlayer = { audio, songs, start };
  return backgroundPlayer;
}
