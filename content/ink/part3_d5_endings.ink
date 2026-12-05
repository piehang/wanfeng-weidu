=== day5_morning ===
# bg:black trans:cut
# bgm:stop fade:1.5
# wait:0.8
# chapter:d5 title:周五 · 第七次日落
# fx:chapter_card
# wait:2.2

# bg:bedroom time:morning trans:fade
# amb:cicada vol:0.45
# sfx:alarm
# wait:1.2
# sfx:ui_click

窗帘缝里漏进来的光比昨天亮得多。
昨晚下过暴雨，空气里飘着洗过的青草味，连蝉鸣都像刚晒干一样清亮。
（周五了。研学周的最后一天。）

# bgm:daily layer:1 fade:2.5
# sfx:phone_vibrate
# wait:0.5
床头柜上的手机亮了一下。屏幕上方弹出一行来自「青柠」的通知。
# sfx:msg_jiangyu
发信人是江屿。时间显示 07:02。

# phone:open app:chat with:jiangyu

// ====== 四种状态差分：truthRoute × ignoredKeyMessage ======
{
- truthRoute and not ignoredKeyMessage:
    # msg from:jiangyu typing:2.5 delay:0.8
    江屿：早安。
    # msg from:jiangyu typing:3.2 delay:1.0
    江屿：雨停了。今天的天空很干净，傍晚应该能看见很好的日落。
    # msg from:jiangyu typing:2.0 delay:0.9
    江屿：……谢谢你昨天没有被我吓跑。
    # msg from:jiangyu typing:1.8 delay:0.7
    江屿：一会儿学校见。

- truthRoute and ignoredKeyMessage:
    # msg from:jiangyu typing:4.2 delay:1.2
    江屿：早安。
    # msg from:jiangyu typing:3.8 delay:1.5
    江屿：昨晚是不是太晚了，打扰你休息了。
    # msg from:jiangyu typing:3.5 delay:1.3
    江屿：……如果傍晚你不想来，也没关系的。
    # msg from:jiangyu typing:2.2 delay:1.0
    江屿：只是还是想跟你说一声早安。

- not truthRoute and not ignoredKeyMessage:
    # msg from:jiangyu typing:2.0 delay:0.8
    江屿：早安。
    # msg from:jiangyu typing:2.6 delay:0.9
    江屿：雨停了，路上可能还有积水，小心鞋子。
    # msg from:jiangyu typing:2.2 delay:0.8
    江屿：今天结业式，一会儿见。

- else:
    // not truthRoute and ignoredKeyMessage
    # msg from:jiangyu typing:3.5 delay:1.2
    江屿：早安。
    # msg from:jiangyu typing:3.0 delay:1.4
    江屿：昨晚的消息，你不方便回复也没关系。
    # msg from:jiangyu typing:2.4 delay:1.2
    江屿：今天天晴了。
}

// 玩家词块回复（纯演出，无数值）
# chips:早安/昨晚没睡好吗/傍晚见/今天天气好好/……嗯
* [发送拼好的回复] // 无数值
    # sfx:msg_send
    {YOU_NAME}：{lastChipText}
    {
    - lastChipTag == "promise":
        # msg from:jiangyu typing:1.8 delay:0.7
        {
        - truthRoute:
            江屿：……嗯。我会在天台等你。这一次不早退。
        - ignoredKeyMessage:
            江屿：真的吗……太好了。傍晚见。
        - else:
            江屿：好。傍晚见。
        }
    - lastChipTag == "care":
        # msg from:jiangyu typing:2.6 delay:0.9
        {
        - truthRoute:
            江屿：有点。想到今天是最后一次周五，翻来覆去睡不着。
            # msg from:jiangyu typing:1.8 delay:0.6
            江屿：但看到你回复，放心多了。
        - else:
            江屿：还好，就是醒得比较早，收拾了一下行李。
            # msg from:jiangyu typing:1.6 delay:0.6
            江屿：没事的。
        }
    - lastChipTag == "warm":
        # msg from:jiangyu typing:2.0 delay:0.8
        江屿：嗯，雨后的天总是特别蓝。
        {
        - not ignoredKeyMessage:
            # msg from:jiangyu typing:1.6 delay:0.7
            江屿：带件薄外套吧，傍晚天台风大。
        }
    - else:
        # msg from:jiangyu typing:2.2 delay:1.1
        江屿：嗯，那不打扰你洗漱了。
    }
* [先收起手机，不回复] // 无数值，不重复扣分
    （我盯着屏幕看了一会儿，最后还是按熄了电源键。）

- # wait:0.8
# sfx:msg_xiaoman
紧接着，手机又急促地震了两下。顶部弹出陈小满的头像。

# phone:open app:chat with:xiaoman
# msg from:xiaoman typing:0.8 delay:0.4
陈小满：喂喂喂！起床了没！！
# msg from:xiaoman typing:1.1 delay:0.5
陈小满：九点整礼堂结业式！林老师昨天在群里说了，八点半前要先把展板搬过去，迟到的人负责写三千字研学心得！
# msg from:xiaoman typing:1.0 delay:0.5
陈小满：我已经在研学教室卷起来了，你要是早到了记得来搭把手啊！！[疯狂挥手.gif]

# phone:close
# wait:0.6
我看了一眼墙上的挂钟。才七点零五。
换好校服背上书包出门时，街边的树叶还在往下滴着昨晚剩下的水珠。

-> day5_morning_choice

=== day5_morning_choice ===
# bg:corridor time:day trans:fade
# bgm:daily layer:2 fade:1.5
# amb:playground vol:0.35
# sfx:footsteps

到学校的时候才七点五十，离结业式还有一个多小时。
走廊里空荡荡的，阳光斜斜地切过水磨石地板，把窗户格子拉成细长的金色菱形。

左手边上三楼，是刚刚开门的图书馆——7 号座位的抽屉里，那本交换日记今天大概翻到了最后一页。
右手边走到底，是研学教室——刚才路过楼下时，好像已经听见小满在楼上哼着跑调的歌搬展板的声音。

（离集合还有一阵子。先去哪边呢？）

// 节点 D5-C06：早上去哪（与设计圣经 §7 一致）
* [去图书馆，看看 7 号座位的日记]
    （今天是最后一天了。再去 7 号座位看一眼吧。）
    -> day5_library_di5

* [去研学教室，陪小满收拾展板]
    （小满一个人在那边手忙脚乱的，先去帮帮他吧。）
    -> day5_classroom_xmend

=== day5_library_di5 ===
# bg:library time:morning trans:fade
# bgm:seat7 layer:1 fade:2.0
# amb:library_quiet vol:0.7
# amb:cicada vol:0.15
# sfx:footsteps

推开图书馆木门时，清晨的阳光正好落满靠窗那排旧书架。
空气里有股旧纸张混着枸杞茶的微苦香气。老周正拿着鸡毛掸子慢悠悠地擦借书台。

# char:zhou pos:right in:fade
# exp:zh_smile who:zhou
# motion:zh_glasses who:zhou
老周：哟，{YOU_NAME}啊，今儿来得这么早。结业式不是九点才开么？
{YOU_NAME}：早，周老师。我来还一下值日钥匙，顺便……坐一会儿。

# exp:zh_reminisce who:zhou
# motion:zh_recall who:zhou
老周：去吧，老地方还给你留着呢。昨天傍晚那场大雨下得真透，今早书架上的潮气刚散。
{
- clue_legend:
    老周：……对了，昨天跟你聊完那些旧事以后，我晚上回去又翻了翻柜子。
    # exp:zh_smile who:zhou
    老周：有句旧诗怎么说来着——“相逢意气为君饮，系马高楼垂柳边”。年轻人啊，想留的人留不住脚步，但能留住念想。去吧。
- else:
    # exp:zh_calm who:zhou
    老周：书要合上，暑假才算开始。七号桌那边阳光最好，去坐坐吧。
}
# char_out:zhou

# bg:library_seat7 trans:fade
# bgm:seat7 layer:2 fade:1.5
# sfx:paper_slide

我走到靠窗的 7 号座位坐下，拉开抽屉。
那本牛皮纸封面的无名日记本依然端端正正地躺在最里面。
书脊被这几天反复翻动，已经磨出了一道柔软的浅折痕。

# diary:open page:auto_unread
# sfx:page_flip

// ====== 补读逻辑：按序展示自上次到访以来所有尚未读过的回信 ======
{ lastReadDiaryReply < 1 and diary1:
    （翻到第一页背面，有一段笔迹工整得近乎克制的回信。最末尾原本似乎还有一行字，却被人用黑色水笔用力划掉了，墨痕反复涂抹，几乎看不出原貌。）
    （……只从漏出的半个偏旁里，勉强猜出好像写过“周四”和“伞”。为什么划掉了呢？）
    ~ lastReadDiaryReply = 1
    # sfx:page_flip
}

{ lastReadDiaryReply < 2 and diary2:
    （往后翻过一页，是周二那篇日记的回信——纸角微微卷起，墨水颜色比第一天稍深一点，像是写字的人在夜里停顿了很久。）
    （原来写信的人每晚都在认真回复，哪怕我隔了一两天才来。）
    ~ lastReadDiaryReply = 2
    # sfx:page_flip
}

{ lastReadDiaryReply < 3 and diary3:
    （再往后翻，周三那页的回信也在。字迹比前两天稍微松弛了一些，结尾处甚至轻轻点了一个小顿号，又改成了句号。）
    ~ lastReadDiaryReply = 3
    # sfx:page_flip
}

// ====== 核心展示：若周四写了日记 4，完整呈现【回信 4】四语气版本 ======
{ diary4 and lastReadDiaryReply < 4:
    # diary:open page:4
    # sfx:page_flip
    翻到第四页背面，熟悉的工整字迹占据了大半页。
    纸面右下角有一点极淡的水渍——大概是昨天傍晚淋了雨，连笔袋都没完全干透吧。

    {
    - diaryTone4 == "honest":
        「读完你昨天写的那些字，我在书桌前坐了很久。」
        「以前每到一个新城市，我都会告诉自己不要和任何人走得太近。反正一学期很快就会过去，装作不在意的话，离开那天就不会太难过。」
        「可这一周好像彻底搞砸了这个习惯。谢谢你把心里的想法直接告诉我——比我想象的还要让人安心。」
        「今天傍晚的风，应该会比昨天温柔很多。」

    - diaryTone4 == "probe":
        「你比我想象的还要敏锐。」
        「每次你在纸上追问的时候，我都差点以为自己藏不住了。其实我并没有故意想瞒着你什么，只是有些话说出来太像疯话，怕你听完反而会离我远一点。」
        「但如果是你的话，也许真的能听懂那些没头没尾的线索吧。」
        「到了今天，已经没有什么好继续藏起来的了。」

    - diaryTone4 == "joke":
        「看到你拿大雨和预言开玩笑的时候，我忍不住笑出声了。」
        「明明是我自己紧张得连手都不知道往哪放，你却总有办法把沉重得快要喘不过气的事情，三言两语变得很轻。」
        「如果可以的话，真想把你写的这些话折进相机包里带走。」
        「等今天傍晚见面，欠你的笑话记得当面补上。」

    - else:
        // diaryTone4 == "avoid"
        「没关系的，不知道该写什么的话，写一点天气和琐事就很好。」
        「其实我也一样。有很多话在心里排练了无数遍，真落到笔尖上，却只敢挑最安全、最不会给对方添麻烦的那几句。」
        「但哪怕只是这样并排写满一页纸，对我来说也已经是很珍贵的证据了。」
        「谢谢你愿意留出时间翻开这本子。」
    }

    // 若周四傍晚已进入真相线，江屿在周四深夜回信末尾额外补了极轻的两行附言
    { truthRoute:
        # wait:0.8
        在页脚最下面，墨色比正文更暗一些，像是深夜又重新拿起笔补上去的两行小字：
        「附：谢谢你在雨里问出那句话。终于不用一个人记着这六周了。」
        「明天 17:47，不用再害怕重来。」
    }

    ~ lastReadDiaryReply = 4
    # wait:0.8
}

