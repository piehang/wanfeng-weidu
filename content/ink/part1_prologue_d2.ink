=== prologue_opening ===
# bg:black trans:cut
# bgm:stop fade:0
# amb:rooftop_wind vol:0.25
# wait:1.2

// 黑屏中只有极轻的海风声，让玩家从标题页过渡进故事
# sfx:clock_bell
# wait:0.8
# sfx:shutter
# fx:shutter_flash
# bg:rooftop time:dusk trans:white
# amb:rooftop_wind vol:0.45
# wait:0.3

// 拍立得出片声 + 显影特效：一张刚拍下的旧钟楼日落拍立得浮现在屏幕中央
# sfx:polaroid_eject
# fx:polaroid_develop
# photo:01
# wait:1.8

（一张边缘泛白的拍立得照片，在晚风里缓缓显影。）
（橙红与晚空紫交界的云层下方，教学楼旧钟楼的轮廓被拉得很长。）
（可画面里的光，刚亮起来就开始慢慢褪色。）

# fx:polaroid_fade
# amb:rooftop_wind vol:0.15
# wait:1.0

// 画面暗角收束，只剩几乎全白的褪色相纸中央浮现一行不带角色名的字幕
// UI 规范：对话框隐藏角色名牌，说话音使用默认中性轻柔正弦音（此时尚未选定江屿外观）
# fx:vignette
# wait:0.6
……这一次，换我先开口吧。

# wait:1.2
# fx:fade_black
# bg:black trans:fade
# wait:0.4

// 时间倒带演出：VHS 扫描线 + RGB 错位 + 倒放琶音 + 磁带停转
# bgm:rewind layer:1 fade:0.2
# sfx:rewind
# fx:rewind
# wait:2.2
# sfx:tape_stop
# bgm:stop fade:0.3
# wait:0.7

// 章节日期卡翻页（类似撕掉日历的轻快节奏）
# chapter:p0 title:序章 · 第七次快门
# fx:chapter_card
# wait:1.5

// 切入周一 06:50 主角卧室
# bg:bedroom time:morning trans:fade
# amb:cicada vol:0.25
# amb:wind vol:0.2
# sfx:alarm
# wait:1.2

（闹钟响了三声。）
（窗帘缝里挤进来一条亮得发白的清晨光束，细灰在光柱里慢吞吞地浮着。）
（楼下梧桐树上的蝉已经开始试音了——高二期末考刚结束，今天开始，是整整五天的研学周。）

# sfx:ui_click
// 玩家点击/推进即关闭闹钟，闹钟音效停止
# sfx:alarm_stop
# wait:0.5

（伸手按掉床头的闹钟，摸过书桌边昨晚摊开的研学手册和空白校园卡。）
（昨天班主任叮嘱过：研学周年级打乱分组，今天早上得戴好重新打印的研学身份卡，别拿错了。）

-> prologue_customize

=== prologue_customize ===
# bgm:daily layer:1 fade:1.5
# sfx:ui_open

// 唤起前端 P-01 自定义面板，等待玩家确认后回写 YOU_NAME / gender / YOU_TA / skin / JY_TA
# custom:open node:P-01
// （导演模块挂起剧本推进，待自定义完成写入变量后继续）
# custom:close
# sfx:paper_slide
# wait:0.4

（把填好的研学身份卡塞进透明卡套里，顺手合上那份分组档案。）
（江屿……隔壁四班那个本学期刚转来、总在图书馆 7 号座位看书的同学。没想到研学周会分到同一组。）
（{skin == "A":照片里他垂着眼帘、衬衫扣子一丝不苟扣到领口的样子，看起来实在不太像爱凑热闹的人。|照片里她把黑发别在耳后、抱着旧相机垂着眼帘的样子，看起来实在不太像爱凑热闹的人。}）

# wait:0.5
// 书桌上的手机突然连着震了三下
# sfx:phone_vibrate
# wait:0.35
# sfx:phone_vibrate
# wait:0.35
# sfx:phone_vibrate

（书桌上的手机嗡嗡震成一片，屏幕亮起「青柠」的消息通知——不用看都知道是谁。）

-> prologue_phone_tutorial

=== prologue_phone_tutorial ===
# phone:open app:chat with:xiaoman
# sfx:ui_open
# wait:0.4

// 小满连发三条早晨轰炸
# msg from:xiaoman typing:0.8 delay:0.3
# sfx:msg_xiaoman
陈小满：起了没起了没起了没！！

# msg from:xiaoman typing:1.2 delay:0.6
# sfx:msg_xiaoman
陈小满：重磅情报！！年级研学分组表刚发，咱俩一组不说，隔壁四班那个高冷转学生江屿也在咱们组！！

# msg from:xiaoman typing:0.5 delay:0.4
# sfx:msg_xiaoman
陈小满：[表情包：小满狂喜冲刺]

# msg from:xiaoman typing:1.0 delay:0.5
# sfx:msg_xiaoman
陈小满：喂 {YOU_NAME}，别装死，你不会还趴在枕头上吧？

// 教学提示 1（UI 单行浮条，不阻断阅读）
# hint:点选下方 2~3 个词块拼成你的回复，再点击发送。（无数值影响）
# chips:早起了/刚醒/别吵/江屿是谁/我看到了/马上出门
// 导演模块将拼接结果存入 chat_sent，并按包含词归类 chat_tag:
// 包含“刚醒”或“别吵” -> "sleepy"；包含“江屿是谁” -> "who"；其余 -> "ready"
# sfx:msg_send
{YOU_NAME}：{chat_sent}

{ chat_tag:
- "sleepy":
    # msg from:xiaoman typing:1.4 delay:0.6
    # sfx:msg_xiaoman
    陈小满：我就知道！你头发现在肯定翘得像海鸥尾巴！
    # msg from:xiaoman typing:1.5 delay:0.5
    # sfx:msg_xiaoman
    陈小满：快洗脸！八点半在研学教室集合，林老师刚才已经在群里发了一个死亡微笑表情了！
- "who":
    # msg from:xiaoman typing:1.6 delay:0.6
    # sfx:msg_xiaoman
    陈小满：？？不是吧图书委员，你天天在图书馆值日居然没注意过？
    # msg from:xiaoman typing:1.8 delay:0.5
    # sfx:msg_xiaoman
    陈小满：就是老占着 7 号座位、脖子永远挂台老拍立得那个四班转学生啊！{skin == "A":个子高高瘦瘦的那个！|短发冷冷淡淡的那个！}
- else:
    # msg from:xiaoman typing:1.2 delay:0.5
    # sfx:msg_xiaoman
    陈小满：哟，今天居然这么自觉！那本组长欣慰地点点头。
    # msg from:xiaoman typing:1.5 delay:0.5
    # sfx:msg_xiaoman
    陈小满：不过咱组另一个二班的陆远刚才在群里请假说上午拔智齿去医院了，所以开场就咱仨撑场面！
}

// 引出撤回教学
# msg from:xiaoman typing:1.3 delay:0.7
# sfx:msg_xiaoman
陈小满：对了，我路过校门口煎饼摊了，给你带一套不？要加什么？

# hint:试着拼一条回复发出去（待会儿我们将练习「撤回」功能）
# chips:帮我带/十个/烤肠/煎饼/不要香菜/请客吗
# sfx:msg_send
{YOU_NAME}：{chat_sent}

// 教学提示 2：引导撤回刚发出的消息
# hint:哎呀，好像说得太夸张了！长按刚发出的消息可以「撤回」（仅限发出后 2 分钟内）。
# recall_tutorial:start timeout:10
* [（长按刚才的消息 → 点击「撤回」）]
    # sfx:msg_recall
    （你撤回了一条消息）
    # wait:0.6
    # msg from:xiaoman typing:1.1 delay:0.4
    # sfx:msg_xiaoman
    陈小满：哈！！晚了半秒！！本组长 5.2 的视力已经全部截图留在脑子里了！！
    # msg from:xiaoman typing:1.4 delay:0.6
    # sfx:msg_xiaoman
    陈小满：行吧，看你手速挺快，给你按老规矩买一套正常份量的，加蛋不加香菜！校门口见！
    # msg from:xiaoman typing:0.6 delay:0.4
    # sfx:msg_xiaoman
    陈小满：[表情包：小满比耶]
* [（算了，不撤回了，就这么发吧）]
    # wait:0.8
    # msg from:xiaoman typing:1.5 delay:0.5
    # sfx:msg_xiaoman
    陈小满：……行，你胃口见长啊，我替你把零花钱省下来，还是照老规矩买正常份量，加蛋不加香菜！
    # msg from:xiaoman typing:1.2 delay:0.5
    # sfx:msg_xiaoman
    陈小满：快滚下来，迟到了林老师真要让我们写双倍观察笔记！

- # wait:0.8
# phone:close
# sfx:ui_close
# bgm:stop fade:1.2
# wait:0.4

（收起手机，背上书包推开房门。）
（七月的海风从楼梯间灌进来，带着一点晒暖的盐味。谁也没有察觉，墙上那张日历页角，像被什么人反复摩挲过很多次一样，微微卷着边。）

# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day1_studio_opening

=== day1_studio_opening ===
# chapter:d1 title:周一 · 转学生的第七个周一
# fx:chapter_card
# wait:1.5

# bg:studio_room time:morning trans:fade
# amb:cicada vol:0.35
# amb:playground vol:0.2
# sfx:school_bell
# wait:1.0
# bgm:daily layer:2 fade:1.2

（综合楼三层的研学教室里，几张拼在一起的长桌沾着晨光，空气里有一点新印讲义的油墨味。）
（预备铃刚落，讲台上的教鞭干脆地敲了两下黑板。）

# char:lin pos:center in:fade
# exp:lin_calm who:lin
# sfx:chalk
林老师：安静一下。期末考结束了，这五天是高二研学周，不是放假。

# exp:lin_calm who:lin
林老师：今年的课题只有一句话——“用影像记录青川高中”。照片、文字笔记、手账拼贴都算，周五上午结业式做展示。

# exp:lin_smile who:lin
林老师：年级已经打乱分完组了。按桌上贴的小组号就座，先花十分钟互相认识，选出组长和记录员。器材室的登记表十点前交给我。

