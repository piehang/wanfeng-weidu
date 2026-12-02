// ========== 《晚风未读》全局 Ink 变量声明（对齐 00_设计圣经.md v1.1） ==========

// 核心隐藏数值
VAR A = 40
VAR S = 0
VAR C = 0
VAR Q = 0
VAR diaryCount = 0

// 角色自定义变量
VAR YOU_NAME = "许念"
VAR gender = "x"
VAR YOU_TA = ""
VAR skin = "A"
VAR JY_TA = "他"

// 5 条线索标记
VAR clue_konbini = false
VAR clue_rain = false
VAR clue_recall = false
VAR clue_legend = false
VAR clue_film = false

// 交换日记标记
VAR diary1 = false
VAR diary2 = false
VAR diary3 = false
VAR diary4 = false
VAR diary5 = false
VAR diaryTone1 = ""
VAR diaryTone2 = ""
VAR diaryTone3 = ""
VAR diaryTone4 = ""
VAR diaryTone5 = ""

// 小满支线标记
VAR xm1 = false
VAR xm2 = false
VAR xm3 = false
VAR xmEnd = false

// 主线与终章关键标记
VAR fateChoice = ""
VAR truthRoute = false
VAR ignoredKeyMessage = false
VAR wentToRooftop = false
VAR finaleSpokeFirst = false
VAR finaleHeld = false
VAR finaleSilent = false
VAR photoTarget = ""

// 运行时暂存与多周目变量
VAR last_judge = "miss"
VAR lastJudge = "miss"
VAR chat_sent = ""
VAR chat_tag = ""
VAR lastChipTone = ""
VAR lastChipText = ""
VAR lastChipTag = ""
VAR lastReadDiaryReply = 0
VAR d1_ph1_fast = false
VAR d2_ph0_caught = false
VAR d2_vf1_target = ""
VAR d2_phone_stay = false
VAR d2_recall_caught = false
VAR d2_recall_seen = false
VAR d3_ph4_replied = false
VAR d4_ph0_replied = false
VAR d4_k6_action = "wait"
VAR loop_unlocked = false
VAR newGamePlus = false
VAR afterBE = false
VAR anyEndingCleared = false
VAR beLoopCount = 0
VAR heLetterText = ""
VAR heLetterTag = ""
VAR playthrough = 1
VAR resolved_ending = ""

=== function count_clues() ===
~ temp n = 0
{ clue_konbini:
  ~ n += 1
}
{ clue_rain:
  ~ n += 1
}
{ clue_recall:
  ~ n += 1
}
{ clue_legend:
  ~ n += 1
}
{ clue_film:
  ~ n += 1
}
~ C = n
~ return n

=== day3_morning_group ===
-> day3_morning