// ====== 翻到最后一页：书写日记 5（D5-DI5）======
# diary:open page:5
# sfx:page_flip
我翻过这一页。
整本牛皮纸笔记本，只剩下这最后一张空白页了。
纸张微微泛黄，右上角不知何时被用铅笔极轻地画了一个小小的太阳轮廓，落在地平线的一半。

{
- truthRoute:
    （我已经知道这本子是谁放的了。今天是周五，明天江屿就要离开——这一页写下去，{JY_TA}还会看到吗？）
- else:
    （写信的人是谁，其实我心里也隐约有了答案。今天是研学周最后一天，总觉得应该把最后一页也填满。）
}

我拧开笔帽，笔尖悬在纸面上方停顿了一秒。

// 节点 D5-DI5：日记 5 拖拽拼写（模板 + 12 碎片，程序计算主语气写入 diaryTone5）
// 句子模板：“研学周就要结束了。今天傍晚如果风吹过来，我想说：[空1]。这五天里，坐在 7 号座位留下的那些话，对我来说 [空2]。所以，哪怕过了今天，[空3]。”
# sfx:pen_write

* [完成日记 5 拼写（主语气判定：坦率 honest）]
    ~ diaryTone5 = "honest"
    ~ A += 3
    ~ diary5 = true
    ~ diaryCount += 1
    （字写完的那一刻，笔尖在句号上轻轻按久了一点。墨水很快被纸纤维吸干，没有一丝犹豫。）

* [完成日记 5 拼写（主语气判定：试探 probe）]
    ~ diaryTone5 = "probe"
    ~ S += 2
    ~ diary5 = true
    ~ diaryCount += 1
    （落笔之后我又把整段话默读了一遍——字里行间全是没有明说的问号，不知道对方读到时会不会心照不宣地笑一下。）

* [完成日记 5 拼写（主语气判定：玩笑 joke）]
    ~ diaryTone5 = "joke"
    ~ A += 2
    ~ diary5 = true
    ~ diaryCount += 1
    （我故意写得轻快了一点。既然最后一天本来就容易让人眼眶发酸，至少留在这本子里的最后一页要带着笑意。）

* [完成日记 5 拼写（主语气判定：回避 avoid）]
    ~ diaryTone5 = "avoid"
    ~ diary5 = true
    ~ diaryCount += 1
    （我选了最克制、最礼貌的说法。有些话一旦写得太满，合上本子以后反而更难开口告别。）

-
# wait:0.8
# diary:close
# sfx:page_flip
我把日记本轻轻合上，放回 7 号座位抽屉最里面的老位置。
{
- diaryCount == 5:
    （从周一到周五，五页全都写满了。就像这一周，一天也没有缺席。）
- else:
    （虽然前面有几天没顾上过来，但至少最后一页，我好好写完了。）
}

# sfx:school_bell
远处教学楼响起预备铃，该去礼堂参加结业式了。

-> day5_auditorium

=== day5_classroom_xmend ===
# bg:studio_room time:morning trans:fade
# bgm:xiaoman layer:2 fade:1.5
# amb:cicada vol:0.35
# amb:playground vol:0.25
# sfx:footsteps

我推开研学教室的门，迎面差点撞上一块摇摇晃晃的泡沫展板。
展板后面探出一颗炸着两撮呆毛的脑袋，嘴里还叼着一卷透明胶带。

# char:xiaoman pos:center in:walk
# exp:xm_shock who:xiaoman
# motion:xm_head_hold who:xiaoman
陈小满：呜哇——{YOU_NAME}！救命！这胶带粘我刘海上了！！

# sfx:paper_slide
我赶紧扶住差点拍在地板上的展板，顺手帮小满把黏在额头上的透明胶带撕下来。
# exp:xm_cry who:xiaoman
陈小满：嘶——轻点轻点！我这可是今天上台领奖的限定发型！
{YOU_NAME}：谁让你用嘴咬胶带的？而且我们组什么时候说过要上台领奖了？

# exp:xm_smug who:xiaoman
# motion:xm_lean_in who:xiaoman
陈小满：格局打开！你看我们这组——摄影担当是全校最神秘的转学生，统筹担当是你这个图书馆大管家，气氛担当是我这个百年一遇的组长。
陈小满：林老师昨天看了我们贴上去的照片，连眉头都松开两毫米，这在青川高中基本等于保送奥斯卡最佳纪录片了！

// 无数值趣味小回应
* [“两毫米你是拿游标卡尺量的吗？”] // 无数值
    # exp:xm_grin who:xiaoman
    # motion:xm_laugh who:xiaoman
    陈小满：哈哈哈那是，我陈小满看林老师眼色的本事，从高一练到现在已经炉火纯青了！
* [“那领奖感言你背好了？”] // 无数值
    # exp:xm_smug who:xiaoman
    # motion:xm_wave who:xiaoman
    陈小满：背好了！“首先感谢我的发小没有在周三把胶带贴我嘴上，其次感谢楼下小卖部的冰汽水——”

-
我们俩一起把最后几张研学照片按顺序压平，固定到展板右下角。
展板正中央贴着周三晚上大家在活动室拍的那张小组合照。

// 根据前三天小满支线完成度呈现不同深度的友情对话
{
- xm1 and xm2 and xm3:
    # bgm:daily layer:2 fade:2.5
    # exp:xm_grin who:xiaoman
    陈小满：话说回来，这一周过得真快啊。
    陈小满：周二陪我喝那杯甜到牙疼的芝士奶盖，周三顶着大太阳跟我满街找红色电工胶带，周四午休还在小卖部跟我抢最后一瓶橘子汽水……
    # exp:xm_soft who:xiaoman
    陈小满：其实我一直以为，研学周你肯定天天往图书馆跑，根本没空理我呢。
    {YOU_NAME}：怎么会，放着你一个人，展板大概会粘到天花板上去。
    # motion:xm_laugh who:xiaoman
    陈小满：喂！拆台也挑个好时候啊！

- xm1 or xm2 or xm3:
    # bgm:daily layer:2 fade:2.5
    # exp:xm_soft who:xiaoman
    陈小满：这周真是谢啦，要不是你抽空陪我跑腿，我一个人肯定手忙脚乱的。
    陈小满：不过感觉你这几天心思飘得比以前远啊——老实交代，是不是因为江屿？

- else:
    # bgm:daily layer:2 fade:2.5
    # exp:xm_pout who:xiaoman
    陈小满：算你还有良心！前几天天天见不着人影，我都以为你被图书馆书架吸进去了呢！
    # exp:xm_soft who:xiaoman
    陈小满：不过最后一天能来搭把手，原谅你啦。
}

~ xmEnd = true

小满拍拍手上的碎泡沫，忽然收起嬉皮笑脸，靠在课桌边望向窗外。
窗外的海风把操场边那排樟树吹得沙沙响。

# exp:xm_soft who:xiaoman
陈小满：……对了，{YOU_NAME}。你听说了吗？
陈小满：刚刚我去办公室拿彩纸的时候，听见四班班主任和林老师说话。江屿……好像只读这一个学期，明天就要办转学手续走了。
（果然，全校很快都会知道了。）

# motion:xm_pat who:xiaoman
陈小满：哎，别露出那种表情嘛。你看，虽然我老吐槽江屿像个闷葫芦，说话老是大喘气，但我看得出来——{JY_TA}看你的时候，跟看别人不一样。
陈小满：尤其是每次你转身整理书或者低头看手机的时候，{JY_TA}那个眼神，啧啧，就差在脑门上写“我想跟{YOU_NAME}说话但我不好意思”了。

// ====== 小满全四段支线彩蛋奖励：相册 #15「你们俩」 ======
{
- xm1 and xm2 and xm3 and xmEnd:
    # exp:xm_smug who:xiaoman
    # motion:xm_lean_in who:xiaoman
    陈小满：等等，差点忘了正事！闭眼闭眼，不许偷看——算了你反正也不闭，直接给你吧！

    # sfx:paper_slide
    小满从校服内袋里摸出一个压得平平整整的小信封，郑重其事地塞进我手里。
    我抽出来一看，是一张拍立得照片。

    # sfx:photo_develop
    # fx:polaroid_develop
    # photo:15
    照片显然是偷拍的：画面有些微微倾斜，大概是趁我们在活动室整理照片时，小满悄悄用备用拍立得咔嚓按下的。
    镜头里，我和江屿并肩站在暖黄色的日光灯下，两人都低着头凑在同一张样片前面，谁也没看镜头，嘴角却挂着几乎一模一样的弧度。
    照片白边底下，小满用蓝色圆珠笔龙飞凤舞地写着三个字：**「你们俩」**。

    # exp:xm_grin who:xiaoman
    陈小满：嘿嘿，怎么样，本摄影组长的抓拍技术是不是秒杀全场？
    陈小满：这周你陪我跑了那么多地方，这张就当谢礼啦！
    # exp:xm_soft who:xiaoman
    陈小满：留着吧。要是今天放学有什么想说的话……千万别憋到暑假才后悔，知道吗？
    {YOU_NAME}：……嗯，谢谢你，小满。

- else:
    # exp:xm_grin who:xiaoman
    陈小满：总之今天可是最后一天！有什么话赶紧说，需要我帮你放风或者制造偶遇的话，随时在青柠上摇我！
    {YOU_NAME}：放风就免了，谢谢。
}

# sfx:school_bell
走廊尽头响起集合铃声。小满立刻一个箭步扛起展板。
# exp:xm_grin who:xiaoman
# motion:xm_wave who:xiaoman
陈小满：冲冲冲！抢占礼堂最后一排的空调风水宝地！
# char_out:xiaoman

-> day5_auditorium

=== day5_auditorium ===
# bg:auditorium time:day trans:fade
# bgm:daily layer:1 fade:2.0
# amb:auditorium_crowd vol:0.55

上午九点，整个高二年级坐满了老礼堂的木头排椅。
头顶几台吊扇呼呼地转着，把从高窗斜射进来的灰尘光柱搅得轻轻摇晃。
我和小满挤在倒数第三排靠过道的位置，隔壁四班的队列就在斜前方两排。