# char_out:lin
# wait:0.4

（教室里顿时嗡嗡热闹起来。你拎着书包找到靠窗的“07 组”桌子，顺手把研学身份卡反扣在桌角，刚坐稳，旁边椅子就被人哗啦一声拉开。）

# char:xiaoman pos:left in:walk
# exp:xm_grin # motion:xm_pat who:xiaoman
陈小满：{YOU_NAME}！本组长已经提前踩过点了，靠窗黄金席位，吹海风绝佳！

# exp:xm_smug who:xiaoman
陈小满：二班那个陆远发消息说拔完智齿脸肿得像仓鼠，今天上午请假，下午直接去后勤领道具。所以咱们先开个三人碰头会——

# exp:xm_shock # motion:xm_lean_in who:xiaoman
陈小满：嘘，人来了人来了！

# sfx:footsteps
# bgm:daily layer:1 fade:0.8
# char:jiangyu pos:right in:walk
# exp:calm # motion:idle_window who:jiangyu
# wait:0.5

（走廊那头的晨光被一道清瘦的身影切开。{JY_TA}背着深色帆布包，颈间挂着一台金属边微微磨白的旧拍立得，脚步很轻，在长桌另一侧站定。）
（不知是不是错觉，{JY_TA}推门进来的一瞬间，视线几乎没有在教室里找桌号，而是径直落在了靠窗的 07 组——准确地说，落在了你这边。）

# exp:xm_grin # motion:xm_wave who:xiaoman
陈小满：嗨嗨！这边这边！你是四班的江屿吧？我叫陈小满，三班的，暂时自封本组组长，请多多关照！

# exp:calm # motion:nod who:jiangyu
江屿：……嗯。你好，陈小满。

# exp:xm_smug who:xiaoman
陈小满：哇，居然连我名字都提前记好了，真靠谱！行，那咱们速战速决，互相介绍一下擅长什么吧——你先来？

# bgm:heartbeat layer:1 fade:1.5
# char_out:xiaoman
# char:jiangyu pos:center in:fade
# exp:calm # motion:idle_breath who:jiangyu
# wait:0.4

// 教学提示：首次开启回应环 UI
# hint:【情绪时机】当关键词发光时，点击或向指定方向拖动右下角回应环（↑追问 / ↓倾听 / ←玩笑 / →靠近 / 点击共鸣）。

（江屿抬起眼看过来。{skin == "A":清晨的光斜斜落在他微垂的眉睫上，指尖轻轻搭着胸前的相机挂绳。|清晨的光斜斜落在她别在耳后的黑发上，指尖轻轻搭着胸前的相机挂绳。}）

// ---------- 锚点 D1-AN1（正确手势：up 追问） ----------
# sfx:anchor_glow
# anchor:拍照 type:up node:D1-AN1
# exp:calm # motion:look_at who:jiangyu
江屿：我叫江屿，四班的。喜欢拍照——

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:surprised # motion:think who:jiangyu
    江屿：……你反应很快。嗯，算不上专业，只是平时放学没事会到处拍拍。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile # motion:nod who:jiangyu
    江屿：对，带了相机来，正好适合这次研学课题。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused # motion:awkward_smile who:jiangyu
    江屿：……嗯？是我说得太小声了吗？
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:surprised # motion:interrupted who:jiangyu
    江屿：啊——抱歉，我继续说完。
- "miss":
    # wait:0.35
}

// ---------- 锚点 D1-AN2（正确手势：tap 共鸣） ----------
# sfx:anchor_glow
# anchor:日落 type:tap node:D1-AN2
# exp:calm # motion:idle_window who:jiangyu
江屿：……尤其是日落。

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:smile # motion:look_at who:jiangyu
    江屿：……你也喜欢看日落吗。青川的傍晚，海风把云吹散的时候，颜色很好看。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile # motion:nod who:jiangyu
    江屿：嗯，总觉得傍晚的光，比中午柔和一点。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:pout # motion:awkward_smile who:jiangyu
    江屿：……听起来很老套吧。我也觉得。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered # motion:interrupted who:jiangyu
    江屿：……嗯，没什么，只是随口一提。
- "miss":
    # wait:0.35
}

// ---------- 锚点 D1-AN3（正确手势：down 倾听） ----------
# sfx:anchor_glow
# anchor:一学期 type:down node:D1-AN3
# exp:sad # motion:shy_down who:jiangyu
江屿：我只在这里待一学期，请多指教。

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:smile # motion:look_at who:jiangyu
    江屿：……嗯。听你这样安安静静点头，好像也没那么容易紧张了。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:calm # motion:nod who:jiangyu
    江屿：谢谢。剩下的这一周，麻烦你们了。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad # motion:awkward_smile who:jiangyu
    江屿：……哈，听起来是挺短的，连记住全班名字都来不及。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:confused # motion:interrupted who:jiangyu
    江屿：我还没说完……不过，大概意思就是这样。
- "miss":
    # wait:0.35
}

// ---------- 没看名牌叫出你的名字 + D1-C01 ----------
# wait:0.5
# exp:calm # motion:look_at who:jiangyu

（说完那句“请多指教”，江屿并没有移开目光。）
（你的研学身份卡还反扣在桌角，连边角都压在手册下面，字面朝下，根本看不见任何字。）
（可江屿压根没有往桌上瞥一眼，只是极自然地看着你，声音轻得像怕惊动什么。）

# exp:smile # motion:idle_breath who:jiangyu
江屿：……{YOU_NAME}。这周，请多关照。

# wait:0.4
（空气忽然安静了一瞬。）
（你下意识低头看了一眼桌角——身份卡明明还是背面朝上扣着的。）

// 节点 D1-C01：倒计时 8 秒，无迟疑选项
# timer:8 node:D1-C01
* [你怎么知道我的名字？]
    ~ A += 2
    # exp:flustered # motion:surprise_back who:jiangyu
    江屿：啊——
    # exp:shy # motion:look_away who:jiangyu
    江屿：……那个，名单。分组名单贴在公告栏上，我刚才路过看了一眼。
    （可公告栏上只有名字和班级，并没有贴照片啊。）
    # exp:calm # motion:shy_down who:jiangyu
    江屿：……再加上，平时在图书馆见过你值日。
* [（微笑点头）]
    ~ A += 1
    # exp:surprised # motion:look_at who:jiangyu
    （江屿微微怔了一下，大概没料到你没有立刻追问，耳尖泛起极淡的一点红。）
    # exp:smile # motion:nod who:jiangyu
    江屿：……嗯。请多关照，{YOU_NAME}。
    （{JY_TA}垂下眼整理相机挂绳，嘴角却像松了口气似的轻轻弯了一点。）
* [小满跟你说的？]
    ~ A += 1
    # char:xiaoman pos:left in:fade
    # exp:xm_shock # motion:xm_head_hold who:xiaoman
    陈小满：喂喂喂！！冤枉啊！！本组长嘴是碎了点，但我今早连江屿青柠好友都没加上好吗！！
    # exp:xm_pout # motion:xm_lean_in who:xiaoman
    陈小满：我刚才光顾着自我介绍了，根本还没来得及介绍你呢！
    # exp:flustered # motion:look_away who:jiangyu
    江屿：……不是陈小满说的。我、我在图书馆值日表上见过你的名字。
* [（沉默）] #silence
    # exp:flustered # motion:hesitate_fingers who:jiangyu
    （你没急着接话，只看了看反扣在桌上的名牌，又抬头看向江屿。）
    # exp:shy # motion:shy_down who:jiangyu
    江屿：……抱歉，有点唐突。
    江屿：在图书馆见过很多次，不小心就把名字记住了。

// ---------- 小满起哄与搞笑收场 ----------
- # bgm:xiaoman layer:2 fade:0.6
# char:jiangyu pos:right in:fade
# char:xiaoman pos:left in:fade
# exp:xm_smug # motion:xm_lean_in who:xiaoman

陈小满：等等等等——我怎么闻到了一股不寻常的味道！
# exp:xm_grin # motion:xm_pat who:xiaoman
陈小满：喂 {YOU_NAME}，那个江屿怎么像是早就认识你一样？你俩是不是背着我偷偷在图书馆建了什么地下秘密结社？

# exp:flustered # motion:look_away who:jiangyu
江屿：……没有。真的只是每次去图书馆，正好看见{YOU_NAME}在整理书架。

# exp:xm_smug # motion:xm_laugh who:xiaoman
陈小满：哦——“每次”！重点词抓取成功！那岂不是说你观察人家一个学期了？

# exp:shy # motion:shy_down who:jiangyu
江屿：……我只是坐 7 号座位。书架就在旁边。

（江屿的声音越来越小，手指又下意识搭上了相机边角。可不知为什么，你仔细一想，图书馆的值日表平时只贴在管理员柜台内侧，上面甚至只写着“高二（3）班图书委员”，根本没写你的名字。）

# sfx:chalk
# bgm:daily layer:1 fade:0.8
# char:lin pos:center in:fade
# exp:lin_calm who:lin

林老师：07 组，组长，笑声盖过隔壁 06 组了。十分钟到了，来领器材登记表和采风路线图。

# exp:xm_shock # motion:xm_head_hold who:xiaoman
陈小满：遵命林姐！不对，林老师！！我这就去领！！

# char_out:xiaoman
# char_out:lin
# wait:0.4
# char:jiangyu pos:center in:fade
# exp:calm # motion:look_at who:jiangyu

（小满一阵风似的冲向讲台。教室里又恢复了人声嘈杂的背景音，唯独靠窗这一小块安静得有些奇妙。）

江屿：……抱歉，刚见面就显得很奇怪。
江屿：下午我还要去四班收一下借用的反光板，研学分工表我今晚整理好发给你——可以加一下青柠吗？

# exp:smile # motion:nod who:jiangyu
江屿：嗯，那放学后见。……或者，明天见。

# char_out:jiangyu
# wait:0.5

