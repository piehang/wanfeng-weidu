// 严格对齐 00_设计圣经.md §10 资源编号（v1.1 命名空间隔离）

export type CharacterId = 'you' | 'jiangyu' | 'xiaoman' | 'zhou' | 'lin';
export type ChatTargetId = CharacterId | 'group_study';
export type JiangyuSkin = 'A' | 'B';
export type PlayerGender = 'm' | 'f' | 'x';
export type DiaryTone = 'honest' | 'probe' | 'joke' | 'avoid' | '';
export type FateChoice = 'same' | 'changed' | '';
export type PhotoTarget = 'sunset' | 'jiangyu' | 'both' | null;
export type EndingId = 'TE' | 'GE' | 'NE' | 'BE' | 'HE';
export type GestureType = 'tap' | 'up' | 'down' | 'left' | 'right';
export type JudgeResult = 'perfect' | 'good' | 'wrongType' | 'interrupt' | 'miss';

export type JiangyuExp =
  | 'calm'
  | 'smile'
  | 'laugh'
  | 'shy'
  | 'surprised'
  | 'sad'
  | 'tear_smile'
  | 'pout'
  | 'serious'
  | 'confused'
  | 'flustered';

export type JiangyuMotion =
  | 'idle_breath'
  | 'idle_window'
  | 'look_at'
  | 'look_away'
  | 'shy_down'
  | 'surprise_back'
  | 'laugh_soft'
  | 'laugh_big'
  | 'hesitate_fingers'
  | 'interrupted'
  | 'awkward_smile'
  | 'camera_raise'
  | 'camera_shoot'
  | 'hand_over'
  | 'type_phone'
  | 'walk_in'
  | 'walk_out'
  | 'umbrella_hold'
  | 'turn_back'
  | 'tear_smile'
  | 'wave_goodbye'
  | 'nod'
  | 'think';

export type XiaomanExp = 'xm_grin' | 'xm_shock' | 'xm_smug' | 'xm_pout' | 'xm_soft' | 'xm_cry';
export type XiaomanMotion = 'xm_idle' | 'xm_wave' | 'xm_pat' | 'xm_lean_in' | 'xm_laugh' | 'xm_head_hold';
export type ZhouExp = 'zh_calm' | 'zh_smile' | 'zh_reminisce' | 'zh_serious';
export type ZhouMotion = 'zh_idle' | 'zh_glasses' | 'zh_recall' | 'zh_smile';
export type LinExp = 'lin_calm' | 'lin_smile';

export type AnyExp = JiangyuExp | XiaomanExp | ZhouExp | LinExp;
export type AnyMotion = JiangyuMotion | XiaomanMotion | ZhouMotion;

export type BgId =
  | 'black'
  | 'bedroom'
  | 'studio_room'
  | 'corridor'
  | 'library'
  | 'library_seat7'
  | 'rooftop'
  | 'activity_room'
  | 'konbini'
  | 'milktea'
  | 'stationery'
  | 'canteen_shop'
  | 'busstop'
  | 'auditorium'
  | 'station';

export type BgTime = 'morning' | 'noon' | 'afternoon' | 'day' | 'dusk' | 'night' | 'cloudy' | 'rain' | 'default';
export type BgTrans = 'fade' | 'cut' | 'white';

export type BgmId =
  | 'theme'
  | 'daily'
  | 'seat7'
  | 'heartbeat'
  | 'rain'
  | 'night2312'
  | 'xiaoman'
  | 'finale'
  | 'rewind'
  | 'end_te'
  | 'end_ge'
  | 'end_ne'
  | 'end_be'
  | 'end_he';

export type AmbId =
  | 'cicada'
  | 'wind'
  | 'playground'
  | 'rain_heavy'
  | 'rain_light'
  | 'konbini_hum'
  | 'library_quiet'
  | 'night_room'
  | 'rooftop_wind'
  | 'auditorium_crowd'
  | 'station'
  | 'cafe_chatter';

export type SfxId =
  | 'alarm'
  | 'alarm_stop'
  | 'school_bell'
  | 'shutter'
  | 'polaroid_eject'
  | 'phone_shutter'
  | 'camera_flip'
  | 'viewfinder_focus'
  | 'page_flip'
  | 'pen_write'
  | 'paper_slide'
  | 'diary_chip_snap'
  | 'msg_jiangyu'
  | 'msg_xiaoman'
  | 'msg_group'
  | 'msg_send'
  | 'msg_recall'
  | 'phone_vibrate'
  | 'typing'
  | 'door_chime'
  | 'register'
  | 'thunder'
  | 'umbrella_open'
  | 'rain_on_umbrella'
  | 'heartbeat'
  | 'rewind'
  | 'tape_stop'
  | 'clock_bell'
  | 'bus_arrive'
  | 'applause'
  | 'leaf_flutter'
  | 'anchor_glow'
  | 'judge_perfect'
  | 'judge_good'
  | 'judge_miss'
  | 'judge_wrong'
  | 'judge_interrupt'
  | 'silence_tick'
  | 'hesitate_appear'
  | 'chalk'
  | 'footsteps'
  | 'ui_click'
  | 'ui_open'
  | 'ui_close'
  | 'clue_get'
  | 'photo_develop';

export type FxId =
  | 'shutter_flash'
  | 'rewind'
  | 'polaroid_develop'
  | 'polaroid_fade'
  | 'vignette'
  | 'zoom_in'
  | 'zoom_out'
  | 'shake'
  | 'fade_white'
  | 'fade_black'
  | 'chapter_card'
  | 'leaf_drift';

export type CgId =
  | 'cg_te'
  | 'cg_ge'
  | 'cg_ne'
  | 'cg_be'
  | 'cg_he'
  | 'cg_busstop'
  | 'cg_rooftop_sunset';

export type ClueId =
  | 'clue_konbini'
  | 'clue_rain'
  | 'clue_recall'
  | 'clue_legend'
  | 'clue_film';

export type CharPosition = 'left' | 'center' | 'right';