# char:xiaoman pos:left in:fade
# exp:xm_smug who:xiaoman
# motion:xm_lean_in who:xiaoman
陈小满：嘘，快看前排展板区，我们那块排在第一排最显眼的位置！我早说过林老师审美在线吧！
陈小满：对了，你看斜前方十点钟方向——江屿今天领口扣得比平时还整齐，{skin == "A":头发也乖乖梳下来了|马尾也扎得一丝不苟的}。

我顺着小满指的方向望去。
江屿坐在四班靠窗的位置，单手搭在膝盖上，正微微偏头看着窗外一动不动的梧桐树梢。
书包脚边露出一截熟悉的黑色相机背带。

# sfx:ui_click
礼堂前方的麦克风发出轻微的电流回啸，底下嗡嗡的说话声很快安静下来。
# amb:auditorium_crowd vol:0.15

# char:lin pos:right in:fade
# exp:lin_calm who:lin
林老师：安静一下。高二研学周到今天正式结束。
林老师：这一周的课题是“用影像记录校园”。各组交上来的展板我都看过了，比我想象的认真得多——尤其是把活动室用完还记得扫地关灯的那几个组，值得表扬。

# exp:xm_grin who:xiaoman
陈小满：（小声嘀咕）听见没听见没！周三晚上是我最后关的灯！这等于点名表扬我了！

# exp:lin_smile who:lin
林老师：其中第三研学小组的记录角度很细腻，不光拍了教学楼，还拍了不少容易被忽略的角落。大家鼓掌。
# sfx:applause
礼堂里响起稀稀拉拉、继而热烈起来的掌声。

# bgm:stop fade:2.5
掌声落下去之后，林老师没有立刻合上手里的文件夹，而是顿了一秒。
# exp:lin_calm who:lin
林老师：另外，散会之前有一件事跟大家说一下。
林老师：四班的江屿同学，因为家里工作调动，这个学期结束后就要转去外地读高三了。明天一早的火车，今天是江屿在青川高中的最后一天。

# amb:auditorium_crowd vol:0.35
礼堂里轻轻起了一阵骚动，四周响起几声意外的低呼。
“啊？只读一学期就走啊？”
“真可惜，拍照那么好看……”

林老师：结业式结束后，研学小组的同学可以自由整理展板、交换联系方式。好了，散会。暑假注意安全。
# exp:lin_smile who:lin
# char_out:lin
# sfx:applause
# amb:auditorium_crowd vol:0.6

椅子噼里啪啦地弹起来，人群像退潮一样往礼堂大门涌去。
只有斜前方那个靠窗的身影没有立刻起身。

# char_out:xiaoman
# bgm:heartbeat layer:1 fade:3.0
# char:jiangyu pos:center in:fade
# motion:turn_back who:jiangyu
就在嘈杂的人群之间，江屿慢慢转过头，越过两排晃动的肩膀，准确地看向了我所在的位置。

{
- ignoredKeyMessage:
    # exp:sad who:jiangyu
    # motion:look_away who:jiangyu
    江屿的目光在我脸上停了不到两秒，睫毛微微垂下去，似乎想挤出一个平常的微笑，却只牵动了一下嘴角，便很快转回头收拾起书包。
    （昨晚那条消息，我一直停在已读没有回……）

- truthRoute:
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    隔着满场的人声，江屿对我极轻地点了点头。没有慌张，也没有躲闪——眼神里写着只有我们俩听得懂的约定：今天傍晚，天台见。
    （17:47。不会再是第七次重来了。）

- A >= 60:
    # exp:shy who:jiangyu
    # motion:look_at who:jiangyu
    江屿与我对上视线的瞬间，耳尖似乎微微泛红，嘴角轻轻弯起来，朝我比了一个几乎看不见的“回头见”的口型。

- else:
    # exp:calm who:jiangyu
    # motion:nod who:jiangyu
    江屿安静地朝我点了一下头，眼神平静，却带着一点让人捉摸不透的告别意味。
}

# wait:1.0
# motion:walk_out who:jiangyu
# char_out:jiangyu
四班的同学围上去递同学录，江屿的身影很快被白衬衫的人潮淹没。

# char:xiaoman pos:left in:fade
# exp:xm_soft who:xiaoman
一只温热的手掌忽然落在我肩膀上，重重拍了两下。
# motion:xm_pat who:xiaoman
陈小满：发什么呆呢？人早就约你放学见了吧。

// 无数值微互动
* [“你怎么知道？”] // 无数值
    # exp:xm_smug who:xiaoman
    陈小满：拜托，我可是跟你穿一条裤子长大的发小！你从早上起看手机看了八百遍，江屿刚刚又专门回头看你——这要是猜不出来，我这研学组长白当了！
* [“……嗯，约在天台。”] // 无数值
    # exp:xm_grin who:xiaoman
    陈小满：哇哦，旧钟楼天台！日落！转学生最后一天！这配置简直像青春电影大结局好吗！

-
# exp:xm_soft who:xiaoman
小满把双手插进校服裤兜里，难得正经地看着我。
陈小满：展板收尾的事交给我就行，剩下的垃圾我也包了，不用你留下来扫地。
# motion:xm_pat who:xiaoman
陈小满：去吧，不去你会后悔的。

# exp:xm_grin who:xiaoman
陈小满：——不过要是真成了，暑假请我喝三杯加满珍珠的芝士奶盖，少一颗珍珠我都记账上啊！
# motion:xm_wave who:xiaoman
# char_out:xiaoman

小满冲我晃晃手，扛起墙角那卷收展板的编织袋，一溜烟钻进了散场的人群里。
礼堂的高窗外，夏天的白昼正在一点点向傍晚倾斜。

-> day5_corridor_go

=== day5_corridor_go ===
# bg:corridor time:dusk trans:fade
# bgm:stop fade:1.5
# amb:cicada vol:0.4
# amb:wind vol:0.55
# sfx:school_bell
# wait:1.2

下午四点半。
放学铃在空荡荡的教学楼里拖出很长的回声，随后彻底归于安静。
大多数学生结业式一散就欢呼着冲出了校门，整栋楼只剩下风穿过走廊窗户的呼呼声，和不知疲倦的晚蝉。

夕阳已经压得很低，把整条走廊的墙壁染成了一片近乎灼热的橘红。
我站在楼梯口，拿出手机按亮屏幕。

# sfx:ui_open
聊天界面停留在昨晚深夜的那一条消息上：
「江屿：明天日落的时候，你能来天台吗？」

{
- ignoredKeyMessage:
    消息右下角安静地躺着“已读”两个字，下面是一片空白。
    （昨晚我没回。今天早上江屿也说“不想来也没关系”……现在上去，{JY_TA}还会站在那里吗？）
- truthRoute:
    （今天是第七次周五。日落是在 17:47。外婆相机里只剩下最后一张相纸。）
    （如果我上去，这一次应该就能结束了。）
- else:
    （明天江屿就要坐火车离开青川了。如果现在走下楼梯，大概就真的再也见不到了吧。）
}

楼梯向上，是通往旧钟楼天台的铁门，门缝里透着越来越浓的晚霞。
楼梯向下，是通往校门口的林荫道，走出去就是暑假，和无数个再也不会被打扰的普通明天。

// 节点 D5-GO：放学后赴约选择（严格对齐设计圣经 §7）
* [走上楼梯，去旧钟楼天台]
    ~ wentToRooftop = true
    # sfx:footsteps
    我把手机塞回口袋，深吸一口气，迈上了通往天台的最后一段台阶。
    每上一级，外面的海风声就更清楚一分。
    -> day5_rooftop_monologue

* [转身下楼，直接回家]
    ~ wentToRooftop = false
    # sfx:footsteps
    （……算了。）
    （反正明天就要走了。有些话，本来也没必要非要当面说清楚吧。）
    我按熄手机屏幕，背过身，顺着长长的阴影一步一步走下楼梯。
    身后天台的方向被关在了厚重的水泥墙后。
    -> ending_be_no_show

=== day5_rooftop_monologue ===
# bg:rooftop time:dusk trans:fade
# amb:rooftop_wind vol:0.65
# amb:cicada vol:0.25
# bgm:finale layer:1 fade:3.0
# sfx:footsteps

推开沉重的铁门，带着海盐味的晚风立刻扑面而来。
旧钟楼的锈色表盘悬在西边的天空底下——虽然机械指针早就不走了，但数字投影般的黄昏时刻静静浮在画面一角：**17:40**。
离太阳彻底落进海面，还有七分钟。

铁丝网边站着一个逆光的身影。晚风把{skin == "A":校服衬衫的衣摆|肩头的发梢与衣角}吹得轻轻扬起。
那台老旧的拍立得安静地挂在胸前。

# char:jiangyu pos:center in:fade
# motion:turn_back who:jiangyu
听见铁门合上的声音，江屿转过身来。

// ====== 入场寒暄差分：ignoredKeyMessage × truthRoute ======
{
- ignoredKeyMessage:
    # exp:surprised who:jiangyu
    # motion:surprise_back who:jiangyu
    江屿：……{YOU_NAME}？
    # exp:shy who:jiangyu
    # motion:look_away who:jiangyu
    江屿：我以为……昨晚你没回复，今天就不会上来了。
    江屿：……谢谢你还是来了。

- truthRoute:
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    江屿：你来了。比前六次……都要准时一点。
    江屿：钟楼这边风大，往里站一点吧。

- else:
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    江屿：……你来了。
    江屿：我就猜结业式散得早，你应该不会迟到。
}

我走到铁丝网旁，和江屿并排望向西边。
远处的大海被夕阳铺成一条晃眼的橙金色光带，天空正从明亮的橘红一点点过渡到深邃的晚空紫。
时间跳到 **17:41**。

江屿沉默了几秒，手指轻轻搭在拍立得的黑色机身上，像是在确认某种终于抵达终点的实感。

// 分流至【真相线独白】与【日常线独白】两套完整剧本
{
- truthRoute:
    -> day5_monologue_truth
- else:
    -> day5_monologue_normal
}


// ============================================================
// 分支 1：真相线完整独白（truthRoute == true）
// ============================================================
=== day5_monologue_truth ===
# bgm:finale layer:2 fade:2.0
# exp:serious who:jiangyu
# motion:look_away who:jiangyu

江屿：……其实今天一整个下午，我都在想，站在这里以后第一句话该怎么开头。
江屿：昨天在雨里告诉你真相之后，我反而不知道怎么演那些平时练熟的开场白了。
# exp:sad who:jiangyu
江屿：第一次的时候，我就在这里等你。你来了，我们一起看日落。
江屿：那时候我其实只是想说——开学那天，你在图书馆帮我找过一本放错架的书，我一直记得。

// ------ 节点 D5-AN1（真相线）：锚点词「说出口」，正确手势 down ------
# sfx:anchor_glow
# anchor:说出口 type:down node:D5-AN1
江屿：可是话到了嘴边，听见风这么大，想说的话……到最后也没说出口。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:tear_smile who:jiangyu
    # motion:nod who:jiangyu
    江屿：（感受到你安静专注的倾听，肩膀微微松了下来）……嗯。你这样看着我听，我好像没那么慌了。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:calm who:jiangyu
    # motion:nod who:jiangyu
    江屿：……嗯，那时候太胆小了。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……抱歉，这个时候说这种话，确实有点太沉重了吧。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……呃，等一下，让我把这一句说完。