（江屿说完这句，似乎顿了一下，又飞快补了后半句，然后转身去帮小满搬器材登记箱了。）
（你把桌角那张反扣的身份卡翻过来戴好，心里那点莫名的违和感，像夏风吹皱的窗帘角，怎么都抚不平。）

# bgm:stop fade:1.5
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day1_library_duty

=== day1_library_duty ===
# bg:library time:afternoon trans:fade
# amb:library_quiet vol:0.45
# amb:cicada vol:0.15
# bgm:daily layer:1 fade:1.5
# wait:0.6

（下午四点半，教学楼里的人走得差不多了。图书馆拉了一半百叶窗，长桌上一条条斜着铺满橘黄色的光。）
（你推着还书小车，把三排文学类的书一本本插回书脊空隙里。）

# sfx:footsteps
# char:zhou pos:right in:walk
# exp:zh_calm # motion:zh_glasses who:zhou
# wait:0.4

老周：哟，{YOU_NAME}，今天也值班哪？

（管理员老周端着那只泡满红枸杞的玻璃保温杯，慢悠悠晃了过来，推了推滑到鼻梁尖的老花镜。）

# exp:zh_smile # motion:zh_smile who:zhou
老周：你们研学周不是挺忙的么，还惦记着来归位，比我当年带过的那帮皮猴子省心多了。

// 纯演出小选择（无数值），丰富老周对话
* [习惯了，反正离回家顺路。]
    # exp:zh_smile # motion:zh_glasses who:zhou
    老周：好孩子。老话说“书卷多情似故人”，书架整理齐整了，屋里待着都清静。
* [今天来借书的人多吗？]
    # exp:zh_calm # motion:zh_recall who:zhou
    老周：没几个，期末刚考完，小年轻们都撒欢去了。

- # exp:zh_reminisce # motion:zh_glasses who:zhou
老周：不过靠窗 7 号座位那个挂着老相机的孩子，倒是刚走没一会儿。

（你插书的手顿了一下。）

# exp:zh_calm who:zhou
老周：一整个学期了，次次来都认准 7 号座，也不借几本书，就对着窗外发会儿呆、在本子上写写画画。{skin == "A":小伙子安静得像根竹竿。|小姑娘安静得像一片影子。}

# exp:zh_smile # motion:zh_smile who:zhou
老周：行了，我去后屋烧壶热水。7 号座那边刚才好像落了块橡皮还是什么，你顺手瞄一眼，关窗的时候别夹着手指头。

# char_out:zhou
# sfx:footsteps
# wait:0.5

（老周背着手慢吞吞踱回管理员室去了。整个阅览室彻底安静下来，只听见吊扇在头顶懒洋洋转动的风声。）

# bgm:stop fade:1.2
# sfx:footsteps
# bg:library_seat7 trans:fade
# amb:library_quiet vol:0.5
# wait:0.6

（靠窗的 7 号座位沐浴在斜阳里，桌面干净得一尘不染。你弯下腰，顺手往抽屉深处摸了一下——）
（指尖碰到的不是橡皮，而是一本封面微凉的浅灰布面笔记本。）

# bgm:seat7 layer:2 fade:1.5
# sfx:paper_slide
# wait:0.4

（没有名字，没有班级，也没有贴图书馆的条形码。不像随手遗落的草稿本，更像是特意放在抽屉正中央的。）
（犹豫了两秒，你还是翻开了第一页。）

# diary:open page:1
# sfx:page_flip
# wait:0.8

// 展示江屿的开篇信
（第一页纸上，是极其工整、带着一点清瘦锋芒的黑笔字迹——）

“如果当面说不出来，至少写下来。
——给坐在这里的你”

（字迹底下没有落款。就在你盯着那句话出神的时候，夹在第一页和第二页缝隙里的一角硬质白边滑了出来。）

// ---------- 节点 D1-CL1：拖出照片（线索 1：周三的便利店） ----------
# hint:书页间似乎夹着一张照片。试着按住露出的白边，把它拖出来看看。
# diary_drag:photo_02 node:D1-CL1

* [（按住白边，把拍立得照片从书页里拖出来）]
    # sfx:paper_slide
    # fx:polaroid_develop
    # wait:0.6
    # clue:clue_konbini
    # photo:02
    # sfx:clue_get
    ~ clue_konbini = true
    ~ C += 1

    （一张已经完全显影的拍立得照片滑落到桌面上。）
    （你低头看清画面的那一刻，呼吸猛地停了半拍——）
    （冷白色的便利店灯光，背景里摆着暖橙色的关东煮和饭团热食柜。镜头里并肩站着两个人：一个是有点拘谨却轻轻弯着嘴角的江屿，另一个……竟然是你自己。）
    （可是，你根本从来没有和江屿一起去过便利店！）
    （更让你脊背发凉的，是照片白边右下角那行极细的黑笔手写日期——）
    （“7.9 周三 21:30”。）
    （你下意识抬眼看向图书馆墙上的电子日历。红色的数字清清楚楚亮着：**7 月 7 日，星期一**。）

    （……后天的照片？谁用修图软件做的恶作剧吗？可这明明是一次成像的拍立得相纸，边角还有被手指攥皱过的一点折痕。）
    （你把照片翻过去看，背面一片空白，只隐约有一点相纸放久了的味道。）
    （小心翼翼地把照片收进自己的书包夹层——无论如何，这件事总得弄清楚。）

* [（别人夹在书里的私人物品，先不碰为好）]
    # wait:0.4
    （你克制住好奇心，没有去抽那截露出来的照片白边，只是把它轻轻推回书页缝隙里。）

// ---------- 节点 D1-DI1：写日记 1（必写教学） ----------
- # wait:0.5
（目光重新落回第一页那行工整的字——“如果当面说不出来，至少写下来。——给坐在这里的你”。）
（桌上正好放着一支黑色中性笔，笔帽还没扣紧。莫名地，你觉得写下这行字的人，此刻正隔着一段看不见的距离，安静地等着有人回应。）

# hint:【交换日记】把下方的词句碎片拖入空格，拼出你的第一篇回信。你的语气会决定对方明天怎么回复你。
# diary:write page:1
// 前端交互完成拼句，自动统计主要语气写入 diaryTone1（"honest" | "probe" | "joke" | "avoid"）
// 并记录 diary1 = true, diaryCount += 1
# sfx:pen_write
# wait:1.0

~ diary1 = true
~ diaryCount += 1

{ diaryTone1:
- "honest":
    ~ A += 3
    （笔尖落得很稳。写完最后一笔，你看着纸上直白得不像平时的句子，忽然觉得对着陌生人反而更容易说真话。）
- "probe":
    ~ S += 2
    （你在句尾轻轻点了一个问号。墨迹未干，纸面像抛出去的一颗试探水深的小石子。）
- "joke":
    ~ A += 2
    （你忍不住弯着嘴角写完最后一个字。如果对方真的是个很认真的人，明天看到大概会愣一下吧。）
- "avoid":
    （你写得很克制，字迹收在格线以内，既算礼貌回应，也留出了刚好可以退后的距离。）
}

# sfx:page_flip
# diary:close
# wait:0.5

（等墨水彻底干透，你把笔记本轻轻合上，原样放回 7 号座位的抽屉深处。）
（离开图书馆前，你回头看了一眼靠窗的桌椅。斜阳已经沉到窗框以下，7 号座位安安静静地浸在淡紫色的余晖里。）

# bgm:stop fade:1.5
# amb:library_quiet vol:0.0
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day1_night_chat

=== day1_night_chat ===
# bg:bedroom time:night trans:fade
# amb:night_room vol:0.4
# bgm:night2312 layer:1 fade:2.0
# wait:0.8

（晚上十点四十，窗外偶尔驶过一两辆末班车，台灯在书桌上铺开一小片暖黄。）
（手机在枕边轻轻震了一下，亮起一条好友申请通知。）

# sfx:msg_jiangyu
# wait:0.4

（申请人头像是灰蓝色的海面一角，拍得有点虚焦，昵称只有一个字：“屿”。）
（来源：高二夏季研学 07 组群聊。验证消息简短得像一封电报——“我是江屿。”）

# phone:open app:chat with:jiangyu
# sfx:ui_open
# wait:0.5

* [（通过好友申请）]
    # sfx:ui_click
    （你通过了江屿的好友验证，现在可以开始聊天了。）

# wait:0.8

// 演出细节：江屿“对方正在输入…”断断续续三次，模拟线上紧张感
# typing_status from:jiangyu duration:2.2
# wait:0.9
# typing_status from:jiangyu duration:1.8
# wait:0.7
# msg from:jiangyu typing:2.5 delay:0.3
# sfx:msg_jiangyu
江屿：还没睡吗。研学分工表我整理好了，发到群里了。

# msg from:jiangyu typing:2.0 delay:0.8
# sfx:msg_jiangyu
江屿：明天上午十点在三楼走廊集合外拍，林老师说别忘带手账本。

// ---------- 节点 D1-PH1：立即回复 vs 等一会儿再回 ----------
# hint:【回复时机】你可以马上回复对方，也可以先“等一会儿”再回。对方会察觉你回复的快慢。
# phone_timing node:D1-PH1

* [（立即回复）]
    ~ A += 1
    ~ d1_ph1_fast = true
    # chips:还没睡/收到啦/辛苦你了/效率好高/谢谢江屿
    // 玩家拼出 2~3 个词块发送
    # sfx:msg_send
    {YOU_NAME}：{chat_sent}

    # wait:0.5
    // 几乎秒回，表现江屿其实一直捧着手机守在界面前
    # msg from:jiangyu typing:1.6 delay:0.4
    # sfx:msg_jiangyu
    江屿：……你回得好快。

    # msg from:jiangyu typing:2.2 delay:0.7
    # sfx:msg_jiangyu
    江屿：不辛苦。本来也就没什么事做。

* [（等一会儿再回 → 时钟快进至 22:53）]
    ~ d1_ph1_fast = false
    # wait:0.8
    // UI 顶栏时钟翻滚 22:40 -> 22:53
    # clock_jump:22:53
    # wait:0.6
    # chips:刚看到/收到/辛苦了/明天见/谢谢
    # sfx:msg_send
    {YOU_NAME}：{chat_sent}

    # wait:1.2
    # msg from:jiangyu typing:2.4 delay:0.8
    # sfx:msg_jiangyu
    江屿：嗯，没关系。这个点发消息，吵到你准备休息了吧。

