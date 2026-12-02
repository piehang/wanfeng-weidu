import type { CharacterId, ClueId, DiaryTone, EndingId, GestureType } from '../types/resources';

export const LOGICAL_WIDTH = 1920;
export const LOGICAL_HEIGHT = 1080;

export const TIMING_WINDOW = {
  PERFECT_MS: 300,
  GOOD_MS: 700,
  ASSIST_PERFECT_MS: 450,
  ASSIST_GOOD_MS: 950,
} as const;

export const GESTURE_LABELS: Record<GestureType, { name: string; hint: string; key: string; icon: string }> = {
  tap: { name: '共鸣', hint: '轻点', key: 'Space', icon: '◎' },
  up: { name: '追问', hint: '上滑', key: 'W / ↑', icon: '↑' },
  down: { name: '倾听', hint: '下滑', key: 'S / ↓', icon: '↓' },
  left: { name: '玩笑', hint: '左滑', key: 'A / ←', icon: '←' },
  right: { name: '靠近', hint: '右滑', key: 'D / →', icon: '→' },
};

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  color: string;
  subtitle: string;
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  you: { id: 'you', name: '许念', color: '#E8A87C', subtitle: '高二（3）班 · 图书委员' },
  jiangyu: { id: 'jiangyu', name: '江屿', color: '#6C5B9E', subtitle: '高二（4）班 · 转学生' },
  xiaoman: { id: 'xiaoman', name: '陈小满', color: '#F2C94C', subtitle: '高二（3）班 · 研学组长' },
  zhou: { id: 'zhou', name: '老周', color: '#8B6B4A', subtitle: '青川高中图书馆管理员' },
  lin: { id: 'lin', name: '林老师', color: '#2F6B5B', subtitle: '研学指导老师' },
};

export const SPEAKER_NAME_TO_ID: Record<string, CharacterId> = {
  江屿: 'jiangyu',
  陈小满: 'xiaoman',
  小满: 'xiaoman',
  老周: 'zhou',
  林老师: 'lin',
};

export interface ClueMeta {
  id: ClueId;
  index: number;
  title: string;
  day: string;
  summary: string;
  detail: string;
}

export const CLUES: ClueMeta[] = [
  {
    id: 'clue_konbini',
    index: 1,
    title: '周三的便利店',
    day: '周一 · 图书馆 7 号座位',
    summary: '夹在旧日记里的拍立得合照，右下角印着尚未到来的周三日期。',
    detail: '那是还没发生的“周三九点半便利店”合照。照片里的江屿和你在暖黄色灯光下并肩而立——照片不会随时间回溯消失。',
  },
  {
    id: 'clue_rain',
    index: 2,
    title: '暴雨预言',
    day: '周二日记回信 → 周四 16:40 应验',
    summary: '周二日记里那句“周四会下很大的雨，记得带伞”精确应验了。',
    detail: '早于任何天气预报两天，7 号座位的笔迹就写明了周四的大雨。若周二没去图书馆，这行附言会被黑笔涂掉。',
  },
  {
    id: 'clue_recall',
    index: 3,
    title: '被撤回的消息',
    day: '周二 23:12 · 青柠聊天',
    summary: '深夜闪现 1.5 秒又被撤回的那句：“这次你也会忘记吗”。',
    detail: '“这次”和“也会”——像是在对已经发生过很多次的遗忘低声发问。',
  },
  {
    id: 'clue_legend',
    index: 4,
    title: '老周的传说',
    day: '周四午休 · 图书馆',
    summary: '青川高中曾有一台能拍下日落、让人回到过去的旧相机。',
    detail: '老周夹在旧书里的照片上，年轻时的他和一位拿着拍立得的女生站在钟楼下——“相机只会带你回到你还没说出口的那天。”',
  },
  {
    id: 'clue_film',
    index: 5,
    title: '最后一张相纸',
    day: '周四 16:40 · 暴雨公交站',
    summary: '靠近伞下时，看见旧拍立得背面的计数窗里只剩下“1”。',
    detail: '一盒十张装的相纸，回溯也不会恢复。经历了六次循环之后，明天黄昏就是最后一次机会。',
  },
];

export type PolaroidFrameStyle = 'grandma' | 'modern' | 'vintage';

export interface AlbumPhotoMeta {
  id: string;
  title: string;
  frame: PolaroidFrameStyle;
  hint: string;
  backNote: string;
  dayTag: string;
}