- else:
    // miss
    # exp:sad who:jiangyu
    江屿轻轻呼出一口气，目光继续落在远方的海平线上。
}

# exp:serious who:jiangyu
江屿：然后太阳沉下去了，我慌乱地按下快门。
江屿：再睁开眼的时候，闹钟响了，日历又变回了周一早上六点五十。
江屿：一开始我以为在做梦。第二次，我不敢乱动任何事，周五为了验证，又拍了一次。

{ fateChoice == "changed":
    # exp:smile who:jiangyu
    江屿：直到这周三晚上在便利店——你故意没有按那张旧照片的样子拍。那时候我才真正明白，这一周并不是死胡同。
}

# exp:shy who:jiangyu
# motion:shy_down who:jiangyu
江屿：第三次我太急了，吓到了你；第四次、第五次，我换着法子想让你记住我。转学第一天故意直接叫你的名字，假装在天台偶遇……

// ------ 节点 D5-AN2（真相线）：锚点词「日记」，正确手势 up ------
# sfx:anchor_glow
# anchor:日记 type:up node:D5-AN2
江屿：……还有，7 号座位的日记……是我写的。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:shy who:jiangyu
    # motion:think who:jiangyu
    江屿：（被你轻轻追问，耳根泛起一点红）……嗯，因为第五轮的时候我太早承认，你觉得我在捉弄你。所以这一次，我一直不敢当面认领，只敢每天放学后偷偷去翻抽屉。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile who:jiangyu
    # motion:think who:jiangyu
    江屿：对，每次写回信的时候，我都反复改了好几遍草稿。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……是不是觉得我偷偷放本子在抽屉里，很奇怪？
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:surprised who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：你、你早就猜到了吗……可我还没说完呢。
- else:
    // miss
    # exp:calm who:jiangyu
    江屿垂下眼睑，手指轻轻摩挲着相机边缘的磨损痕迹。
}

# bgm:finale layer:3 fade:2.0
时间跳到 **17:43**。天空的橙红开始泛出深紫的边缘。

# exp:sad who:jiangyu
# motion:look_away who:jiangyu
江屿：第六次其实很顺利。我们聊了很多，我甚至以为那一次一定能说出再见和喜欢。
江屿：可站到这片晚霞下面，一想到明天就是周六，一想到我坐上火车以后，你很快就会把我忘掉……
{ clue_recall:
    江屿：周二晚上那条被你看见又撤回的消息——“这次你也会忘记吗”——其实是我替第六轮的自己问的。
}

// ------ 节点 D5-AN3（真相线）：锚点词「日落」，正确手势 tap ------
# sfx:anchor_glow
# anchor:日落 type:tap node:D5-AN3
江屿：可每次走到这里，我还是只会拍下日落。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:tear_smile who:jiangyu
    # motion:look_at who:jiangyu
    江屿：（对上你共鸣的眼神，眼眶微微发亮）……原来你真的懂。我不是喜欢日落，我只是太怕这一周结束，才一次次把它锁在 17:47。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    江屿：……嗯。六次了，每一张都是同一片海，同一片晚霞。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……嗯，我也知道一直躲在过去里很蠢。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……别打断，再让我逃避一次，我就真的说不下去了。
- else:
    // miss
    # exp:sad who:jiangyu
    晚风掠过铁丝网，发出一阵细微的金属轻响。
}

# bgm:finale layer:4 fade:2.0
# motion:camera_raise who:jiangyu
# exp:serious who:jiangyu
江屿缓缓举起挂在胸前的拍立得。
机背小小的计数窗在夕阳下反着暗淡的光，里面清楚地显示着一个白色的数字：**1**。

// ------ 节点 D5-AN4（真相线）：锚点词「最后一张」，正确手势 right（perfect 额外 A+1） ------
# sfx:anchor_glow
# anchor:最后一张 type:right node:D5-AN4
江屿：这是最后一张了。

{
- lastJudge == "perfect":
    ~ S += 3
    ~ A += 1
    # sfx:judge_perfect
    # fx:zoom_in
    # exp:shy who:jiangyu
    # motion:look_at who:jiangyu
    我往前轻轻迈了半步，肩膀几乎要碰到江屿的衣袖。风好像一下子被挡在了身后。
    江屿呼吸微微一顿，没有后退，只是把举着相机的手放低了一寸。
    江屿：……离得这么近，相机都要失焦了。不过……这一次，不想躲了。
    # fx:zoom_out
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:shy who:jiangyu
    # motion:look_away who:jiangyu
    我靠近了一点，江屿轻轻抿住嘴角，声音低了几分。
    江屿：……嗯，用完这张，就真的没有“下次”了。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……我现在笑不出来，{YOU_NAME}。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：等等……手别碰快门，还没到时间。
- else:
    // miss
    # exp:serious who:jiangyu
    江屿的手指停在冰凉的快门键边上，没有按下去。
}

时间跳到 **17:45**。
太阳的下缘已经轻轻吻上了海平线。天台的光线柔得像一层橘色的薄纱，把江屿的睫毛照得近乎透明。

# cg:cg_rooftop_sunset
# exp:tear_smile who:jiangyu
# motion:look_at who:jiangyu
江屿慢慢转过身，第一次毫无保留地正对着我，声音轻得几乎被风吹散：

// ------ 节点 D5-AN5（真相线）：锚点词「害怕」，正确手势 down ------
# sfx:anchor_glow
# anchor:害怕 type:down node:D5-AN5
江屿：我很害怕……这一次也一样。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:tear_smile who:jiangyu
    # motion:tear_smile who:jiangyu
    江屿：（眼眶里亮晶晶的光没有落下来，反而化成了一点极轻的笑）……但你没有移开眼睛。谢谢你一直听到这里，{YOU_NAME}。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:sad who:jiangyu
    # motion:nod who:jiangyu
    江屿：……嗯。明明已经练习了六周，站在你面前还是会发抖。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……抱歉，让你看见我这么狼狈的样子。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……嗯，我闭嘴了。
- else:
    // miss
    # exp:sad who:jiangyu
    江屿垂下眸子，指尖微微收紧。
}

-> day5_longest_silence


// ============================================================
// 分支 2：日常线完整独白（truthRoute == false）
// ============================================================
=== day5_monologue_normal ===
# bgm:finale layer:2 fade:2.0
# exp:calm who:jiangyu
# motion:look_away who:jiangyu

江屿：礼堂里林老师已经说过了吧……我明天一早的火车，要跟家里搬去下一个城市了。
江屿：其实刚转来青川的时候，我压根没打算跟谁变熟。反正只待一学期，走的时候越安静越好。
# exp:sad who:jiangyu
江屿：以前每次转学都是这样。课桌清空，校牌一交，连回头看一眼都觉得多余。

// ------ 节点 D5-AN1（日常线）：锚点词「说出口」，正确手势 down ------
# sfx:anchor_glow
# anchor:说出口 type:down node:D5-AN1
江屿：可偏偏是这最后一周……有些话，我一直没说出口。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:smile who:jiangyu
    # motion:nod who:jiangyu
    江屿：（见你安静点头倾听，紧绷的嘴角柔和了下来）……嗯。还好你愿意站在这里听我慢慢讲。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:calm who:jiangyu
    # motion:nod who:jiangyu
    江屿：……我平时嘴笨，不擅长这种告别。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……嗯，突然说这些确实有点突兀，抱歉。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……等一下，给我一点时间，我怕一打岔又缩回去了。
- else:
    // miss
    # exp:calm who:jiangyu
    江屿望向远处渐渐染红的云层，停顿了片刻。
}

# exp:shy who:jiangyu
# motion:shy_down who:jiangyu
江屿：其实开学没多久，我就在图书馆见过你了。有一次我找一本书找了半天，你顺手从高架子上帮我拿下来，说完“不用谢”就走了。
江屿：我那时候没敢问你的名字，后来听见别人喊你，就一直记着了。
江屿：研学周分到同一组的时候，我真的觉得……好像老天爷给了我一次补考的机会。

// ------ 节点 D5-AN2（日常线）：锚点词「日记」，正确手势 up ------
# sfx:anchor_glow
# anchor:日记 type:up node:D5-AN2
江屿：对了……7 号座位的日记……是我写的。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:shy who:jiangyu
    # motion:think who:jiangyu
    江屿：（被你追问，略带窘迫地笑了一下）……本来觉得当面搭话太生硬，想着要是你也喜欢写字，也许能通过纸页多聊几句。没想到你真的每次都认真回了。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:smile who:jiangyu
    # motion:think who:jiangyu
    江屿：嗯，每次放学后看你留下的字，我都觉得这学期没有白来。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……是不是觉得我偷偷玩匿名信有点幼稚？
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:surprised who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：啊、你猜出来了？……我其实还想假装神秘多维持两秒的。
- else:
    // miss
    # exp:shy who:jiangyu
    江屿把视线移回栏杆外，耳尖被夕阳映得通红。
}

# bgm:finale layer:3 fade:2.0
时间跳到 **17:43**。整座海边小城的屋顶都被染成了温柔的蜂蜜色。

# exp:sad who:jiangyu
# motion:look_away who:jiangyu
江屿：我外婆把这台旧拍立得留给我的时候说，拍下来的东西，就不会真的消失。
江屿：所以我一直很迷信这件事。每次觉得舍不得一个地方、又不敢跟人说再见的时候，就会偷偷爬到高处拍照。

// ------ 节点 D5-AN3（日常线）：锚点词「日落」，正确手势 tap ------
# sfx:anchor_glow
# anchor:日落 type:tap node:D5-AN3
江屿：我拍了很多很多次日落。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    江屿：（迎上你共鸣的眼神，轻轻弯起眉眼）……嗯，你也觉得吧？太阳落下去的时候最好看，但也最让人觉得留不住。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:calm who:jiangyu
    # motion:look_at who:jiangyu
    江屿：总觉得只要快门按下去，傍晚就能停久一点。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……嗯，大概听起来挺无聊的吧，整天对着天拍。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……咳，让我说完这一句嘛。
- else:
    // miss
    # exp:calm who:jiangyu
    风吹过旧钟楼的檐角，远处海鸥发出两声很轻的啼鸣。
}

# bgm:finale layer:4 fade:2.0
# motion:camera_raise who:jiangyu
# exp:serious who:jiangyu
江屿举起那台拍立得，拇指轻轻滑过机背的计数窗。
计数窗里的白色小数字停在“1”。

// ------ 节点 D5-AN4（日常线）：锚点词「最后一张」，正确手势 right（perfect 额外 A+1） ------
# sfx:anchor_glow
# anchor:最后一张 type:right node:D5-AN4
江屿：这是最后一张了。