// ---------- 过渡铺垫：有害沉默 D1-K1 ----------
- # wait:0.9
# typing_status from:jiangyu duration:3.0
# wait:1.2
# typing_status from:jiangyu duration:2.6
# wait:0.6

（顶栏的“对方正在输入…”亮了又灭，灭了又亮。你能想象屏幕那头，{JY_TA}大概正握着手机，删掉了好几遍开头。）

# msg from:jiangyu typing:3.2 delay:0.4
# sfx:msg_jiangyu
江屿：那个……

# msg from:jiangyu typing:2.8 delay:0.6
# sfx:msg_jiangyu
江屿：今天……叫你名字的时候，吓到你了吗？

// 铺垫清晰提示：发完后“正在输入”消失，对方保持在线，明确在等待你的答复（有害沉默）
# wait:0.5
# hint:选项倒计时开始。等一等，也许会浮现更贴近心意的话——但对方此刻正在等你回答。
# sfx:silence_tick
# fx:vignette

// ---------- 节点 D1-K1：倒计时 10 秒，5 秒出现迟疑选项（有害沉默） ----------
# timer:10 hesitate:5 node:D1-K1
* [有一点，不过没关系。]
    ~ A += 3
    # sfx:msg_send
    {YOU_NAME}：有一点，不过没关系。
    # wait:0.8
    # msg from:jiangyu typing:2.2 delay:0.5
    # sfx:msg_jiangyu
    江屿：……那就好。
    # msg from:jiangyu typing:2.6 delay:0.7
    # sfx:msg_jiangyu
    江屿：我平时不太会跟刚认识的人打招呼，总把握不好分寸。谢谢你没介意。
    # msg from:jiangyu typing:1.5 delay:0.8
    # sfx:msg_jiangyu
    江屿：晚安，{YOU_NAME}。

* [你是不是以前就认识我？]
    ~ A += 1
    ~ S += 2
    # sfx:msg_send
    {YOU_NAME}：你是不是以前就认识我？
    # wait:1.0
    // 明显慌乱的卡顿
    # typing_status from:jiangyu duration:3.5
    # wait:0.8
    # msg from:jiangyu typing:2.5 delay:0.4
    # sfx:msg_jiangyu
    江屿：……不算“以前”吧。
    # msg from:jiangyu typing:3.0 delay:0.7
    # sfx:msg_jiangyu
    江屿：开学没多久的时候，你在图书馆帮我找过一本放在最顶层的摄影集。你可能早忘了。
    （……开学那天？图书馆顶层？脑海里确实晃过一点模糊的影子，可那时{JY_TA}连名字也没说啊。）
    # msg from:jiangyu typing:1.8 delay:0.8
    # sfx:msg_jiangyu
    江屿：太晚了，不打扰你了。晚安，{YOU_NAME}。

* [其实……有点开心。] #late
    ~ A += 5
    # sfx:msg_send
    {YOU_NAME}：其实……有点开心。
    # wait:1.4
    // 长停顿 + 极轻的慌张失手演出
    # typing_status from:jiangyu duration:4.0
    # wait:1.0
    # msg from:jiangyu typing:1.2 delay:0.3
    # sfx:msg_jiangyu
    江屿：。
    # recall:1.2
    # sfx:msg_recall
    （江屿撤回了一条消息）
    # wait:0.6
    # msg from:jiangyu typing:2.8 delay:0.5
    # sfx:msg_jiangyu
    江屿：手滑了。……听到你这么说，我也挺高兴的。
    # msg from:jiangyu typing:2.0 delay:0.8
    # sfx:msg_jiangyu
    江屿：早点睡吧。明天见，{YOU_NAME}。

* [（已读不回，放下手机）] #silence
    ~ A -= 3
    # wait:1.2
    （屏幕右下角安静地亮着“已读”两个小字。你没有打字，只是盯着那行问句看完了倒计时。）
    # clock_jump:22:58
    # wait:1.0
    // 过了好几分钟，江屿才小心翼翼发来收场的话，失落感拉满
    # typing_status from:jiangyu duration:2.5
    # wait:0.8
    # msg from:jiangyu typing:2.2 delay:0.5
    # sfx:msg_jiangyu
    江屿：……果然还是太冒昧了吧。抱歉。
    # msg from:jiangyu typing:1.8 delay:0.9
    # sfx:msg_jiangyu
    江屿：早点睡吧。晚安。

- # wait:1.0
# phone:close
# sfx:ui_close
# bgm:stop fade:2.0
# wait:0.6

（你关掉台灯。卧室瞬间暗下来，只有窗帘外路灯的微光映在天花板上。）
{ clue_konbini:
    （枕边书包夹层里，那张写着“周三 21:30”的便利店拍立得安静地躺着。今天才周一，可不知怎么，你总觉得这一周才刚刚露出冰山一角。）
- else:
    （脑海里反复回响着图书馆 7 号座位里那行工整的字，还有江屿叫出你名字时，那双太过熟悉的眼睛。）
}

# fx:fade_black
# bg:black trans:fade
# wait:1.0

-> day2_morning_phone

=== day2_morning_phone ===
# chapter:d2 title:周二 · 天台与拍立得
# fx:chapter_card
# wait:1.5

# bg:bedroom time:morning trans:fade
# amb:cicada vol:0.3
# amb:wind vol:0.2
# bgm:daily layer:1 fade:1.2
# wait:0.6

（周二早晨七点半，太阳比昨天更亮。窗外的天空蓝得连一片像样的云都没有。）
（书桌上的手机先亮起一条青川气象推送：“今日晴，24~31℃，未来三日维持晴好天气”。紧接着，「青柠」图标跳出了小满的新消息红点。）

# sfx:msg_xiaoman
# phone:open app:chat with:xiaoman
# sfx:ui_open
# wait:0.4

# msg from:xiaoman typing:1.0 delay:0.3
# sfx:msg_xiaoman
陈小满：早安早安！！昨天晚上你看群文件了吗？！

# msg from:xiaoman typing:1.4 delay:0.5
# sfx:msg_xiaoman
陈小满：江屿发的那份《07组研学外拍路线与光线时间表》简直不是高中生能排出来的！！

# msg from:xiaoman typing:1.6 delay:0.6
# sfx:msg_xiaoman
陈小满：连“上午十点三楼走廊侧逆光最佳”、“中午十二点二十天台风速较小”都标得清清楚楚，这人是不是背着咱们偷偷修仙了？

# msg from:xiaoman typing:1.1 delay:0.5
# sfx:msg_xiaoman
陈小满：对了天气预报说这周天天大晴天，晒死个人，记得带冰水！十点走廊见！

// 纯演出词块互动（无数值）
# chips:早安/看到了/确实很细心/别忘带手账本/帮我带冰红茶
# sfx:msg_send
{YOU_NAME}：{chat_sent}

{ chat_tag:
- "tea":
    # msg from:xiaoman typing:1.2 delay:0.4
    # sfx:msg_xiaoman
    陈小满：就知道你要薅组长羊毛！！行吧，小卖部冰柜最底层的给你抢一瓶！
- else:
    # msg from:xiaoman typing:1.3 delay:0.5
    # sfx:msg_xiaoman
    陈小满：收到收到！对了，我刚发了条朋友圈，记得给我点赞啊，顺便看看江屿朋友圈——我昨晚翻到最底，空得像沙漠！
}

// 朋友圈可选彩蛋（纯演出，无数值）
* [（顺手切去「朋友圈」看一眼）]
    # phone:open app:moments with:all
    # sfx:ui_click
    # wait:0.5
    （朋友圈顶部是陈小满五分钟前发的九宫格早餐豆浆油条，配文：“大晴天！冲刺青川最佳摄影组！”）
    （往下翻了翻，江屿的头像只出现过一次——是三个月前发的一张纯风景照：傍晚空荡荡的旧钟楼栏杆，没有配文字，连定位也没开。）
    # wait:0.6
* [（时间不早了，直接收起手机出门）]
    # wait:0.3

- # phone:close
# sfx:ui_close
# bgm:stop fade:1.0
# fx:fade_black
# bg:black trans:fade
# wait:0.6

-> day2_corridor_photowalk

=== day2_corridor_photowalk ===
# bg:corridor time:day trans:fade
# amb:cicada vol:0.3
# amb:playground vol:0.25
# bgm:daily layer:2 fade:1.2
# wait:0.5

（上午十点，三楼东侧走廊洒满明亮的斜阳。研学小组们三三两两靠在走廊栏杆边，林老师抱着文件夹站在最前面做外拍前说明。）

# char:lin pos:center in:fade
# exp:lin_calm who:lin

林老师：外拍有两个硬性要求。第一，不许进正在批改试卷的教研室区域，不要影响其他老师办公。

林老师：第二，构图记录必须配合现场光线笔记，不要随便拿手机咔嚓两张应付交差。尤其是站在前排的几位同学，把注意力放在光影变化上——

（你站在靠窗第二排，正低头在手账本上记要点。江屿站在你斜前方半步，指尖虚托着旧拍立得的机身，微微偏头望着走廊尽头的百叶窗光影。）
（就在这时，你校服口袋里的手机突然猛地连震了两下——）

# sfx:phone_vibrate
# wait:0.3
# sfx:phone_vibrate
# wait:0.2

（屏幕透过薄薄的布料闪了一下微光，备注名隐约透出“陈小满”三个字。林老师的声音还在前方两米处清晰地回荡着。）

// ---------- 节点 D2-PH0：上课时手机震动事件 1（无数值） ----------
# hint:【课堂手机震动】手机收到新消息。要趁老师不注意偷看一眼，还是先忍住不看？（本事件无数值变化）
# timer:7 node:D2-PH0