export const ALBUM_PHOTOS: AlbumPhotoMeta[] = [
  { id: '01', title: '落日（第六轮留下的）', frame: 'grandma', hint: '序章自动获得', backNote: '“这一次，换我先开口吧。” — 第六轮 17:47', dayTag: '序章' },
  { id: '02', title: '周三的便利店', frame: 'grandma', hint: '周一在图书馆日记里拖出夹页照片', backNote: '第四轮 21:30 · 还没到来的周三，关东煮的热气很暖。', dayTag: '周一' },
  { id: '03', title: '天台的云', frame: 'modern', hint: '周二天台取景框对准云朵', backNote: '周二正午 · 扣上快门锁试构图时留下的盛夏积云。', dayTag: '周二' },
  { id: '04', title: '别拍我', frame: 'modern', hint: '周二天台取景框对准江屿', backNote: '周二正午 · 镜头移过去的瞬间，微风刚好吹起刘海。', dayTag: '周二' },
  { id: '05', title: '小满的鬼脸', frame: 'modern', hint: '周二放学陪小满去奶茶店', backNote: '周二下午 · 半糖去冰加珍珠，以及小满非常得意的比耶。', dayTag: '周二' },
  { id: '06', title: '研学小组', frame: 'modern', hint: '周三活动室自动获得', backNote: '周三傍晚 · 研学第 07 小组！背景里还有没贴完的胶带。', dayTag: '周三' },
  { id: '07', title: '新的九点半', frame: 'modern', hint: '周三便利店选择改写照片', backNote: '周三 21:30 · 这次没有照旧，是我们一起决定换的姿势。', dayTag: '周三' },
  { id: '08', title: '老周的青春', frame: 'vintage', hint: '周四午休去图书馆听老周讲传说', backNote: '泛黄旧照 · 钟楼前拿着拍立得的女生，笑得很温柔。', dayTag: '周四' },
  { id: '09', title: '雨中倒影', frame: 'modern', hint: '周四暴雨公交站进入真相线', backNote: '周四 16:40 · 水洼里倒映着一把伞，和终于说出口的秘密。', dayTag: '周四' },
  { id: '10', title: '第七次日落', frame: 'grandma', hint: '达成真结局：第七次日落', backNote: '周五 17:47 · 最后一张相纸拍下了我们。周六的太阳升起来了。', dayTag: 'TE' },
  { id: '11', title: '站台', frame: 'grandma', hint: '达成好结局：晚风', backNote: '周六清晨 · 晚风记得我们说过的话，下次见。', dayTag: 'GE' },
  { id: '12', title: '同学录', frame: 'modern', hint: '达成普通结局：同学录', backNote: '周五 · 一页工整的字迹，夹着夏天淡淡的遗憾。', dayTag: 'NE' },
  { id: '13', title: '（全黑）', frame: 'grandma', hint: '达成坏结局：已读·第八个周一', backNote: '……闹钟又在 06:50 响了起来。', dayTag: 'BE' },
  { id: '14', title: '最后一页', frame: 'grandma', hint: '达成隐藏结局：未寄出的信', backNote: '一言未发，却把五页日记都读懂了。', dayTag: 'HE' },
  { id: '15', title: '你们俩', frame: 'modern', hint: '完成小满全部四段支线', backNote: '“哼，我就知道你们俩气氛不对劲！” — 小满偷拍', dayTag: '小满' },
];

export const ENDING_INFO: Record<EndingId, { title: string; subtitle: string; photoId: string }> = {
  TE: { title: '真结局 · 第七次日落', subtitle: '最后一张相纸没有拍下日落，而是留住了我们。', photoId: '10' },
  GE: { title: '好结局 · 晚风', subtitle: '虽然不知道你藏着什么秘密，但晚风会替我们记住这个夏天。', photoId: '11' },
  NE: { title: '普通结局 · 同学录', subtitle: '盛夏研学周结束了，留下一页工整的告别。', photoId: '12' },
  BE: { title: '坏结局 · 已读·第八个周一', subtitle: '06:50 的闹钟再次响起，而那句话还是没能说出口。', photoId: '13' },
  HE: { title: '隐藏结局 · 未寄出的信', subtitle: '在最长的沉默里，五页交换日记替我们说完了所有话。', photoId: '14' },
};