{
- lastJudge == "perfect":
    ~ S += 3
    ~ A += 1
    # sfx:judge_perfect
    # fx:zoom_in
    # exp:shy who:jiangyu
    # motion:look_at who:jiangyu
    我朝江屿的方向轻轻靠近了半步，风声在两人之间陡然变柔。
    江屿愣了一瞬，耳廓红得藏不住，却没有往旁边躲，反倒轻轻笑了一下。
    江屿：……你忽然靠这么近，我刚才背好的词全忘了。
    # fx:zoom_out
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:shy who:jiangyu
    # motion:look_away who:jiangyu
    我靠近了一点，江屿轻轻吸了一口气。
    江屿：……嗯，这一盒相纸，正好陪我走完在青川的最后一天。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:confused who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……这时候别逗我笑啦，我好不容易攒的勇气要散了。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：别急……我还没想好这一张要拍什么呢。
- else:
    // miss
    # exp:serious who:jiangyu
    江屿把相机垂回胸前，静静看着逐渐沉入海面的太阳。
}

时间跳到 **17:45**。
晚风忽然静了一瞬，像是连整座校园都在屏息等下一句话。

# cg:cg_rooftop_sunset
# exp:sad who:jiangyu
# motion:look_at who:jiangyu
江屿转过头来，夕阳在{JY_TA}瞳孔里映出两粒细碎的金光：

// ------ 节点 D5-AN5（日常线）：锚点词「明天」，正确手势 down ------
# sfx:anchor_glow
# anchor:明天 type:down node:D5-AN5
江屿：明天我就走了。

{
- lastJudge == "perfect":
    ~ S += 3
    # sfx:judge_perfect
    # exp:tear_smile who:jiangyu
    # motion:nod who:jiangyu
    江屿：（看着你温柔而笃定的眼神，紧锁的眉头慢慢舒展）……谢谢你。至少今天傍晚，不是我一个人站在这里。
- lastJudge == "good":
    ~ S += 1
    # sfx:judge_good
    # exp:sad who:jiangyu
    # motion:nod who:jiangyu
    江屿：……嗯。时间过得太快了。
- lastJudge == "wrongType":
    ~ A -= 2
    # sfx:judge_miss
    # exp:sad who:jiangyu
    # motion:awkward_smile who:jiangyu
    江屿：……哈哈，是啊，以后大概只能发消息了吧。
- lastJudge == "interrupt":
    ~ S -= 1
    # sfx:judge_miss
    # exp:flustered who:jiangyu
    # motion:interrupted who:jiangyu
    江屿：……嗯，我知道，不煽情了。
- else:
    // miss
    # exp:sad who:jiangyu
    江屿轻轻抿住唇，把没说完的半截话咽了回去。
}

-> day5_longest_silence

=== day5_longest_silence ===
# motion:hesitate_fingers who:jiangyu
# fx:vignette
# sfx:silence_tick

风突然大了一点，吹得天台边缘的铁丝网轻轻震颤。
江屿没有再说话，只是垂着眼，手指无意识地绞着相机挂绳。
那句卡在喉咙里的话，像是被七个黄昏的重量压得再也抬不起来。
而音乐正在一层一层褪去，只剩下我们两个人的呼吸，和钟楼上无声流逝的秒针。

// 节点 D5-K8：最长的沉默（倒计时 12 秒，6 秒出现迟疑选项，严格对齐设计圣经 §7）
# timer:12 hesitate:6 node:D5-K8

* [江屿，我……]
    ~ finaleSpokeFirst = true
    ~ A += 5
    # bgm:finale layer:4 fade:1.2
    # fx:vignette // 解除沉默暗角（柔和淡出至 0%）
    # exp:surprised who:jiangyu
    # motion:look_at who:jiangyu
    我向前迈出一步，打断了正在合拢的暮色。
    {YOU_NAME}：江屿，我——
    江屿猛地抬起头，瞳孔里映着满天燃烧的橙紫色晚霞，一眨不眨地看着我。

    // 6 词块当面告白拼写（无额外数值）
    # chips:喜欢你/别再拍日落了/我不想忘记你/一起走到周六吧/这一周很开心/以后也要见面
    {YOU_NAME}：{lastChipText}。

    {
    - lastChipTag == "confess_break":
        # exp:tear_smile who:jiangyu
        # motion:tear_smile who:jiangyu
        江屿怔在原地，像是整整六周的晚风终于在这一秒吹散了所有的乌云。
        {
        - truthRoute:
            江屿：……你知不知道，这一句话，我等了七个周一。
            江屿：明明发誓这一次要换我先开口的……结果还是让你抢先了。
            # exp:laugh who:jiangyu
            # motion:laugh_soft who:jiangyu
            江屿：（笑着抹了一下眼角）……嗯。我也喜欢你，{YOU_NAME}。这一次，绝对不会再拍日落了。
        - else:
            江屿：……你怎么会忽然说出这种话啊。
            江屿：我本来还以为，只有我一个人在偷偷舍不得这一周结束。
            # exp:shy who:jiangyu
            # motion:shy_down who:jiangyu
            江屿：……我也喜欢你。走之前能听见这句话，真的太好了。
        }

    - lastChipTag == "confess_pure":
        # exp:flustered who:jiangyu
        # motion:surprise_back who:jiangyu
        江屿的脸颊在夕阳下瞬间红透，差点没握稳手里的相机。
        # exp:shy who:jiangyu
        # motion:shy_down who:jiangyu
        {
        - truthRoute:
            江屿：……犯规了，{YOU_NAME}。明明是我重来了六次，最后反而是你先说出口。
            # exp:tear_smile who:jiangyu
            江屿：……我也喜欢你。从开学那天图书馆里开始，一直到第七个周五的现在。
        - else:
            江屿：……我、我本来准备了一大段词，结果被你一句全打乱了。
            # exp:smile who:jiangyu
            # motion:look_at who:jiangyu
            江屿：我也喜欢你，{YOU_NAME}。哪怕明天就要坐火车离开，我也想认真地告诉你。
        }

    - lastChipTag == "break_loop":
        # exp:tear_smile who:jiangyu
        # motion:look_at who:jiangyu
        江屿的指尖微微一松，挂在胸前的相机轻轻垂落回身前。
        {
        - truthRoute:
            江屿：……嗯。你说得对。停在周五的夕阳里，就永远见不到星期六了。
            江屿：谢谢你拉住我，{YOU_NAME}。……我其实一直想说，我喜欢你。不是因为重来了六次才喜欢，是因为喜欢你，才不甘心走完第一周。
        - else:
            江屿：……虽然你好像不知道自己在说什么，但你刚才那句话，真的救了我一命。
            # exp:smile who:jiangyu
            江屿：嗯，不拍日落了。我们一起把这最后几分钟过完吧。
        }

    - else:
        // warm_promise
        # exp:smile who:jiangyu
        # motion:laugh_soft who:jiangyu
        江屿绷了一整天的肩膀彻底放松下来，嘴角扬起一个很轻、很真的弧度。
        {
        - truthRoute:
            江屿：……嗯。这一周比前六次加起来还要开心。以后……一定要再见面，不要忘了我。
        - else:
            江屿：嗯，我也觉得这五天过得特别快。以后换了城市，我也会经常给你发消息的。
        }
    }

    -> day5_viewfinder_final

* [（伸手握住相机）] #late
    ~ finaleHeld = true
    ~ A += 3
    # bgm:finale layer:3 fade:1.5
    # fx:vignette // 解除沉默暗角（柔和淡出至 0%）
    # fx:zoom_in
    # exp:surprised who:jiangyu
    # motion:surprise_back who:jiangyu

    我没有说话。
    在暮色几乎把两人吞没的第六秒，我伸出手，轻轻覆在江屿紧握着拍立得的双手上。
    相机的旧金属外壳还留着夕阳烤过的余温，江屿的指尖却凉得厉害，在我碰上去的那一刻微微颤了一下。

    # exp:shy who:jiangyu
    # motion:look_at who:jiangyu
    江屿：……{YOU_NAME}？
    我顺着力道，把那台对准海平线的相机慢慢往下压了一点，直到镜头彻底离开快要沉下去的太阳。

    {
    - truthRoute:
        # exp:tear_smile who:jiangyu
        # motion:tear_smile who:jiangyu
        江屿低头看着我们交叠在一起的手，很久才轻声笑出来。
        江屿：……比说任何话都管用啊。
        江屿：原来只要有人按住这台相机，我就不会再想着逃回周一了。
        江屿：……{YOU_NAME}，我喜欢你。这一次，不用再借着重来的名义靠近你了。
    - else:
        # exp:shy who:jiangyu
        # motion:shy_down who:jiangyu
        江屿顺着我的手势垂下眼，耳尖烧得通红，却没有把手抽回去。
        江屿：……我的手是不是很冰？抱歉，站这里吹了太久风。
        # exp:smile who:jiangyu
        # motion:look_at who:jiangyu
        江屿：其实有些话我还是有点说不出口……但现在握着你的手，好像不说也传达到了。
    }
    # fx:zoom_out
    -> day5_viewfinder_final

* [（保持沉默）] #silence
    ~ finaleSilent = true
    ~ Q += 1
    // 沉默契合度视觉彩蛋：一片极淡的叶子随风飘过画面
    # amb:rooftop_wind vol:0.9
    # wait:1.5
    十二秒走完了。
    风从海的那边吹过来，卷起一片不知从哪棵梧桐树飘来的淡金色叶子，在两人之间轻轻打了个旋，又落向教学楼下的暮色。
    谁都没有出声，可天台上一点也不尴尬——仿佛我们原本就不需要用言语去填满这片晚风。
    -> day5_after_silence

=== day5_after_silence ===
// 节点 D5-K8b：沉默之后的分支判定
// 严格对齐设计圣经 §7 & §8 resolveEnding(s) 优先级：
// 当且仅当 A >= 30 且 diaryCount == 5 且 Q >= 5 时，跳过取景直接进入隐藏结局 HE（photoTarget 保持 null）
// 若不满足（包含极端低心意 A < 30 情况），则由江屿先开口并进入 D5-VF2，最终交由 ending_router 统一裁定
{
- A >= 30 and diaryCount == 5 and Q >= 5:
    ~ photoTarget = "" // 对应 JS 状态中的 null（未拍摄最后一张相纸）
    # exp:smile who:jiangyu
    # motion:look_at who:jiangyu
    # wait:1.0
    江屿静静看了我很久。
    没有慌张，没有等不到答案的失落——反而像是终于确认了什么，轻轻把相机垂回胸前，连快门看也没看一眼。
    江屿：……嗯。果然和你在一起的时候，不说话也可以。
    -> ending_he

- else:
    # bgm:finale layer:2 fade:2.0
    # exp:shy who:jiangyu
    # motion:look_at who:jiangyu
    江屿轻轻呼出一口气，反倒先笑了出来。
    江屿：……那，我先说吧。
    # wait:0.8
    {
    - truthRoute:
        # exp:tear_smile who:jiangyu
        江屿：前六次，我每次都在等一个恰到好处的时机，等风停，等你先看我一眼。
        江屿：可其实从来没有什么完美时机。{YOU_NAME}——我喜欢你。
        江屿：不是在六次循环里演练出来的那句话，是此时此刻，站在第七个周五的晚风里，真的想让你听见的话。
    - else:
        # exp:smile who:jiangyu
        江屿：其实这周每天都很高兴。从周一第一次在组里叫出你的名字，到昨晚下大雨一起躲在公交站。
        江屿：明天就要离开青川了……但我很高兴，在这里的最后一周，是和你一起度过的。
        # exp:shy who:jiangyu
        江屿：……我喜欢你，{YOU_NAME}。不说出来的话，我上火车以后大概会后悔一整个夏天。
    }
    -> day5_viewfinder_final
}