* [（低头趁空档偷看一眼手机）]
    ~ d2_ph0_caught = true
    # phone:open app:chat with:xiaoman
    # sfx:ui_open
    # wait:0.3
    # msg from:xiaoman typing:0 delay:0.1
    # sfx:msg_xiaoman
    陈小满：紧急战报！！林姐今天气场两米八，方圆五米内谁掏手机谁写双倍观察笔记！！
    # msg from:xiaoman typing:0 delay:0.3
    # sfx:msg_xiaoman
    陈小满：[表情包：小满瑟瑟发抖]
    # msg from:xiaoman typing:0 delay:0.4
    # sfx:msg_xiaoman
    陈小满：以及重大发现：江屿刚才借着看光影，偷瞄了你三眼！！信我！！

    （你嘴角刚忍不住抽动了一下，突然察觉头顶的阳光被人整片挡住了。）
    （周围原本窸窸窣窣的说话声，在半秒内死一般安静下来。）

    # phone:close
    # sfx:ui_close
    # bgm:xiaoman layer:2 fade:0.4
    # fx:shake
    # exp:lin_smile who:lin

    林老师：{YOU_NAME}。

    （林老师推了推腕表，面色平静，嘴角甚至带着一丝极其标准、极其危险的职业微笑。）

    # exp:lin_calm who:lin
    林老师：既然这么迫不及待用手机研究画面构图，那这层东侧走廊从十点到十点半的光斑移动记录，你写双倍，下午交给我。

    （你僵硬地点了点头。林老师的目光像探照灯一样，精准越过你的肩膀，钉在后排正蹲下去假装系鞋带的陈小满身上。）

    # char:xiaoman pos:left in:fade
    # exp:xm_shock # motion:xm_head_hold who:xiaoman
    林老师：还有后排那位陈小满同学，你的鞋带已经系成死结了。帮{YOU_NAME}一起画走廊采光平面图，比例尺标清楚。

    陈小满：啊？！林老师我冤枉——我只是在观察地砖反光！！

    # exp:lin_smile who:lin
    林老师：嗯，那地砖反光也一并画进去。解散，各组按路线开始采风。

    # char_out:lin
    # wait:0.4
    # exp:xm_cry # motion:xm_head_hold who:xiaoman
    陈小满：完了完了，我的一世英名……{YOU_NAME}对不起，我那条“谁掏手机谁写双倍”居然成了精准预言！！

    # char:jiangyu pos:right in:fade
    # exp:smile # motion:laugh_soft who:jiangyu
    （站在旁边的江屿一直极力维持着冷静的表情，可听见小满惨叫的那一刻，肩膀还是轻轻抖了一下，发出一声很轻的笑。）

    江屿：……噗。

    # exp:xm_pout # motion:xm_lean_in who:xiaoman
    陈小满：喂！江屿同学你居然幸灾乐祸！

    # exp:calm # motion:hand_over who:jiangyu
    （江屿立刻敛起笑意，从自己的文件夹里抽出一张已经打好草稿网格的硫酸纸，轻轻递到你面前。）

    江屿：……给。刚才我顺手画了一半走廊窗框的比例线，省得你从头量。

    （你接过那张工整得像建筑图纸一样的网格纸，惊讶地抬头看{JY_TA}——{JY_TA}却已经移开视线，耳尖有一点点发红。）

    # exp:xm_shock who:xiaoman
    陈小满：等等，我的那份呢？！
    # exp:calm # motion:look_away who:jiangyu
    江屿：……组长不是说要重点观察地砖反光么。加油。

* [（忍住不看，认真记完笔记）]
    ~ d2_ph0_caught = false
    # wait:0.4
    （你稳住手没有伸进口袋，目不斜视地在手账本上把“走廊侧逆光”工工整整抄了下来。）
    （林老师的视线从你这边扫过，微微点了点头。）

    # exp:lin_smile who:lin
    林老师：不错，07 组很专注。好了，解散，各组按路线开始采风，注意安全，中午回教室汇总。

    # char_out:lin
    # wait:0.4
    # char:xiaoman pos:left in:walk
    # exp:xm_pout # motion:xm_pat who:xiaoman

    陈小满：喂！{YOU_NAME}，你居然真的忍住没看手机啊？！

    # phone:open app:chat with:xiaoman
    # sfx:ui_open
    # msg from:xiaoman typing:0 delay:0.1
    陈小满：紧急战报！！林姐今天气场两米八，方圆五米内谁掏手机谁写双倍观察笔记！！
    # msg from:xiaoman typing:0 delay:0.2
    陈小满：以及重大发现：江屿刚才借着看光影，偷瞄了你三眼！！信我！！
    # wait:1.0
    # phone:close
    # sfx:ui_close

    # exp:xm_grin # motion:xm_laugh who:xiaoman
    陈小满：算你躲过一劫！林姐刚眼神扫过来那一下，我都差点把鞋带系成死结装死！

    # char:jiangyu pos:right in:walk
    # exp:calm # motion:look_at who:jiangyu
    江屿：……我只是在看窗台上的反光角度。没有偷瞄。

    # exp:xm_smug # motion:xm_lean_in who:xiaoman
    陈小满：哟，不打自招啦？你离那么远怎么听见我发了什么的！

    # exp:flustered # motion:look_away who:jiangyu
    江屿：……你刚才自己念出来的。

// ---------- 两分支合流 ----------
- # bgm:daily layer:1 fade:0.8
# exp:xm_shock who:xiaoman
# sfx:msg_group

陈小满：啊！陆远在群里喊我了，说他拔完智齿刚返校，在器材室领了三脚架一个人扛不动——本组长先去楼下救场！

# exp:xm_grin # motion:xm_wave who:xiaoman
陈小满：走廊和操场交给我和陆远，教学楼高层的风景就拜托你们俩啦！中午食堂见——别把我那份糖醋排骨抢光！

# char_out:xiaoman
# sfx:footsteps
# wait:0.5

# char:jiangyu pos:center in:fade
# exp:calm # motion:idle_breath who:jiangyu
江屿：……那上午先分开拍吧。我把四楼东侧的窗影拍完，中午……可能去天台看看光线。

（{JY_TA}说完，像是犹豫了一秒，又轻声补了一句。）

# exp:calm # motion:look_away who:jiangyu
江屿：如果你中午有空的话，天台风挺舒服的。

# char_out:jiangyu
# bgm:stop fade:1.2
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day2_rooftop_encounter

=== day2_rooftop_encounter ===
# bg:rooftop time:noon trans:fade
# amb:rooftop_wind vol:0.45
# amb:cicada vol:0.2
# wait:0.7

（推开通往顶楼那扇略微生锈的铁门，带着海盐味道的热风立刻迎面扑了过来。）
（青川高中最老的一栋教学楼顶上，矗立着一座早已停走多年的白色钟楼。褪了漆的黑色大指针一动不动，永远停在五点四十七分的位置上。）
（围栏边站着一个熟悉的身影。）

# bgm:heartbeat layer:1 fade:2.0
# char:jiangyu pos:center in:fade
# exp:calm # motion:camera_raise who:jiangyu
# wait:0.6

（正午的阳光白得晃眼。江屿背对着钟楼阴影，正缓缓举起那台银黑色的旧拍立得，对准头顶缓缓飘过的积云。）
（{JY_TA}的食指轻轻搭在金属快门键上，停留了足足五六秒——却始终没有按下去。）
（直到铁门合拢发出一声轻响，江屿才微微一怔，放下了相机，转过身来。）

# exp:surprised # motion:turn_back who:jiangyu
江屿：……{YOU_NAME}？

# exp:smile # motion:idle_breath who:jiangyu
江屿：真的上来了啊。我以为你会跟陈小满去食堂抢排骨。

// 纯演出轻互动（无数值），拉近氛围
* [刚才小满把我那份留好了，顺路来拍天台的云。]
    # exp:smile # motion:nod who:jiangyu
    江屿：嗯，今天中午的云确实很好看。
* [刚才看你举了半天，怎么没按快门？]
    # exp:flustered # motion:look_away who:jiangyu
    江屿：……没什么。只是习惯先看看取景框里的样子。

- { d2_ph0_caught:
    # exp:smile # motion:laugh_soft who:jiangyu
    江屿：对了，走廊的采光记录……下午如果画不完，可以找我借尺子。
}

# wait:0.5
（你走过去，与江屿并肩靠在微微发烫的铁栏杆旁。远处能看见青川海岸线泛着碎银似的光。）
（江屿低头摩挲着相机侧面磨出铜色的边角，海风吹起{skin == "A":他额前细碎的黑发|她耳侧细碎的黑发}。过了一会儿，{JY_TA}很轻地开了口。）

// ---------- 锚点 D2-AN1（正确手势：down 倾听） ----------
# sfx:anchor_glow
# anchor:外婆 type:down node:D2-AN1
# exp:calm # motion:look_away who:jiangyu
江屿：这台相机，是外婆留给我的。

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:smile # motion:look_at who:jiangyu
    江屿：……嗯。外婆以前也在青川高中念过书，比你我想象的还要久以前。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:calm # motion:nod who:jiangyu
    江屿：用了很多年，镜头边都有点掉漆了，不过还能用。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad # motion:awkward_smile who:jiangyu
    江屿：……没什么好笑的。老物件而已。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:surprised # motion:interrupted who:jiangyu
    江屿：……嗯？我还没说完呢。
- "miss":
    # wait:0.35
}

// ---------- 锚点 D2-AN2（正确手势：tap 共鸣） ----------
# sfx:anchor_glow
# anchor:消失 type:tap node:D2-AN2
# exp:calm # motion:idle_window who:jiangyu
江屿：她说，拍下来的东西，就不会真的消失。

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:surprised # motion:look_at who:jiangyu
    江屿：……你也觉得是这样吗？好像只要定格在相纸上，那一秒就永远属于自己了一样。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile # motion:nod who:jiangyu
    江屿：嗯，小时候我也一直这么相信。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused # motion:awkward_smile who:jiangyu
    江屿：……大概确实有点太天真了吧。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered # motion:interrupted who:jiangyu
    江屿：抱歉，我讲这些是不是太闷了。
- "miss":
    # wait:0.35
}