export interface DiaryChipOption {
  text: string;
  tone: Exclude<DiaryTone, ''>;
}

export interface DiaryPageConfig {
  page: number;
  dateLabel: string;
  replyFromJiangyu: string;
  replyPostscript?: string;
  promptPrefix: string;
  slots: {
    label: string;
    chips: DiaryChipOption[];
  }[];
  hasTuckedPhoto?: boolean;
  loop8ScratchNote?: string;
}

export const DIARY_PAGES: Record<number, DiaryPageConfig> = {
  1: {
    page: 1,
    dateLabel: '7月7日 · 周一 · 图书馆 7 号座位',
    replyFromJiangyu:
      '「如果你翻到了这一页——\n别害怕，这不是谁落下的作业本。\n只是想在离开之前，找一个安静的地方，记下这五天里发生的事。」',
    promptPrefix: '我在 7 号座位的本子上写下第一行字：',
    hasTuckedPhoto: true,
    loop8ScratchNote: '（背面被划掉的字迹：第 6 次的时候，你其实在周二就笑得很开心了……这次别再退缩了。）',
    slots: [
      {
        label: '开场白',
        chips: [
          { text: '你好，7 号座位的陌生人。', tone: 'honest' },
          { text: '你是我们研学组的江屿吧？', tone: 'probe' },
          { text: '先声明，捡到日记本不收保管费。', tone: 'joke' },
          { text: '只是刚好值日路过，随便写两句。', tone: 'avoid' },
        ],
      },
      {
        label: '今天的心情',
        chips: [
          { text: '今天被叫出名字时，其实有点开心。', tone: 'honest' },
          { text: '顺便一提，夹在里面的照片是怎么回事？', tone: 'probe' },
          { text: '希望研学周的作业别太折磨人哈哈。', tone: 'joke' },
          { text: '天气很热，没什么特别的事。', tone: 'avoid' },
        ],
      },
    ],
  },
  2: {
    page: 2,
    dateLabel: '7月8日 · 周二 · 图书馆 7 号座位',
    replyFromJiangyu:
      '「没想到真的收到了回信。\n今天正午天台的风很大，但我觉得很舒服。\n谢谢你愿意翻开这本子。」',
    replyPostscript: '附言：周四会下很大的雨，记得带伞。',
    promptPrefix: '合上江屿的回信，我在下一页写下：',
    loop8ScratchNote: '（被涂黑又重写的一行：周四 16:40 的雨……一定要提醒你带伞。）',
    slots: [
      {
        label: '回应今天',
        chips: [
          { text: '天台的云很好看，和你待在一起很安心。', tone: 'honest' },
          { text: '你怎么知道周四会下大雨？天气预报都没说。', tone: 'probe' },
          { text: '收到！周四我一定带一把能遮三个人的大伞。', tone: 'joke' },
          { text: '知道了，谢谢提醒。', tone: 'avoid' },
        ],
      },
      {
        label: '想问的话',
        chips: [
          { text: '如果有些事舍不得忘记，就写在这里吧。', tone: 'honest' },
          { text: '你以前是不是也拍过很多次日落？', tone: 'probe' },
          { text: '下次借我看看你相机里的成品呗。', tone: 'joke' },
          { text: '明天还要赶研学进度，先写到这。', tone: 'avoid' },
        ],
      },
    ],
  },
  3: {
    page: 3,
    dateLabel: '7月9日 · 周三 · 图书馆 7 号座位',
    replyFromJiangyu:
      '「这几天过得比想象中快。\n每次以为一切都会照旧的时候，你总能说出让我意外的话。」',
    promptPrefix: '窗外蝉鸣渐弱，我提笔回复：',
    loop8ScratchNote: '（页角极小的字：第 4 轮在便利店拍了合照，可那一次我还是没说出口。）',
    slots: [
      {
        label: '写给江屿',
        chips: [
          { text: '我也在认真记住这五天的每一刻。', tone: 'honest' },
          { text: '“照旧”是什么意思？你好像对这周很熟悉。', tone: 'probe' },
          { text: '小满今天又要讲冷笑话了，做好心理准备！', tone: 'joke' },
          { text: '研学周过半了，时间确实很快。', tone: 'avoid' },
        ],
      },
      {
        label: '落款前一句',
        chips: [
          { text: '不管怎样，今天晚上也一起加油吧。', tone: 'honest' },
          { text: '如果我们改掉一件小事，后面会不一样吗？', tone: 'probe' },
          { text: '记得吃晚饭，别又只喝冰水。', tone: 'joke' },
          { text: '晚点活动室见。', tone: 'avoid' },
        ],
      },
    ],
  },
  4: {
    page: 4,
    dateLabel: '7月10日 · 周四 · 图书馆 7 号座位',
    replyFromJiangyu:
      '「天阴下来了。\n我一直以为自己已经习惯告别，可这一次……我好像有点不想走到周五。」',
    promptPrefix: '乌云压低在窗外，我认真写下：',
    loop8ScratchNote: '（铅笔轻描的一句：只剩最后一张相纸了。如果这次还是失败，就真的结束了。）',
    slots: [
      {
        label: '回应离别',
        chips: [
          { text: '我也不想这么快就到周五。', tone: 'honest' },
          { text: '你是不是有什么一直没告诉我的秘密？', tone: 'probe' },
          { text: '别这么沉重嘛，先撑过今天的暴雨再说！', tone: 'joke' },
          { text: '总会过去的，别想太多。', tone: 'avoid' },
        ],
      },
      {
        label: '留给傍晚',
        chips: [
          { text: '有什么话，你可以慢慢说，我会听。', tone: 'honest' },
          { text: '老周刚才讲了一个关于日落相机的故事。', tone: 'probe' },
          { text: '我真的带伞了，待会儿分你一半。', tone: 'joke' },
          { text: '下午放学路上小心。', tone: 'avoid' },
        ],
      },
    ],
  },
  5: {
    page: 5,
    dateLabel: '7月11日 · 周五 · 图书馆 7 号座位',
    replyFromJiangyu:
      '「最后一页了。\n谢谢你把这五天都写满了。\n黄昏 17:47，旧钟楼天台。这一次，我想亲口告诉你。」',
    promptPrefix: '翻到最后一页空白纸，我写下最后的回信：',
    loop8ScratchNote: '（最后一行没有划掉：谢谢你，许念。第七个周一，是我最喜欢的一周。）',
    slots: [
      {
        label: '最后一页',
        chips: [
          { text: '我一定会去天台的，等着听你说完。', tone: 'honest' },
          { text: '这一次，别再只拍日落了好吗？', tone: 'probe' },
          { text: '那我可得提前占个风不大的好位置。', tone: 'joke' },
          { text: '嗯，放学后见。', tone: 'avoid' },
        ],
      },
      {
        label: '末尾的话',
        chips: [
          { text: '不管未来多远，这个夏天我不会忘记你。', tone: 'honest' },
          { text: '我想知道关于那台相机的全部真相。', tone: 'probe' },
          { text: '顺便把这本交换日记也收好，当纪念品吧。', tone: 'joke' },
          { text: '保重，一路顺风。', tone: 'avoid' },
        ],
      },
    ],
  },
};