=== day5_viewfinder_final ===
# motion:hand_over who:jiangyu
# exp:smile who:jiangyu

江屿摘下脖子上的相机背带，双手托着那台有些沉甸甸的旧拍立得，递到了我面前。
机背计数窗里那个小小的“1”，在晚霞里泛着微弱的白光。

江屿：最后一张相纸，交给你来按吧。
# exp:serious who:jiangyu
# motion:look_at who:jiangyu
江屿：……只是，拜托一件事。
江屿：别拍日落了。日落……我已经拍过太多次。

我接过相机。机身还带着江屿掌心的温度。
钟楼上的数字跳到了 **17:46:45**。太阳只剩最后半轮悬在海面之上。
我举起拍立得，把眼睛凑上了窄窄的光学取景框。

// 节点 D5-VF2：最后一张相纸取景交互（严格对齐设计圣经 §7）
# viewfinder:final

* [对准海面上的日落按下快门]
    ~ photoTarget = "sunset"
    取景框缓缓滑向西边。
    那轮快要彻底熄灭的夕阳填满了整个画面，炽热、耀眼，把周围的一切都烧成了剪影。
    耳边传来江屿极轻的一声吸气——
    {
    - truthRoute:
        江屿：……{YOU_NAME}？
        江屿：……嗯。还是日落啊。
    - else:
        江屿：……等等，对着太阳会过曝的——
    }
    指尖还是按了下去。
    # sfx:shutter
    # fx:shutter_flash
    -> ending_router

* [对准逆光中的江屿按下快门]
    ~ photoTarget = "jiangyu"
    取景框慢慢移开太阳，稳稳停在了站在栏杆边的江屿身上。
    夕阳落在{JY_TA}身后，给发梢和校服肩线镀上了一层毛茸茸的暖金。
    透过小小的玻璃框，我看见江屿愣了一瞬，下意识抬手想挡住脸，又在半空中停住。
    # exp:shy who:jiangyu
    江屿：……怎么对着我啊。风把头发都吹乱了。
    {
    - A >= 65:
        # exp:smile who:jiangyu
        江屿轻轻放下手，迎着镜头弯起眼睛：……好吧，那你拍好看一点。
    - A >= 30:
        # exp:smile who:jiangyu
        江屿有些不好意思地抿唇笑了一下：……好吧，当作临别纪念吗。
    - else:
        # exp:sad who:jiangyu
        江屿的笑容顿在嘴角，垂下眼轻声道：……逆光太重了，大概什么也拍不出来吧。
    }
    # sfx:shutter
    # fx:shutter_flash
    # sfx:polaroid_eject
    -> ending_router

* [点击翻转镜头，把两个人一起框进画面按下快门]
    ~ photoTarget = "both"
    # sfx:camera_flip
    我没有对着太阳，也没有只停在江屿身上。
    我把拍立得倒转过来，拉着江屿的手腕往自己这边带了一步，让镜头同时对准了我们两个人。
    # exp:surprised who:jiangyu
    # motion:surprise_back who:jiangyu
    江屿：哎——？！等一下，这么近两个人都挤进去了——
    {YOU_NAME}：别动，笑一下！
    # exp:laugh who:jiangyu
    # motion:laugh_soft who:jiangyu
    {
    - truthRoute and finaleSpokeFirst and S >= 50:
        江屿先是一怔，随即忍不住笑出声，微微偏过头靠过来，肩膀贴上了我的肩膀。
        江屿：……真是拿你没办法。那这一次，日落就当背景吧。
    - A >= 30:
        江屿红着耳尖凑近了一寸，在快门落下的前一拍，对着镜头露出了这一周里最松弛的笑容。
        江屿：……三、二、一。
    - else:
        江屿微微一僵，礼貌地配合着往镜头里凑了半寸，嘴角勉强提起来一点，眼神却还隔着一层没化开的雾。
    }
    # sfx:shutter
    # fx:shutter_flash
    # sfx:polaroid_eject
    -> ending_router


// ============================================================
// 统一结局判定路由（与设计圣经 §8 resolveEnding(s) 逐行严格等价）
// ============================================================
=== ending_router ===
{
- not wentToRooftop:
    -> ending_be_no_show
- photoTarget == "sunset":
    -> ending_be_sunset
- A < 30:
    -> ending_be_low_affection
- finaleSilent and diaryCount == 5 and Q >= 5:
    -> ending_he
- truthRoute and S >= 50 and finaleSpokeFirst and photoTarget == "both":
    -> ending_te
- A >= 65:
    -> ending_ge
- else:
    -> ending_ne
}

=== ending_te ===
# bgm:stop fade:0.8
# amb:rooftop_wind vol:0.55
# wait:1.5

快门闪白退去后，天台安静得只听得见拍立得吐纸时细微的马达声。
滋——的一声，那张承载了最后一次机会的白边相纸缓缓滑出机身。

我屏住呼吸。身旁的江屿也僵在原地，指尖轻轻攥着我的袖口，死死盯着头顶那座旧钟楼。
没有眩晕。
没有磁带倒转的嗡鸣。
一秒，两秒，三秒——

# sfx:clock_bell
远处校门外的报时钟敲了一下。画面角落的数字轻轻跳动：
**17:47 → 17:48**。

太阳彻底沉进了海平线，天边浮起第一颗极淡的星。
时间没有回到周一。

# bgm:end_te layer:1 fade:2.5
# exp:tear_smile who:jiangyu
# motion:tear_smile who:jiangyu
江屿低头看着手里渐渐显出轮廓的相纸，眼泪终于掉下来一滴，砸在照片的白边上，又立刻笑着胡乱擦掉。

# sfx:photo_develop
# fx:polaroid_develop
# cg:cg_te
# photo:10
拍立得在晚风里显影完成。
构图歪得一塌糊涂——两个人的脸几乎贴在一起挤满了整张画幅，我笑得眼睛弯起来，江屿睁大眼微微偏着头，耳根通红，嘴角却忍不住往上翘。
至于我们身后的第七次日落，早已被两个人的肩膀挡得严严实实，只糊成背景里一片温暖得发光的橙紫色光晕。

# bgm:end_te layer:3 fade:2.0
江屿：……成功了。
江屿：外婆没骗我。相机只会把人带回没说出口的那一天。
江屿：我们拍的不是日落，是彼此。
{YOU_NAME}：那这次，真的不用再重来了。
# exp:laugh who:jiangyu
# motion:laugh_soft who:jiangyu
江屿：嗯。第七次日落，终于真正结束了。

# fx:fade_white
# wait:1.5
// ====== 转场：次日清晨（周六 07:15，卧室）======
# bg:bedroom time:morning trans:white
# bgm:end_te layer:2 fade:2.0
# amb:cicada vol:0.4

第二天醒来的时候，没有刺耳的六点五十闹钟。
阳光落满天花板，窗外海风吹过树梢的声音比任何一天都要轻快。

# sfx:phone_vibrate
# sfx:msg_jiangyu
枕边的手机轻轻震了一下。屏幕自动亮起。
# phone:open app:chat with:jiangyu
顶部日期栏清清楚楚地写着：**7 月 · 星期六**。

# msg from:jiangyu typing:1.2 delay:0.5
江屿：早安。今天是星期六。

// 无数值温情短回复
# chips:早安/星期六快乐/我马上出门去车站
* [发送回复] // 无数值
    # sfx:msg_send
    {YOU_NAME}：{lastChipText}
    # msg from:jiangyu typing:1.5 delay:0.6
    江屿：不急。九点半的车，我在二号站台等你。

- # phone:close
# fx:fade_black
# wait:1.0

// ====== 转场：周六上午 09:20，青川车站站台 ======
# bg:station time:morning trans:fade
# bgm:end_te layer:4 fade:2.0
# amb:station vol:0.5

海边小城的火车站很旧，月台顶棚挡不住盛夏明亮的晨光。
远处传来列车进站前的广播提示音，白蓝相间的车身缓缓停靠在铁轨旁。

# char:jiangyu pos:center in:walk
# exp:smile who:jiangyu
# motion:idle_breath who:jiangyu
江屿背着装满书本和行李的双肩包站在车门前。那台没有相纸的旧拍立得依然好好挂在胸前。

# motion:hand_over who:jiangyu
江屿从衣袋里摸出昨晚那张拍立得，翻到背面给我看——白色的背面用黑色水笔工整写着一行小字：
「给坐在 7 号座位的 {YOU_NAME}：下一个夏天，换一盒新的相纸。」

江屿：这张放你那里。等我到了新学校安顿好，就买新相纸寄过来。
{YOU_NAME}：那说好了。不是“下次吧”，是下一个夏天。

# exp:laugh who:jiangyu
# motion:laugh_soft who:jiangyu
江屿：嗯，绝不说“下次吧”。
江屿：每天晚上十点，青柠见。再也不撤回消息了。

站台铃声响起，车门开始提示即将关闭。
江屿退后一步踏上车厢门槛，却没有马上转身，而是站在明亮的晨风里朝我用力挥了挥手。

# exp:smile who:jiangyu
# motion:wave_goodbye who:jiangyu
江屿：{YOU_NAME}，暑假快乐！——下一个夏天见！

车门缓缓合拢，列车拉响一声清越的汽笛，载着盛夏的阳光驶向远方。
我握紧手里那张还带着余温的照片，抬头望向辽阔的蓝天。
这一次，所有的风都吹向了明天。

# wait:1.8
# fx:fade_black
# wait:1.0
【TRUE END · 第七次日落】
（已收集拍立得 #10「第七次日落」· 已解锁「第八周目：江屿视角插页」）
~ anyEndingCleared = true
-> END

=== ending_ge ===
# bgm:end_ge layer:1 fade:2.5
# amb:rooftop_wind vol:0.55
# wait:1.0

快门声落下，夕阳的最后一道余晖温柔地漫过铁丝网。
拍立得吐出最后一张相纸。钟楼的时间安静地跨过 17:47，海风吹散了天台积攒一整天的热气。

# exp:smile who:jiangyu
# motion:look_at who:jiangyu
江屿低头看了一眼慢慢显出色彩的照片，轻轻呼出一口气，将那台旧相机小心收进了随身的帆布包里。
从始至终，那枚镜头没有再对准过西边的太阳。