// ---------- 锚点 D2-AN3（正确手势：tap 共鸣） ----------
# sfx:anchor_glow
# anchor:舍不得 type:tap node:D2-AN3
# exp:sad # motion:shy_down who:jiangyu
江屿：可我觉得，有些东西拍下来以后，反而更舍不得。

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:sad # motion:look_at who:jiangyu
    江屿：……对。就是那种，明明拿在手里了，却更清楚地知道它已经过去的感觉。你能懂啊。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile # motion:nod who:jiangyu
    江屿：……嗯，谢谢你没有觉得我矫情。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad # motion:awkward_smile who:jiangyu
    江屿：……算了，我自己也说不太清楚。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:sad # motion:interrupted who:jiangyu
    江屿：……没事。当我没说。
- "miss":
    # wait:0.35
}

// ---------- 锚点 D2-AN4（正确手势：up 追问） ----------
# sfx:anchor_glow
# anchor:重来 type:up node:D2-AN4
# exp:serious # motion:look_at who:jiangyu
江屿：你有没有过……特别想重来一次的时候？

{ last_judge:
- "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:surprised # motion:think who:jiangyu
    江屿：……你反过来问我吗？嗯……有过吧。多到快数不清了。
- "good":
    ~ S += 1
    # sfx:judge_good
    # exp:serious # motion:nod who:jiangyu
    江屿：比如没说出口的话，或者……走错了一步的下午。
- "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused # motion:awkward_smile who:jiangyu
    江屿：……哈哈，是啊，时间哪能重来呢。
- "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered # motion:interrupted who:jiangyu
    江屿：……咳，我只是随口打个比方。
- "miss":
    # wait:0.35
}

// ---------- 铺垫 + 沉默教学 + 节点 D2-K2（有益沉默） ----------
# wait:0.6
# exp:serious # motion:hesitate_fingers who:jiangyu
# bgm:heartbeat layer:1 fade:1.2

（说完那句话，江屿自己先停了下来。）
（{JY_TA}的指尖慢慢绞着相机挂绳，目光从远处的海面收回来，轻轻落在你脸上。那眼神并不像在催促一个答案，倒更像在风里轻轻抛出一根羽毛，落不落地都由你。）

江屿：……如果一周可以重来，你会做什么不一样的事？

# wait:0.4
# hint:【沉默也是选项】当对方自己先停下来时，不急着开口也许反而能陪在对方身边。倒计时结束不作答即为「沉默」。
# sfx:silence_tick
# fx:vignette

// 节点 D2-K2：倒计时 8 秒，4 秒出现迟疑选项（有益沉默）
// 导演说明：倒计时期间 BGM 逐层淡出，amb:rooftop_wind 逐渐清晰
# timer:8 hesitate:4 node:D2-K2
* [大概会……更认真吧。]
    ~ A += 3
    # exp:smile # motion:laugh_soft who:jiangyu
    江屿：认真啊……嗯，像你会说的话。
    # exp:calm # motion:look_away who:jiangyu
    江屿：不过，我觉得你现在就已经很认真了。比大多数人都认真。

* [你呢？你会吗？] #late
    ~ S += 5
    # exp:flustered # motion:surprise_back who:jiangyu
    江屿：我、我吗……
    （江屿明显僵了一瞬，握着相机的指节微微发白，仿佛被你轻描淡写的一句反问戳中了最深的秘密。）
    # exp:shy # motion:look_away who:jiangyu
    江屿：……如果真的能重来，我大概还是会选同一组吧。只是……希望别再像之前那样，什么都说不出口。
    （“像之前那样”？风声很大，你几乎以为自己听漏了字。）

* [（沉默，和江屿一起听了一会儿风声）] #silence
    ~ Q += 1
    ~ A += 1
    // 沉默契合视觉反馈：一片极淡的树叶随风飘过画面
    # fx:leaf_drift
    # wait:1.0
    （你没有急着打断这阵风，只是安静地站在栏杆旁，和{JY_TA}一起看着天边的云慢慢挪动了一小寸。）
    # exp:smile # motion:look_away who:jiangyu
    江屿：……
    # exp:smile # motion:look_at who:jiangyu
    江屿：嗯，这种问题确实不用马上回答。
    江屿：有时候，不用勉强挤出一句话，反而轻松很多。

// ---------- 节点 D2-VF1：透过取景框看（为终章取景铺垫） ----------
- # wait:0.6
# bgm:heartbeat layer:2 fade:1.5
# exp:calm # motion:hand_over who:jiangyu

（江屿把脖子上的挂绳取下来，双手托着那台微沉的旧拍立得，朝你递了过来。）

江屿：要看看吗？老式旁轴的取景框，和手机屏幕里看到的不太一样。

# exp:serious # motion:look_at who:jiangyu
江屿：……不过我把快门保护锁拨上了，别用力往下按。这台机子的老相纸很难买了，你就当望远镜看一眼。

（你接过相机。金属机身还带着一点江屿掌心的余温，凑近小小的玻璃取景窗时，世界一下子被裁成了一块略带复古暖色的方框。）

# hint:【取景视角】按住并拖动画面移动取景框，对准你想看的画面后点击确认。
# viewfinder:day2_rooftop node:D2-VF1

* [（将取景框缓缓移向天空，框住钟楼上方那团最亮的白云）]
    ~ d2_vf1_target = "cloud"
    # sfx:ui_click
    # fx:polaroid_develop
    # photo:03
    # wait:0.6

    （方框里的积云边缘亮得像镶了一圈金线，下方切进一点白色钟楼的尖顶，安静得像一张老电影截图。）
    # exp:smile # motion:look_at who:jiangyu
    江屿：……你构图比我稳多了。这朵云的形状，有点像游在海里的鱼。
    江屿：拿你手机照着刚才的角度拍一张吧，交研学作业肯定能拿高分。
    （你举起手机咔嚓定格下这片云，顺手存进了自己的研学相册里。）

* [（把取景框悄悄往下移，稳稳框住身旁毫无防备的江屿）]
    ~ d2_vf1_target = "jiangyu"
    ~ A += 2
    # sfx:ui_click
    # wait:0.3
    # exp:flustered # motion:surprise_back who:jiangyu
    # fx:polaroid_develop
    # photo:04

    （复古暖色的玻璃框里，江屿站在正午明亮的风里，刚转过脸来，还没来得及藏起眼底的柔和，就撞上了黑洞洞的镜头——）

    江屿：等、等一下——别拍我！
    # exp:shy # motion:shy_down who:jiangyu
    江屿：万一快门锁松了按下去怎么办，里面只剩——
    （话说到一半，江屿像是猛地咬住了舌尖，声音骤然刹住，耳尖以肉眼可见的速度红透了。）
    # exp:flustered # motion:look_away who:jiangyu
    江屿：……我是说，这种老相纸早就停产了，浪费在我身上太可惜了。

    （你忍着笑把旧拍立得轻轻挂回{JY_TA}手里，顺手用自己的手机飞快抓拍了{JY_TA}红着耳朵抬手挡镜头的背影。那一瞬间，被完整留在了你的相册里。）

- # wait:0.6
# sfx:school_bell
# wait:0.8

（楼下传来午休结束的预备铃，隔着风听起来远远的，像从另一个夏天飘过来。）

# exp:calm # motion:idle_breath who:jiangyu
江屿：该下去了。下午我要先去四班整理一下外拍底稿，就不回教室了。
# exp:smile # motion:nod who:jiangyu
江屿：……今天谢谢你听我说这些。放学见。

# char_out:jiangyu
# sfx:footsteps
# bgm:stop fade:1.5
# amb:rooftop_wind vol:0.0
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day2_afterschool_choice

=== day2_afterschool_choice ===
# bg:corridor time:dusk trans:fade
# amb:cicada vol:0.25
# amb:playground vol:0.2
# bgm:daily layer:1 fade:1.2
# sfx:school_bell
# wait:0.8

（下午四点半，放学铃悠长地响过走廊。各研学小组陆陆续续散了，夕阳正把走廊玻璃窗染成一片淡淡的蜜橘色。）
（你刚把外拍素材整理进书包，陈小满就背着双肩包一路小跑地冲了过来。）

# char:xiaoman pos:center in:walk
# exp:xm_grin # motion:xm_wave who:xiaoman
陈小满：{YOU_NAME}！别急着走！学校后街新开的那家“海风手作茶饮”今天买一送一，而且打卡还送限量海鸥贴纸！

# exp:xm_smug # motion:xm_lean_in who:xiaoman
陈小满：本组长今天辛苦搬了一中午三脚架，急需一杯全糖加料续命！走不走走不走？顺便给你汇报一下我今天观察江屿的惊天大发现！

（你停下脚步，目光下意识越过走廊窗外，望向对面实验楼一侧安静的图书馆。）
（昨天放学在 7 号座位抽屉里留下的那篇匿名回信……今天如果过去翻开，会看到回复吗？）

// ---------- 节点 D2-C02：放学去哪（图书馆日记 2 vs 奶茶店小满支线 1） ----------
# hint:【放学行程】去图书馆查看 7 号座位的日记本，还是陪小满去后街奶茶店？（一天放学只能去一个地方）
* [去图书馆看看 7 号座位的日记]
    # exp:xm_pout # motion:xm_pat who:xiaoman
    陈小满：啊？今天又要回图书馆值日啊？图书委员也太敬业了吧！
    # exp:xm_grin # motion:xm_wave who:xiaoman
    陈小满：行吧行吧，那我自己去喝两杯！明天不许再放我鸽子了啊，拜拜——
    # char_out:xiaoman
    # sfx:footsteps
    # bgm:stop fade:1.0
    # fx:fade_black
    # bg:black trans:fade
    # wait:0.6
    -> day2_library_diary2

* [和小满去后街奶茶店]
    # exp:xm_grin # motion:xm_laugh who:xiaoman
    陈小满：YES！！我就知道你最讲义气！走走走，晚去五分钟芋圆肯定全被隔壁一班抢光！
    # char_out:xiaoman
    # sfx:footsteps
    # bgm:stop fade:1.0
    # fx:fade_black
    # bg:black trans:fade
    # wait:0.6
    -> day2_milktea_xm1

