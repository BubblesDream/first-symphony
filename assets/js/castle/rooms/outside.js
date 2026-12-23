// 城外（戶外，外庭的外牆大門往下）。第一版：石板路與十字路口、野餐桌、街頭演奏的凳子、路標、花田和樹。
// 往南的「往小鎮」先用繩子圍起來（整修中）。地面和外庭一樣：. 草地  s 石板路，H 樹籬圍邊。
import { row } from './seats.js';

// 多人演出（groups.js）：野餐桌湊到 2 位以上就一起聊天
const PICNIC = { name: '野餐', min: 2, every: [30, 60], duration: [14, 22], bubbles: ['這裡風好舒服', '要不要吃三明治？', '哈哈哈', '下次帶樂器來', '天氣真好'] };

export default {
  id: 'outside',
  name: '城外',
  outdoor: true, // 時間氛圍、下雪（節日）在戶外比較明顯
  capacity: 6,
  map: [
    '#############OOOO#############', // 0  外牆；OOOO 外牆大門（回外庭）
    '#############OOOO#############', // 1
    'H...........LssssL...........H', // 2  L 路燈
    'H..TT........ssss.........TT.H', // 3  TT 樹
    'H............ssss............H', // 4
    'H.nnnnnn.....ssss......v..v..H', // 5  n 長椅  v 街頭演奏的凳子
    'H.DDDDDD.....ssss............H', // 6  D 野餐桌
    'H.nnnnnn.....ssss............H', // 7
    'H.......ssssssssssssssss.....H', // 8  十字路口
    'H.......ssssssssssssssss.....H', // 9
    'H..ww.P......ssss.......L....H', // 10 w 花田  P 路標
    'H..ww...TT...ssss...TT.......H', // 11
    'H............ssss.......wwww.H', // 12
    'H.TT.........ssss............H', // 13
    'H............ssss........TT..H', // 14
    'H............ssss............H', // 15
    'HHHHHHHHHHHHHXXXXHHHHHHHHHHHHH', // 16 XXXX 往小鎮（整修中）
  ],
  groundColors: {
    floor: ['grass', 'grassAlt'],
    stage: ['path', 'pathAlt'],
    carpet: ['dirt', 'dirtAlt'],
  },
  tiles: { floor: 'ground_grass', stage: 'ground_path', carpet: 'ground_dirt' },
  legend: {
    H: { kind: 'furniture', color: 'hedge', sprite: 'hedge' },
    L: { kind: 'furniture', color: 'stand', sprite: 'lamp_post' },
    T: { kind: 'furniture', color: 'tree', sprite: 'tree' },
    n: { kind: 'seat', color: 'seat', sprite: 'bench' },
    D: { kind: 'furniture', color: 'furniture', sprite: 'long_table' },
    v: { kind: 'seat', color: 'seat', sprite: 'stool' },
    P: { kind: 'furniture', color: 'banner', sprite: 'banner_pole' },
    w: { kind: 'furniture', color: 'flower', sprite: 'flower_bed' },
  },
  doors: {
    O: { to: 'courtyard', spawn: 'from_outside', label: '外庭', sprite: 'gate_outer', under: 'wall' },
    X: { locked: '再往南是去小鎮的路，還在整修，下次再來吧。', label: '往小鎮', sprite: 'rope_fence', under: 'stage' },
  },
  spawns: {
    start: [14, 3],
    from_courtyard: [14, 3],
  },
  spots: [
    { action: 'stand_guard', x: 12, y: 3, facing: 'down' },
    { action: 'water_plants', x: 3, y: 12, facing: 'up' },
    { action: 'water_plants', x: 25, y: 13, facing: 'up' },
  ],
  objects: [
    { x: 4.5, y: 6, name: '野餐桌', text: ['草地上的長桌，桌上鋪著格子布，放著一籃麵包。'], demo: true, play: 'sit_chat', seats: [...row(2, 7, 5, 'down'), ...row(2, 7, 7, 'up')], group: PICNIC },
    { x: 23, y: 5, name: '街頭演奏的凳子', text: ['路邊的小凳子，常有人坐在這裡吹笛子。'], demo: true, play: 'play_flute', seats: [{ x: 23, y: 5, facing: 'down' }] },
    { x: 26, y: 5, name: '街頭演奏的凳子', text: ['另一張小凳子，旁邊放著空的琴盒，裡面有幾枚硬幣。'], demo: true, play: 'play_violin', seats: [{ x: 26, y: 5, facing: 'down' }] },
    { x: 6, y: 10, name: '路標', text: ['木頭路標上刻著方向：', '往北：第一交響樂團城堡', '往南：小鎮（路還在整修）'], demo: false },
    { x: 3.5, y: 3, name: '大樹', text: ['樹蔭底下很涼，坐下來發呆一下吧。'], demo: true, play: 'sit_rest', seats: [{ x: 3, y: 4, facing: 'down' }, { x: 4, y: 4, facing: 'down' }] },
    { x: 3.5, y: 10.5, name: '花田', text: ['一小片野花，有人用石頭圍了一圈。'], demo: true },
    { x: 25.5, y: 12, name: '花田', text: ['五顏六色的花，蜜蜂飛來飛去。'], demo: true },
  ],
  labels: [
    { x: 14.5, y: 2.2, text: '外牆大門（回外庭）' },
    { x: 4.5, y: 4.2, text: '野餐區' },
    { x: 24.5, y: 4.2, text: '街頭演奏' },
    { x: 14.5, y: 15.2, text: '往小鎮（整修中）' },
  ],
};