{
- photoTarget == "jiangyu":
    江屿：……你把最后一张相纸用在我身上了啊。
    {YOU_NAME}：不是你说的吗，拍下来的东西就不会消失。
    # exp:shy who:jiangyu
    # motion:shy_down who:jiangyu
    江屿：……嗯。那你可要收好了，弄丢了我会生气的。
- else:
    // photoTarget == "both"（但未满足 TE 条件，例如日常线或未先开口或 S<50）
    江屿：……拍得有点歪，不过我很喜欢。
    # exp:shy who:jiangyu
    江屿：这样我到了新城市，就不会只剩风景照可以看了。
}

# bgm:end_ge layer:3 fade:2.0
天彻底暗下来之前，我们并肩走下教学楼的楼梯。
走廊里亮起暖黄色的感应灯，谁也没有再提“告别”两个字，只是一步一步把回家的路走得很慢。

# fx:fade_black
# wait:1.2
// ====== 转场：周六上午 09:20，青川车站站台 ======
# bg:station time:morning trans:fade
# bgm:end_ge layer:4 fade:2.0
# amb:station vol:0.5

星期六的早晨比昨天还要晴朗。
青川站的月台上飘着淡淡的海风，检票口人来人往。

# char:jiangyu pos:center in:walk
# exp:smile who:jiangyu
# motion:look_at who:jiangyu
江屿拉着半人高的行李箱站在车厢门外，把耳机的一边轻轻摘下来。

江屿：到了那边以后，大概会很忙，高三模拟考肯定比这边还多。
{YOU_NAME}：那你也得记得回我消息，不准已读不回。
# exp:laugh who:jiangyu
# motion:laugh_soft who:jiangyu
江屿：这句话好像该我说才对吧？……好，我保证。周末有空就打语音，放寒假我买最早一班车回来。

# sfx:photo_develop
# fx:polaroid_develop
# cg:cg_ge
# photo:11
晨光穿过站台顶棚的缝隙落在我们肩上。
江屿站在即将启程的列车旁，抬手轻轻理了理被风吹乱的碎发，笑着朝我挥手。
这一刻没有拍立得快门声，却像一帧永远不会褪色的底片，稳稳印在了记忆里。

# motion:wave_goodbye who:jiangyu
江屿：回去吧，太阳快晒人了。……晚风起的时候，记得给我发消息。
# char_out:jiangyu

列车缓缓启动，窗口里那道挥动的手臂越变越小，直到汇入远方海天交界的白光里。

// ====== 片尾彩蛋：图书馆 7 号座位的日记最后一页 ======
# fx:fade_black
# bgm:end_ge layer:1 fade:2.5
# wait:1.5
# bg:library_seat7 trans:fade
# amb:library_quiet vol:0.5
# diary:open page:5
# sfx:page_flip

暑假第一周的某个午后，值日归还钥匙前，我顺路最后一次拉开了 7 号座位的抽屉。
那本无名日记本不见了——江屿大概把它带上了火车。
只在抽屉最底层的角落里，静静躺着一张从本子最末页小心撕下来的纸角，上面是江屿工整得近乎温柔的字迹：

「**第七次，终于不用再重来了。**」

# wait:1.5
{
- not truthRoute:
    （我盯着那行字看了很久，怎么也没想明白“第七次”是指什么。）
    （或许只是江屿搬过七次家，或者拍过七次青川的晚霞吧。我笑着把纸角夹进笔记本里，合上了抽屉。）
    （有些秘密，留在晚风里刚刚好。）
- else:
    （我把那张轻飘飘的纸角贴在掌心，忍不住轻轻笑出了声。）
    （七个周一的循环，终于在温柔的晚风里真正画上了句号。）
}

# diary:close
# wait:1.5
# fx:fade_black
# wait:1.0
【GOOD END · 晚风】
（已收集拍立得 #11「站台」· 已解锁「第八周目：江屿视角插页」）
~ anyEndingCleared = true
-> END

=== ending_ne ===
# bgm:end_ne layer:1 fade:2.5
# amb:rooftop_wind vol:0.5
# wait:1.0

快门声响过，拍立得吐出最后一张带着微温的相纸。
17:47 平静地滑进了傍晚的暮色里。没有奇迹发生，也没有什么被强行挽留。

# exp:smile who:jiangyu
# motion:look_at who:jiangyu
江屿接过慢慢显影的照片看了一眼，弯起嘴角笑了笑，把相机背带重新绕回肩上。

江屿：拍得挺好的。谢谢你今天陪我上来看最后一次日落。
江屿：……对了，差点忘了这个。

# motion:hand_over who:jiangyu
# sfx:paper_slide
江屿从书包夹层里抽出一张折得整整齐齐的彩色内页——是早上小满硬塞给全组人的高中同学录。
江屿：我写好了。明天早上火车太早，就不用特意跑去车站送我啦。
{YOU_NAME}：……一路顺风，江屿。
# exp:smile who:jiangyu
# motion:wave_goodbye who:jiangyu
江屿：嗯。你也保重，{YOU_NAME}。研学周这几天，真的很开心。
# char_out:jiangyu

我们在教学楼楼下分道扬镳。江屿的背影很快溶进街角初亮的路灯光里。

# fx:fade_black
# wait:1.2
// ====== 转场：同学录留言全文展示 ======
# bg:bedroom time:night trans:fade
# bgm:end_ne layer:3 fade:2.0
# amb:night_room vol:0.4
# sfx:page_flip

回到家，我拧亮台灯，把那页纸夹进同学录，一字一句读完。

# sfx:photo_develop
# fx:polaroid_develop
# cg:cg_ne
# photo:12
淡蓝色的方格纸上，每一栏都填得一丝不苟：
> **姓名**：江屿
> **星座 / 爱好**：拍照、看云、躲在安静的角落
> **最难忘的校园地点**：图书馆 7 号座位、旧钟楼天台
> **给你的留言**：
> “其实一开始我并不擅长交朋友，也习惯了每次转学都悄悄离开。
> 谢谢你这一周，让我觉得没有白来。
> 以后如果再看见好看的日落，我会拍下来发朋友圈的。
> 祝你高三顺利，天天开心。
> ——江屿 · 写于青川的最后一个周五”

（我摸了摸纸页右下角用铅笔画的一台迷你小相机，心里又酸又暖。）
（虽然我们之间好像还差了一步没迈出去，但至少，我们成了彼此青春里真实路过的好朋友。）

# wait:1.2
// ====== 转场：暑假某天，青柠朋友圈 ======
# bg:bedroom time:night trans:fade
# sfx:phone_vibrate
# phone:open app:moments

暑假过到第三周的傍晚，我百无聊赖地刷着「青柠」朋友圈。
刷新出来的第一条，是江屿发的动态——时间是十五分钟前，定位在几百公里外的一座陌生城市。

配图是一张高楼缝隙间染成橙紫色的晚霞。照片构图很稳，像极了那天在青川天台看过的颜色。
配文只有短短七个字：
「**江屿**：今天这边的风很晚。」

下面已经躺着陈小满抢到的沙发评论：
「**陈小满**：哇塞大摄影师上线了！什么时候回青川请我们喝奶茶啊！」

// 无数值朋友圈轻互动
* [点一个赞，并在下面评论“晚霞很好看”] // 无数值
    # sfx:ui_click
    # sfx:msg_send
    我点亮了那颗小小的红心，敲下一行字发了出去。
    不到一分钟，通知栏亮起小红点：
    「江屿回复了你：青川的更好看一点。」
* [默默点一个赞] // 无数值
    # sfx:ui_click
    我点亮了那颗小小的红心，把这张照片存进了手机相册。

-
# phone:close
窗外传来夏日夜晚清脆的虫鸣。
那一整个礼拜的晚风，终究温柔地吹成了故事书里折起的一页。

# wait:1.5
# fx:fade_black
# wait:1.0
【NORMAL END · 同学录】
（已收集拍立得 #12「同学录」· 已解锁「第八周目：江屿视角插页」）
~ anyEndingCleared = true
-> END

// ============================================================
// BE 导入路径 A：未赴约（D5-GO 选择直接回家，wentToRooftop == false）
// ============================================================
=== ending_be_no_show ===
# bg:bedroom time:night trans:fade
# bgm:stop fade:1.5
# amb:night_room vol:0.45
# wait:0.8

我回到家，把书包丢在椅子上，拉上了窗帘。
手机安静地躺在书桌上。从四点半到现在，没有再响过一声。
墙上的挂钟一点一点走过五点半，五点四十五，五点四十七。

（大概……江屿已经下楼了吧。）

# fx:fade_black
# wait:1.0
// 视角切换：17:47 的旧钟楼天台（江屿独自一人）
# bg:rooftop time:dusk trans:fade
# amb:rooftop_wind vol:0.85
# char:jiangyu pos:center in:fade
# exp:sad who:jiangyu
# motion:idle_breath who:jiangyu

同一时刻，旧钟楼的天台上空无一人。
晚风吹得铁丝网哗哗作响。江屿独自站在栏杆边，低头看了一眼始终没有新消息弹出的手机屏幕，又缓缓抬头望向沉入海平线的夕阳。

江屿：……五点四十七了啊。
江屿：也是。本来就不该指望第七次会有什么不一样的。

# motion:camera_raise who:jiangyu
江屿慢慢举起那台只剩最后一张相纸的拍立得，将镜头对准了燃烧殆尽的落日。
手指搭在快门键上，轻微地抖了一下。

江屿：……抱歉。我还是不想就这样结束。
# motion:camera_shoot who:jiangyu
# sfx:shutter
# fx:shutter_flash
-> ending_be_common


// ============================================================
// BE 导入路径 B：拍下日落（D5-VF2 选 sunset）
// ============================================================
=== ending_be_sunset ===
# bgm:stop fade:0.5
# amb:rooftop_wind vol:0.8
# wait:0.8

刺目的白光从视野里一点点退去。
拍立得发出一声迟钝而干涩的机械声，缓缓吐出那张已经用完的最后一张相纸。

# char:jiangyu pos:center in:fade
# exp:sad who:jiangyu
# motion:look_at who:jiangyu
江屿站在我对面，没有去接那张相纸，只是静静地看着我。
晚霞在{JY_TA}瞳孔里一点点熄灭，最后只剩下一层薄薄的、近乎认命的灰。

{
- truthRoute:
    江屿：……我明明说过，别拍日落了。
    江屿：是不是连你也觉得……我们停在这一周比较好？
- else:
    江屿：……对着太阳按下去了啊。
    江屿：大概，我们本来就走不到明天吧。
}

# exp:tear_smile who:jiangyu
江屿极轻地扯了一下嘴角，像是在和某个即将消失的影子告别。
江屿：……好吧。那我们，周一见。
-> ending_be_common


// ============================================================
// BE 导入路径 C：心意不足（A < 30，即使未拍日落也因无法留住彼此触发黑片与回溯）
// ============================================================
=== ending_be_low_affection ===
# bgm:stop fade:0.6
# amb:rooftop_wind vol:0.8
# wait:0.8

快门按下了。拍立得慢吞吞地吐出那张白色的相纸。
我拿着它在风里轻轻晃了两下，等待画面显影。

一秒，五秒，十秒——
纸面上没有出现江屿的脸，也没有出现我们并肩的影子。
因为强烈的逆光，也因为彼此之间始终没有跨过的那道冷冰冰的距离，整张相纸迅速沉成了一片死寂的漆黑。