=== day2_library_diary2 ===
# bg:library time:afternoon trans:fade
# amb:library_quiet vol:0.45
# amb:cicada vol:0.1
# bgm:seat7 layer:2 fade:1.5
# wait:0.6

（推开图书馆沉重的木门，冷气混着旧纸张的香气扑面而来。阅览室里空无一人，老周的柜台上放着一杯冒热气的枸杞茶，人大概去书库盘点了。）
（你放轻脚步走到靠窗的 7 号座位。）

# bg:library_seat7 trans:fade
# sfx:paper_slide
# wait:0.5

（伸手探进抽屉——那本浅灰布面笔记本果然还安静地躺在原处，只是比昨天放进去时稍微偏了半寸，书脊夹着一张作为书签的淡黄便利贴。）
（心跳莫名快了一拍。你坐下来，轻轻翻开第二页。）

# diary:open page:2
# sfx:page_flip
# wait:0.7

（昨天你写下的字迹下方，果然多了一整段工整清瘦的黑笔字迹——墨水已经干透，像是昨晚很安静的时候一笔一画写下的。）

// ---------- 完整读到回信 1（根据周一 diaryTone1 分支展示） ----------
{ diaryTone1:
- "honest":
    “没想到你真的会回信。
    看到你写‘挺高兴的’，其实我松了一口气——我一直怕把本子留在这里会显得太唐突。
    有很多话当面一开口就会卡住，像被风吹散一样。能写下来给你看，已经很好了。”
- "probe":
    “你的直觉比我想象的还敏锐。
    关于‘是不是本来就认识’这个问题……如果我说，我记住过你很多次，你会觉得奇怪吗？
    名字的事，再给我几天时间。等我准备好，一定当面告诉你。”
- "joke":
    “放心，图书馆没有幽灵，至少 7 号座位没有。
    看到‘武林秘籍’的时候，我差点把墨水蹭花——你说话的方式，总是能让人一下子放松下来。
    那好，这周就先当‘笔友’吧。请多指教。”
- else:
    “抱歉，突然放一本没有署名的笔记本在抽屉里，吓到你了吧。
    如果你觉得打扰，不用勉强回复也没关系。只是看到你最后还是把它好好放回了原位，我觉得你果然很温柔。
    如果哪天路过刚好有空，再翻开看看就好。”
}

// 关键暴雨附言（仅周二到访可完整读到！）
# wait:0.6
# sfx:heartbeat
（纸页最右下角，留白处另外起了一行更小、也更认真的字——）

“附：周四会下很大的雨，记得带伞。”

# wait:0.8
（你盯着那行短短的附言，眉头微微蹙了起来。）
（今早刚看过的青川气象推送，明明清清楚楚写着“未来三日维持晴好天气”。外面现在连一丝云影都没有，这人凭什么这么笃定后天会下很大的雨？）
（而且不知为什么，读着这种克制、柔和、总爱停顿的语气……你脑海里竟隐隐浮现出一个挂着旧拍立得的身影。）

// ---------- 节点 D2-DI2：写日记 2 ----------
# hint:【交换日记 · 第 2 篇】拖入词句碎片回复笔友。本篇完成后将记住附言内容。
# diary:write page:2
# sfx:pen_write
# wait:1.0

~ diary2 = true
~ diaryCount += 1

{ diaryTone2:
- "honest":
    ~ A += 3
    （你在纸上认真写下“周四我会记得带伞的”。不知为什么，即便天气预报不这么说，你还是莫名想相信这行字。）
- "probe":
    ~ S += 2
    （你把那句关于天气和天台心事的试探留在纸页中央。如果明天再来翻开，对方会怎么接招呢？）
- "joke":
    ~ A += 2
    （你笑着写下“气象局卧底”和汽水赌约，笔尖划过纸面沙沙作响，连图书馆里的安静都轻快了几分。）
- "avoid":
    （你顺手把回复写得很平常，合上本子前又多看了一眼那句“记得带伞”，悄悄记在了心里。）
}

# sfx:page_flip
# diary:close
# wait:0.5

（把笔记本原样放回 7 号座位抽屉深处，起身拉好窗帘边角。夕阳沉得更低了，窗外的海风把操场边法国梧桐的叶子吹得沙沙作响。）

# bgm:stop fade:1.5
# amb:library_quiet vol:0.0
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day2_night_chat

=== day2_milktea_xm1 ===
# bg:milktea time:afternoon trans:fade
# sfx:door_chime
# amb:cafe_chatter vol:0.35
# bgm:xiaoman layer:2 fade:1.0
# wait:0.6

（推开后街“海风手作茶饮”的玻璃门，迎宾风铃叮咚一响，甜丝丝的烤奶香味和冷气一起卷了出来。）
（店里挤满了刚放学的青川高中学生。陈小满一眼相中了最靠窗那张能看见整条街的高脚双人桌，把书包一甩就冲到柜台前开启了严肃的点单仪式。）

# char:xiaoman pos:center in:walk
# exp:xm_smug # motion:xm_lean_in who:xiaoman
陈小满：你好！我要一杯霸气黑糖波霸烤奶，三分糖、少冰、加双倍芋圆、加脆波波、再加一层芝士奶盖——

（柜台后的店员面带微笑地看了一眼配料槽，礼貌开口：“同学不好意思，芋圆刚才最后一份被前面那位同学点走了。”）

# exp:xm_shock # motion:xm_head_hold who:xiaoman
# fx:shake
陈小满：什——么？！我的双倍芋圆！！天要亡本组长！！

（陈小满原地石化了三秒，像被按了暂停键一样悲痛地回头看你。）

# exp:xm_cry who:xiaoman
陈小满：{YOU_NAME}，你听见了吗，这就是现实的残酷……行吧，那给我换成双倍椰果，再给旁边这位来一杯——喂，你要喝什么？

// 纯演出小选择（无数值）
* [海盐芝士乌龙，半糖去冰。]
    # exp:xm_grin # motion:xm_pat who:xiaoman
    陈小满：好品味！海边城市配海盐奶盖，听起来就很像文艺电影主角！
* [跟你一样，少糖少冰就行。]
    # exp:xm_smug # motion:xm_laugh who:xiaoman
    陈小满：不愧是发小，连没有芋圆的悲伤都要平分！老板，两杯都加双倍椰果！

- # sfx:register
# wait:0.6

（端着两杯冰得冒水珠的奶茶坐回窗边。小满狠狠吸了一大口椰果，终于缓过气来，接着神秘兮兮地把身子往前一倾，压低了嗓门。）

# exp:xm_smug # motion:xm_lean_in who:xiaoman
陈小满：咳咳！现在进入《青川首席情报员 · 独家研学内幕》环节！

# exp:xm_grin who:xiaoman
陈小满：你真没觉得咱们组那个江屿，浑身上下都透着一种说不出来的“违和感”吗？

（你搅着吸管里的冰块，抬眼看向他。）

# exp:xm_smug who:xiaoman
陈小满：听本组长给你列三大证据！第一，昨天分完组刚一小时，{JY_TA}就把整整五天的外拍路线、各楼层光线时间表全列出来了，连实验楼三楼那扇老卡住的百叶窗都知道哪边推不开——{JY_TA}才转来一学期，怎么比我这个在青川读了两年的本地通还熟？！

# exp:xm_shock # motion:xm_lean_in who:xiaoman
陈小满：第二！今天中午我在楼梯口遇见{JY_TA}，我刚起了个头准备讲我珍藏已久的冷笑话，你猜怎么着？

陈小满：我才刚说到“为什么相机总是很冷静”，江屿眼皮都没抬一下，脸上居然露出了一种“唉，又来了”的沧桑表情！！我发誓我这辈子都没在四班讲过那个笑话好吗！！

# exp:xm_smug # motion:xm_pat who:xiaoman
陈小满：第三，也是最关键的——平时四班的人都说江屿冷得像冰箱贴，连摄影社最后都只剩{JY_TA}自己一个人。可从昨天早上进教室开始，{JY_TA}一有空就往你这边看！老实交代，你俩是不是真有什么我不知道的秘密剧情？

// 纯演出小选择（无数值）
* [可能是因为以前在图书馆经常见面吧。]
    # exp:xm_pout who:xiaoman
    陈小满：切，敷衍我！不过话又说回来，江屿这人虽然话少得像省流量，但人还真挺靠谱的——{ d2_ph0_caught: 连你那份加罚的走廊笔记都记得操心。 | 昨天分工表排得清清楚楚，一点不让人费心。 }
* [说不定是你的冷笑话早就传遍全年级了。]
    # exp:xm_shock # motion:xm_head_hold who:xiaoman
    陈小满：胡说！那可是我昨晚刷题刷到一半灵光乍现想出来的独家原创！！明天晚自习活动室赶工的时候，我一定要当着你们俩的面完整讲一遍，看你们笑不笑！
* [……其实我也觉得有点奇怪。]
    # exp:xm_soft who:xiaoman
    陈小满：对吧对吧！我就说我直觉准！不过你也别多想，我看江屿每次看你的时候，眼神倒不像藏着坏心眼，反而有点……怎么说呢，像特别怕错过什么似的。

- # wait:0.4
（窗外斜阳正好落进玻璃窗，把桌上的两杯奶茶照得琥珀一样透亮。你刚抿了一口奶盖，嘴角还沾着一点白沫，对面的小满眼睛突然一亮。）

# exp:xm_grin # motion:xm_lean_in who:xiaoman
陈小满：哎别动别动！！研学周怎么能只有风景照没有幕后花絮！来，手机借我一秒，拍张“07 组劳模下午茶”发朋友圈炫耀一下！

（还没等你把嘴角的奶盖擦掉，小满已经一把举起手机切到前置镜头，自己挤进画面里，用力鼓起腮帮子、翻了个极其浮夸的鬼脸——结果动作太大，嘴里咬着的吸管差点戳到鼻尖！）

# sfx:phone_shutter
# fx:shutter_flash
# fx:polaroid_develop
# photo:05
~ xm1 = true
# wait:0.8

# exp:xm_shock # motion:xm_laugh who:xiaoman
陈小满：咳咳咳——差点被椰果呛死！！让我看看拍成什么样了——哈哈哈哈太有喜感了，这张我必须存下来当咱们组隐藏彩蛋！