export const TONE_PRIORITY: Exclude<DiaryTone, ''>[] = ['honest', 'probe', 'joke', 'avoid'];

/**
 * 00_设计圣经.md §6: 平局优先级统一为 honest > probe > joke > avoid
 */
export function resolveDiaryTone(tones: Exclude<DiaryTone, ''>[]): Exclude<DiaryTone, ''> {
  const counts: Record<Exclude<DiaryTone, ''>, number> = {
    honest: 0,
    probe: 0,
    joke: 0,
    avoid: 0,
  };
  for (const t of tones) {
    counts[t] += 1;
  }
  let best: Exclude<DiaryTone, ''> = 'honest';
  let bestCount = -1;
  for (const t of TONE_PRIORITY) {
    if (counts[t] > bestCount) {
      bestCount = counts[t];
      best = t;
    }
  }
  return best;
}

export const CHAPTER_JUMP_LIST = [
  { id: 'prologue_opening', label: '序章 · 第七次快门' },
  { id: 'day1_studio_opening', label: '周一 · 转学生的第七个周一' },
  { id: 'day2_morning_phone', label: '周二 · 天台与拍立得' },
  { id: 'day3_morning', label: '周三 · 九点半的便利店' },
  { id: 'day4_morning', label: '周四 · 暴雨预报' },
  { id: 'day5_morning', label: '周五 · 第七次日落' },
] as const;