# char:jiangyu pos:center in:fade
# exp:sad who:jiangyu
# motion:look_away who:jiangyu
江屿低头看着那张什么也没留住的废片，肩膀一点点垮了下去。

江屿：……外婆说过，相机只会把人带回还没说出口的那一天。
江屿：看来这一周，我还是没能走到你身边啊。
江屿：……对不起，浪费了你这么多时间。这一次，再重来一遍的话，我一定会做得更好一点。
-> ending_be_common


// ============================================================
// BE 共同高潮：全黑相纸 -> VHS 倒带闪回 -> 断在第四音 -> 第 8 次周一 6:50
// ============================================================
=== ending_be_common ===
# sfx:polaroid_eject
# sfx:photo_develop
# fx:polaroid_develop
# cg:cg_be
# photo:13

那张拍立得相纸在暮色里显影完毕——里面没有任何景色、没有任何人影，只有一片吞噬光线的全黑。
紧接着，旧钟楼上方停滞了多年的锈色指针，发出一声刺耳的金属摩擦声，开始**逆时针**疯狂旋转。

# bgm:rewind layer:4 fade:0.3
# fx:rewind
# fx:shake
# sfx:rewind
天台的橙紫色天空像一卷被扯断的磁带，RGB 色彩剧烈错位，画面带着粗粝的 VHS 扫描线高速向后坍缩——

// 快速倒放前四天记忆碎片（每帧 0.35s 闪切，由导演模块同步配合 rewind 滤镜）
# bg:busstop time:rain trans:cut
# wait:0.35
# bg:konbini time:night trans:cut
# wait:0.35
# bg:rooftop time:noon trans:cut
# wait:0.35
# bg:library_seat7 trans:cut
# wait:0.35
# bg:studio_room time:morning trans:cut
# wait:0.35

# sfx:tape_stop
# bg:black trans:cut
# bgm:stop fade:0.1
# wait:0.8

所有声音戛然而止。
黑暗里响起一段孤零零的钢琴独奏——正是江屿的那段五音主旋律。

// 音频引擎指令：end_be 仅演奏 E5 -> G5 -> A5 -> G5（第 4 个音），强行切断收束音 D5，留出悬空未完的残响
# bgm:end_be layer:1 fade:0.2
# wait:3.8
# sfx:tape_stop
# bgm:stop fade:0.05

第四个音刚落，琴声像被一只手猛地按住琴键，生生断在了半空。
最后一个音符，没有落下。

# wait:1.5
漆黑的屏幕中央，一行冰冷而清晰的白色日历字样缓缓浮现：

**第 8 次 · 周一 6:50**

# wait:1.2
# sfx:alarm
刺耳而熟悉的闹钟声划破黑暗。

~ afterBE = true
~ beLoopCount += 1
~ anyEndingCleared = true
# wait:1.8
【BAD END · 已读·第八个周一】
（已收集拍立得 #13「（全黑）」· 已解锁「第八周目：江屿视角插页」及“第 8 次”重玩变化）
-> END

=== ending_he ===
# bgm:stop fade:1.0
# amb:rooftop_wind vol:0.5
# wait:1.2
# bgm:end_he layer:1 fade:2.5

天台上，一串清澈、缓慢的八音盒旋律仿佛随晚风轻轻落了下来。
江屿始终没有举起胸前那台旧拍立得。
相反，{JY_TA}弯下腰拉开靠在墙角的书包拉链，取出一本边角已经翻卷的牛皮纸笔记本，连同一支拧开笔帽的黑色水笔，轻轻递到我手里。

# motion:hand_over who:jiangyu
# exp:smile who:jiangyu
# sfx:paper_slide

那是 7 号座位抽屉里的交换日记。
江屿今天下午提前去图书馆把它拿了出来。

# diary:open page:5
# sfx:page_flip
我接过本子，低头翻到最后一页。
早上我写下的日记 5 下面，空白的半页纸上，不知何时已经多出了一段墨迹尚未彻底干透的工整字迹——那是原本不会有任何机会寄出的、**第五封回信**。

// ====== 日记 5 未寄出的回信（按 diaryTone5 区分四版完整全文，与第八周目插页严格一致）======
{
- diaryTone5 == "honest":
    「读到你早上写的最后一句时，我在 7 号座位坐到了预备铃响。」
    「我以前总以为，只有把时间锁在周五的晚霞里，才不会被人忘记。可你只用短短一行字，就比一整盒相纸都更有分量。」
    「原来被一个人认真记住，根本不需要靠重来七次去交换。」

- diaryTone5 == "probe":
    「连最后一页，你都还在轻轻敲我的门啊。」
    「如果我真的藏了什么连自己都说不清的秘密，那答案大概就写在你从周一到周五一页没落的字迹里。」
    「不用再猜了。所有的问题，今晚之后都不必再回到周一重答。」

- diaryTone5 == "joke":
    「7 号座位的抽屉，还有暑假里欠我的那些笑话，我都记在账上了。」
    「这五天里，每一次我快要被紧张压垮的时候，翻开这本子看到你带笑的字，就会觉得——哪怕明天就要坐上离开青川的火车，也没那么可怕了。」
    「等我回来查岗，可不许把座位让给别人。」

- else:
    // diaryTone5 == "avoid"
    「没关系。你已经给了我最安静、也最体面的告别。」
    「我们俩好像都是那种不擅长把心事大声念出来的人。但每天放学后来翻看这一页的习惯，已经帮我说完了所有说不出口的话。」
    「这一周，谢谢你一直坐在我触手可及的地方。」
}

# wait:1.2
我继续往下看。
在回信的末尾、整本笔记本真正意义上的最后两行，江屿用笔端端正正写下了半句话，后面刻意留出了一整条空白横线，和一个微微停顿的破折号：

> 「**这一周的晚风很长，幸好最后坐在 7 号座位旁陪我听完沉默的人——**」

我抬起头。江屿没有开口，只是静静望着我，眼底映着快要沉没的最后一线橘红，朝我手中的笔极轻地点了点头。
这一刻，我们依然一句话也没有说。
我把笔记本垫在铁丝网旁的水泥矮墙上，俯下身，接过那道破折号，一笔一画写完了后半句。

// 玩家拼写后半句交互（8 选 2，无数值）
# sfx:pen_write
* [完成最后一页的后半句拼写] // 前端从 8 碎片池拼出 {heLetterText} 并归类 {heLetterTag}
    纸面上，两种截然不同的笔迹终于连成了一句完整的句子：
    「这一周的晚风很长，幸好最后坐在 7 号座位旁陪我听完沉默的人——**{heLetterText}**」

-
我把笔帽轻轻盖上，连同打开的日记本一起递还给江屿。
江屿低下头，顺着我刚落下的墨迹，一字一字无声地读了一遍。

{
- heLetterTag == "memory":
    # exp:tear_smile who:jiangyu
    江屿的指尖轻轻抚过“不用拍照”那几个字，像是怕把未干的墨水蹭花，眼尾弯出一道极柔和的弧度。
- heLetterTag == "affection":
    # exp:shy who:jiangyu
    江屿的耳廓在暮色里红了一点，嘴角压了又压，还是轻轻扬了起来，冲我极慢地点了一下头。
- heLetterTag == "knowing":
    # exp:smile who:jiangyu
    江屿眼底漾起一丝恍然又释怀的笑意，把那页纸往胸口方向轻轻按了按。
- else:
    # exp:smile who:jiangyu
    江屿神情彻底松弛下来，像是把揣了六周的一封沉重信件，终于安稳寄到了收件人手里。
}

# diary:close
# sfx:page_flip
# wait:1.0

太阳就在这时彻底落进了海面。
钟楼上的数字悄悄走过 **17:47**，走向 **17:48**，走向深沉温柔的晚空紫。

# sfx:photo_develop
# fx:polaroid_develop
# cg:cg_he
# photo:14
那台旧拍立得始终安安静静地挂在江屿胸前，从头到尾没有被举起过一次。
最后一张相纸，留在了黑暗的暗盒里，再也不需要用来留住夕阳。
我们并肩站在吹拂着海盐味的晚风里，看着远方港口一盏接一盏亮起灯火，直到最后一丝霞光隐入夜空。

# fx:fade_white
# wait:1.6
// ====== 转场：周六清晨，卧室 ======
# bg:bedroom time:morning trans:white
# bgm:end_he layer:1 fade:2.0
# amb:cicada vol:0.35

周六的阳光照常穿过白窗帘，安静地洒在地板上。
没有六点五十的闹钟，也没有任何时光倒流的喧嚣。

书桌正中央，端端正正放着那本从 7 号座位带回来的牛皮纸日记本——临走前江屿把它塞进了我的书包，只撕走了压在扉页里的那片干银杏叶。
# sfx:msg_jiangyu
枕边的手机轻响一声。屏幕亮起，日期稳稳地停在：**星期六**。

# phone:open app:chat with:jiangyu
# msg from:jiangyu typing:1.0 delay:0.4
江屿：[图片：清晨列车车窗外掠过的海面与薄云]
# msg from:jiangyu typing:1.5 delay:0.6
江屿：周六照常来了。日记本的第一页空白，我买好了新的寄给你。
# phone:close

我把日记本合在掌心，望向窗外亮堂堂的盛夏清晨。
这是最安静、也最温柔的一个明天。

# wait:1.8
# fx:fade_black
# wait:1.0
【HIDDEN END · 未寄出的信】
（已收集拍立得 #14「最后一页」· 已解锁「第八周目：江屿视角插页」）
~ anyEndingCleared = true
-> END

// 供序章脚本在开场与卧室闹钟处复用的 afterBE 条件插槽（无数值）
=== prologue_be_easter_egg_intro ===
# bg:black trans:cut
# sfx:shutter
# fx:shutter_flash
# bg:rooftop time:dusk trans:white
# photo:01

{
- afterBE:
    // 坏结局重玩专属：相纸边角比正常周目多了一道微焦的黑边
    画面里的那张落日拍立得，白边角落沾着一丝褪不掉的暗影，像是从另一张漆黑的废片上拓印过来的。
    # wait:0.8
    “……还是没能走到星期六啊。”
    “没关系……这一次，我再多等一会儿。”
- else:
    照片慢慢褪去颜色，晚霞缩回成一片刺眼的白。
    # wait:0.8
    “……这一次，换我先开口吧。”
}
# sfx:rewind
# fx:rewind
-> prologue_bedroom_wakeup

=== prologue_bedroom_wakeup ===
# bg:bedroom time:morning trans:cut
# sfx:alarm
# wait:1.0
周一，06:50。闹钟准时在枕边响起。
{ afterBE:
    （奇怪……睁开眼睛的这一秒，我胸口莫名发紧，总觉得这个六点五十的阳光和蝉鸣，自己已经听过不止七遍了。）
    （右手食指还微微发凉，像是刚刚按过什么冰凉的金属按键。）
}
// 下接原序章校园卡自定义（P-01）与小满消息教学（P-02）
-> prologue_opening