（照片里，陈小满那张毫无偶像包袱的鬼脸占据了三分之二个屏幕，旁边的你正哭笑不得地伸手想去挡镜头。夕阳从玻璃门外斜斜洒进来，把整个下午照得暖融融的。）

# exp:xm_soft # motion:xm_pat who:xiaoman
陈小满：行了，今天心情满血复活！明天下午研学进度肯定紧，记得别光顾着埋头干活——有什么好玩的事，随时叫上本组长啊！

# char_out:xiaoman
# bgm:stop fade:1.5
# amb:cafe_chatter vol:0.0
# fx:fade_black
# bg:black trans:fade
# wait:0.8

-> day2_night_chat

=== day2_night_chat ===
# bg:bedroom time:night trans:fade
# amb:night_room vol:0.4
# bgm:night2312 layer:2 fade:2.0
# wait:0.8

（晚上十一点整。夏夜的热气退下去一点，窗纱被晚风吹得微微鼓起。）
（床头柜上的手机屏幕亮了起来，「青柠」弹出了江屿的头像。）

# sfx:msg_jiangyu
# phone:open app:chat with:jiangyu
# sfx:ui_open
# wait:0.5

// ---------- 节点 D2-PH2：23:00 夜聊研学照片 ----------
# clock_jump:23:00
# msg from:jiangyu typing:2.0 delay:0.4
# sfx:msg_jiangyu
江屿：今天拍的照片，我挑了几张整理到群相册里了。

// 根据中午天台取景 D2-VF1 做细腻差分（无数值）
{ d2_vf1_target:
- "jiangyu":
    # msg from:jiangyu typing:2.8 delay:0.7
    # sfx:msg_jiangyu
    江屿：对了，中午天台你用手机抓拍的那一张……别传到研学群里。
    # msg from:jiangyu typing:1.8 delay:0.6
    # sfx:msg_jiangyu
    江屿：……太狼狈了。
- else:
    # msg from:jiangyu typing:2.4 delay:0.7
    # sfx:msg_jiangyu
    江屿：中午天台那张云拍得很好，我把它放进封面备选了。
}

// 根据下午去向 D2-C02 做细腻差分（无数值）
{ xm1:
    # msg from:jiangyu typing:2.5 delay:0.9
    # sfx:msg_jiangyu
    江屿：刚刷到陈小满发的朋友圈了。后街新开那家奶茶店，味道怎么样？
- else:
    # msg from:jiangyu typing:2.6 delay:0.9
    # sfx:msg_jiangyu
    江屿：放学后我还以为你会跟陈小满去买奶茶。今天也去图书馆值日了吗？
}

// 词块拼写互动（无数值）
# chips:刚看了群相册/拍得很好/放心不会乱传/海盐奶盖不错/去了趟图书馆/你整理得好快
# sfx:msg_send
{YOU_NAME}：{chat_sent}

# wait:0.6
# msg from:jiangyu typing:2.2 delay:0.5
# sfx:msg_jiangyu
江屿：嗯。明天下午三点半以后活动室开放，陈小满说明晚要在那里把展板排版定下来。

# msg from:jiangyu typing:1.8 delay:0.7
# sfx:msg_jiangyu
江屿：到时候见。

# wait:0.8
# clock_jump:23:10
# msg from:jiangyu typing:1.6 delay:0.5
# sfx:msg_jiangyu
江屿：时间不早了。我先去洗澡了。

// ---------- 23:10 关键细节演出：“我先去洗澡了”但“对方正在输入…”持续不断 ----------
# bgm:night2312 layer:1 fade:2.5
# wait:2.5

（按理说，聊到这里就该互道晚安、收起手机了。）
（可你正准备按灭屏幕时，眼角余光忽然一顿——）

# typing_status from:jiangyu duration:3.5
# sfx:typing
# wait:1.5
# typing_status from:jiangyu duration:4.5
# sfx:typing
# wait:1.2
# typing_status from:jiangyu duration:4.0
# sfx:typing

（聊天气泡最上方，本该暗下去的状态栏里，“对方正在输入…”居然重新亮了起来。）
（亮起四秒，又灭掉；隔了一秒，再亮起来。不是说去洗澡了吗？怎么还一直握着手机，反反复复地删改着什么？）

# clock_jump:23:11
# typing_status from:jiangyu duration:3.8
# sfx:typing

// 自由停留判定（决定 23:12 时玩家是否正开着与江屿的聊天窗口）
# phone_stay_check:10 node:D2-PH2
* [（有些在意，继续留在和江屿的聊天窗口等着看）]
    ~ d2_phone_stay = true
    # wait:1.5
    （你放轻呼吸，手指停在屏幕边没有关掉窗口。顶栏的“对方正在输入…”又闪烁了两下，像有人站在门外反复抬手却不敢敲门。）
    -> day2_recall_2312

* [（也许只是后台卡顿吧，切出去看一眼朋友圈 / 先收起手机准备睡觉）]
    ~ d2_phone_stay = false
    # phone:close
    # sfx:ui_close
    # wait:1.2
    （你以为是手机信号延迟或者后台没刷新，顺手按灭屏幕把手机放回床头柜，扯过夏凉被准备闭眼。）
    -> day2_recall_2312


// ---------- 节点 D2-CL3：23:12 撤回“这次你也会忘记吗” ----------
= day2_recall_2312
# clock_jump:23:12

{ d2_phone_stay:
    // 情形 A：玩家当时正开着与江屿的聊天窗口 —— 亲眼看清这句话！
    # typing_status from:jiangyu duration:2.0
    # wait:0.4
    # msg from:jiangyu typing:0 delay:0.1
    # sfx:msg_jiangyu
    江屿：这次你也会忘记吗

    // 1.5 秒后立刻撤回
    # recall:1.5
    # sfx:msg_recall

    // 3 秒长按残影捕捉窗口
    # hint:快！消息正在消散——在 3 秒内长按残影「记住」这句话！
    # recall_catch:3 node:D2-CL3

    * [（在 3 秒内长按残影，把这句话牢牢记住）]
        ~ clue_recall = true
        ~ C += 1
        ~ d2_recall_caught = true
        # clue:clue_recall
        # sfx:clue_get
        # sfx:heartbeat
        # fx:vignette
        # wait:0.8

        （屏幕上的气泡眨眼间坍缩成了一行灰色的“江屿撤回了一条消息”。）
        （可那短短八个字，已经像一记闷雷一样钉进了你的视网膜里——）
        （“**这次你也会忘记吗**”。）
        （……“这次”？“也会忘记”？为什么要用“这次”，又为什么说“也”？）
        （你的指尖微微发凉。还没等你从震惊里缓过神，对话框里停顿了四秒，重新弹出来一句克制得近乎生硬的掩饰。）

        # wait:1.2
        # msg from:jiangyu typing:1.8 delay:0.6
        # sfx:msg_jiangyu
        江屿：……发错了。晚安。

        （说完这五个字，“对方正在输入…”彻底消失了。窗外夜风一阵接一阵地拂过纱窗，你盯着那行灰色的撤回提示看了很久，没有再发消息去拆穿。）
        -> day2_night_end

    * [（没来得及在 3 秒内按住，残影一闪就散开了）]
        ~ d2_recall_seen = true
        ~ d2_recall_caught = false
        # wait:0.6
        （太快了——还没等你反应过来去按住屏幕，那行字就在眼前散成了灰色的“江屿撤回了一条消息”，只留下一片模糊的心慌，连确切字句都没能完整抓住。）
        -> day2_ph3_unseen

- else:
    // 情形 B：玩家当时没开着聊天窗口 —— 仅听到震动与撤回，点开只见撤回提示
    # sfx:phone_vibrate
    # wait:1.5
    # sfx:msg_recall
    # wait:0.6

    （床头柜上的手机忽然轻轻震了一下，像进了新消息；可不到两秒，屏幕光又暗了一瞬。）
    （你疑惑地摸过手机点亮屏幕，点进江屿的聊天框——对话框最底下，只孤零零躺着一行灰色小字：）

    # phone:open app:chat with:jiangyu
    # sfx:ui_open
    # wait:0.5
    （江屿撤回了一条消息）
    -> day2_ph3_unseen
}


// ---------- 节点 D2-PH3：没捕捉到撤回时（无数值） ----------
= day2_ph3_unseen
# wait:0.4
# hint:江屿在 23:12 撤回了一条消息。要发消息问问吗？（无数值变化）

* [问：「你撤回了什么？」]
    # sfx:msg_send
    {YOU_NAME}：你撤回了什么？
    # wait:1.0
    # msg from:jiangyu typing:1.5 delay:0.6
    # sfx:msg_jiangyu
    江屿：发错了。晚安。
    # wait:0.6
    （回复干脆得不留一丝缝隙，之后对话框彻底安静下来，像把一扇刚推开一条缝的门又轻轻合上了。）

* [（算了，也许真的只是发错了，不问了）]
    # wait:0.6
    （你盯着那行灰色提示停了两秒，终究没有敲下问号。深夜里谁都有打完字又觉得没必要发出去的时候吧。）

- -> day2_night_end


// ---------- 周二全章收尾 ----------
= day2_night_end
# wait:0.8
# phone:close
# sfx:ui_close
# bgm:stop fade:2.2
# wait:0.7

（房间重新沉入黑暗。手机屏幕暗下去之后，书桌角落的闹钟指针正一格一格走过 23:15。）
{ d2_recall_caught:
    （你闭上眼睛，脑海里却反复回放着那句只停留了一秒半的话——“这次你也会忘记吗”。）
    （还有今天中午天台那句“如果一周可以重来”……以及抽屉里那本没有署名的笔记本。）
    （江屿身上，到底藏着一个怎样的秘密？）
- else:
    （不知道为什么，今天晚上风好像比昨天更凉了一点。迷迷糊糊睡去前，你总觉得自己刚才漏掉了什么很重要的字句。）
}

# fx:fade_black
# bg:black trans:fade
# wait:1.0

// 衔接下一册《11_剧本_周三至周四.md》入口
-> day3_morning_group