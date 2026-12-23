// 寫台詞頁：成員寫自己在城堡裡會說的話（可指定房間），即時預覽對話框，輸出一段 JSON 交給管理員。
// 輸出的欄位就是 data/castle_lines.json 的欄位；id 留空，由管理員貼進資料表時補上。
import { initLayout } from '../layout.js';
import { loadTable } from '../data.js';
import { el } from '../render.js';
import { ROOM_CHOICES, FAVORITE_ROOM } from '../castle/roster.js';

initLayout();

const MAX_LINES = 10;
const MAX_LEN = 40;
const NEW = '__new__';
const EVERYONE = '__all__';

const status = document.getElementById('lines-status');
const form = document.getElementById('lines-form');
const memberSelect = document.getElementById('lines-member');
const newNameField = document.getElementById('lines-newname-field');
const newName = document.getElementById('lines-newname');
const list = document.getElementById('lines-list');
const addButton = document.getElementById('lines-add');
const output = document.getElementById('lines-output');
const copied = document.getElementById('lines-copied');
const preview = document.getElementById('lines-preview');
const previewName = document.getElementById('lines-preview-name');
const previewRoom = document.getElementById('lines-preview-room');
const previewText = document.getElementById('lines-preview-text');
const previewHint = document.getElementById('lines-preview-hint');

let members = [];
const lines = []; // [{ text, room（中文房名或空字串） }]
let previewIndex = 0;

function speakerName() {
  if (memberSelect.value === EVERYONE) return '（任何成員）';
  if (memberSelect.value === NEW) return newName.value.trim() || '（你的暱稱）';
  return members.find((m) => m.id === memberSelect.value)?.nickname || '（你的暱稱）';
}

function filledLines() {
  return lines.filter((l) => l.text.trim());
}

/** 輸出：castle_lines 的列（member_id 空白＝所有人都可能說；名單上沒有的人另外附暱稱） */
function writeOutput() {
  const who = memberSelect.value;
  const memberId = who === EVERYONE || who === NEW ? '' : who;
  const rows = filledLines().map((l) => ({
    id: '', member_id: memberId, room: FAVORITE_ROOM[l.room] || '', text: l.text.trim().slice(0, MAX_LEN), is_demo: false,
  }));
  const result = who === NEW ? { nickname: newName.value.trim(), castle_lines: rows } : { castle_lines: rows };
  output.value = JSON.stringify(result, null, 2);
}

function writePreview() {
  const filled = filledLines();
  previewName.textContent = speakerName();
  if (!filled.length) {
    previewRoom.textContent = '';
    previewText.textContent = '（還沒寫台詞）';
    previewHint.textContent = '';
    return;
  }
  previewIndex %= filled.length;
  const line = filled[previewIndex];
  previewRoom.textContent = line.room ? `在${line.room}` : '';
  previewText.textContent = line.text.trim();
  previewHint.textContent = `第 ${previewIndex + 1}／${filled.length} 句｜點這裡：${previewIndex < filled.length - 1 ? '下一句' : '回到第一句'}`;
}

function update() {
  copied.textContent = '';
  addButton.disabled = lines.length >= MAX_LINES;
  writeOutput();
  writePreview();
}

function addLine(text = '', room = '') {
  if (lines.length >= MAX_LINES) return;
  const line = { text, room };
  lines.push(line);
  const n = lines.length;
  const input = el('input', { type: 'text', maxlength: String(MAX_LEN), value: text, 'aria-label': `台詞 ${n}` });
  input.addEventListener('input', () => { line.text = input.value; update(); });
  const roomSelect = el('select', { 'aria-label': `台詞 ${n} 在哪個房間說` },
    el('option', { value: '', text: '任何房間' }), ROOM_CHOICES.map((r) => el('option', { value: r, text: r })));
  if (room) roomSelect.value = room;
  roomSelect.addEventListener('change', () => { line.room = roomSelect.value; update(); });
  list.append(el('div', { className: 'doll-line' }, input, roomSelect));
  update();
  return input;
}

async function copyOutput() {
  if (!memberSelect.value || (memberSelect.value === NEW && !newName.value.trim())) {
    copied.textContent = '請先在最上面選你的遊戲暱稱。';
    memberSelect.focus();
    return;
  }
  if (!filledLines().length) {
    copied.textContent = '請先寫至少一句台詞。';
    list.querySelector('input')?.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(output.value);
    copied.textContent = '已複製！貼到公會群組給管理員就完成了。';
  } catch {
    output.focus();
    output.select();
    copied.textContent = '請按 Ctrl＋C（手機長按選「複製」）複製選取的文字。';
  }
}

async function main() {
  try {
    members = await loadTable('members');
  } catch (error) {
    console.error(error);
    status.textContent = '資料讀取失敗，請重新整理頁面再試一次。';
    return;
  }
  members = members.filter((m) => m.id && m.nickname)
    .sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999));
  memberSelect.append(
    el('option', { value: '', text: '— 選擇你的遊戲暱稱 —' }),
    ...members.map((m) => el('option', { value: m.id, text: m.nickname })),
    el('option', { value: NEW, text: '名單上沒有我' }),
    el('option', { value: EVERYONE, text: '所有人都可能說（不指定成員）' }),
  );
  memberSelect.addEventListener('change', () => { newNameField.hidden = memberSelect.value !== NEW; update(); });
  newName.addEventListener('input', update);
  addButton.addEventListener('click', () => addLine()?.focus());
  document.getElementById('lines-copy').addEventListener('click', copyOutput);
  const next = () => { previewIndex += 1; writePreview(); };
  preview.addEventListener('click', next);
  preview.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
  });
  for (let i = 0; i < 3; i += 1) addLine();
  status.hidden = true;
  form.hidden = false;
}

main();
