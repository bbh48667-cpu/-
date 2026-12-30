# 听屿素材清单与生成提示词

## 文件怎么用

- `assets/art/` 有 6 幅 1672 × 941 的 WebP 主图，以及 6 幅 440 × 248 的缩略图。主图负责全屏展示，带 `-sm` 后缀的小图供场景选择和收藏列表使用。图像由内置 ImageGen 生成，FFmpeg 负责转码、缩略图输出。
- `assets/audio/` 有 8 条独立立体声音轨。仓库内以 JS 封装 MP3，方便直接双击运行。用 `python tools/pack.py` 导出的素材包中为可直接收听的 MP3。每条音轨均由 Sound 生成，模拟自然环境声。没有添加背景音乐或外部采样。
- `scenes.js` 提供中英文名、文案、配色、画面焦点、三个声音位置和预设比例。坐标相对于原画宽高，左上角为原点，单位为百分比。音量范围为 0–100，未列出的轨道默认为 0。建议初始总音量为 74。
- `assets/mark.svg` 和 `icons.js` 为本项目绘制的矢量标记与界面图标。`assets/fonts/tingyu.woff2` 是 Noto Serif SC 的标题字子集，保留可变字重。字体许可见同目录 OFL.txt，新增标题文字时需补齐字形或保留宋体回退。
- 网页端调用原生 Web Audio API。素材在制作阶段生成，播放、混音和导出时均无需请求生成式模型。

| 场景图 | 画面 | 主要听感 | 桌面调音入口 |
| --- | --- | --- | --- |
| lake | 月下松湖 | 近岸水波、松风，少量虫鸣和炉火 | 林风、炉火、湖水 |
| grove | 竹林听雨 | 叶面细雨、远处鸟声与水流 | 林风、鸟鸣、细雨 |
| coast | 落日潮汐 | 海浪的涨落为主，轻风与近岸水声为辅 | 林风、海浪、湖水 |
| meadow | 风过原野 | 风、鸟鸣和很轻的虫声 | 鸟鸣、林风、虫鸣 |
| brook | 红枫溪谷 | 连续的溪水声，穿插鸟声 | 林风、鸟鸣、溪流 |
| hearth | 雪夜炉火 | 柴火声突出，窗外风雨很轻 | 林风、细雨、炉火 |

## 图像生成原文

共用前缀与下列对应场景段落以换行连接。每幅图各调用一次 ImageGen，未提供参考人物或已有作品图片。工具未显示具体模型版本。

> Use case: illustration-story. Create a single edge-to-edge landscape illustration, wide 16:9 composition, high resolution 2048x1152. This is immersive hand-painted key art for a boutique nature sound app. Artwork only. Absolutely NO type, words, letters, watermark, UI, overlay, borders or panels. Beautiful cinematic Japanese animated-film environment background, wistful, exquisite color design, high-end textured digital gouache and screen print with fine visible pigment grain, expressive simplified shapes and select intricate natural details, captivating and quiet. Evocative light, subtle lively brushwork, poetic layering, crisp intentional silhouette design. A place to get lost in. Very deliberately asymmetric composition: keep main visual storytelling and bright features on the RIGHT at 68-78% of frame width, near vertical middle, left 38% is uninterrupted darker lower-contrast atmospheric landscape, and bottom 20% darker reflections or foreground for future interface. No people. No photography, no 3D render or flat vector, no generic wallpaper gradients.

### lake

A magical starry summer night on a deep blue mountain lake in a forest of pines. A glowing perfectly round large ivory full moon with faint textured markings about 11% of picture width at x=66% y=28%, a few tiny scattered stars, wisps of luminous pale cyan horizontal clouds floating past it, in a gorgeous deep ink indigo to luminous swimming-pool blue night sky. Rich BLUE, luminous cornflower blue, teal and dark petrol, not purple. Range after range of beautiful receding alpine peaks with blue haze and a few glints of snow beneath the moon. At x=78%, y=55% a very inviting single small gabled timber cabin with steep dark pitched roof, chimney, many glowing amber orange window panes and a tiny wooden landing, tucked into pine trees on a headland. Make it a distinct beautifully illustrated warm focal point, about 12% picture width, large enough to admire. Delicate vertical broken shimmering reflections of the moon (silver-cyan) and of windows (gold) on the still rippling open lake in the lower half. Strong silhouetted firs frame both outer edges and foreground, especially dark on the left. A few warm fireflies in the wild grasses by the shore. A sense of immense depth, wonder and peaceful solitude. Clear luminous cool-vs-warm contrasts, not gloomy, not overexposed.

### grove

Rainfall deep inside a luminous emerald bamboo grove. Tall slim stalks of jade bamboo receding in mist and clusters of exquisitely drawn bamboo leaves arch across the top and along the sides. In the right two thirds a winding path of uneven, dark wet stepping stones with glossy highlights climbs into a pool of pale chartreuse morning light through layers of fog, flanked by moss-covered boulders, ferns and a single low Japanese stone lantern with delicate candle-orange light. A few fine diagonal streaks of silvery drizzle and rain droplets. Deep shaded forest-green, malachite, mint and yellow-green. On the left a darker shaded area of quiet bamboo, not bright. Fresh, lush, welcoming and tranquil, entirely green, no buildings or figures.

### coast

The last tangerine light of the sun at an idyllic rocky ocean coast. At the right near x=76% a handsome tall white lighthouse with vermilion red lantern room, bright tiny yellow beacon, and a little keeper's house, atop a dramatic grassy rocky headland, morning glories and wild grasses silhouetted. A few distant islands. Golden disk sun setting low over the ocean at x=58%. Huge sweeping coral pink, apricot and peach clouds in a dusky mauve sky with a few distant gulls. Many long beautiful undulating slate-blue and dark lavender curling waves, tipped with peach-orange and delicate foam, roll onto shore below. Luminous golden flowing trail of sun across the waves. Darker purple and navy promontory and mottled coastal plants on the left edge. Warm and full of light, yet intimate and quiet.

### meadow

A breezy green meadow high in the hills on a perfect early summer morning. Rolling verdant pastures dotted with tiny splashes of white and yellow daisies, bright golden grasses catching sunlight, sweeping up to a small charming whitewashed windmill with four slender sails and red roof at x=73% y=46%, and two poplars. Billowy huge ivory cumulus clouds lifting in the radiant soft cerulean azure blue sky over the RIGHT side, distant blue mountains fading to haze. A few small birds in the distance. Left side and upper left corner framed with lush dark leaves and the dappled shade of a large leafy tree. A winding ochre footpath through the grasses. Optimism, space, fresh air, soft afternoon light.

### brook

A small waterfall and a clear winding mountain brook in a peaceful valley of Japanese maples at the peak of red and golden autumn. Streaming sunlight catches brilliant vermilion, red-orange and marigold foliage on the right, layered trees in misty shafts. Water tumbles in short, elegant, luminous white cascades over mossy boulders at x=70% in middle distance and into a clear, still blue-green pool flecked with a handful of glowing red maple leaves. A simple low wooden footbridge in the distance across the top of the waterfall. Moody darker framing tree trunk and branches and shaded copper foliage on left, blue shadows under rocks. Enchanting fall color contrasts, a quiet hidden forest sanctuary.

### hearth

Cozy snow evening seen from INSIDE a beautiful rustic mountain retreat. On the RIGHT at x=78% a black cast iron wood burning stove with glowing bright tangerine flames inside a big glass front, a black chimney pipe, stacked cut logs, a copper kettle, warm flickering orange light across honey-colored timber walls and old books. Beside the fireplace at center, an enormous picture window with a rich blue-hour view of falling snow, snowy pines and icy distant mountains, snowy branches against the glass. In the foreground a chunky knitted throw, a well worn armchair and a mug steaming gently on a small wooden table. Left third subdued unlit brown shaded timber wall with bookshelves fading into a restful shadow. Amber highlights on wood contrasting deep arctic blue light through the window. The focus is the crackling fire and the intimacy of being warm in the snow. No candles, no people.

## 声音生成原文

每条均使用 Sound 的 generate_audio 独立生成。原始时长见下文。原始电平差异较大，制作中对双声道一起滤波、控制瞬时峰值、调整响度，去掉炉火最初约 3.1 秒的突响和其他轨道的边缘静音。首尾采用等功率交叉淡化，海浪重叠 1.7 秒，其余重叠 1.1 秒。用 FFmpeg 转为 48 kHz、128 kbps 立体声 MP3。表中试听长度为解码后的长度。

| 文件名 | 内容 | 成品秒数 |
| --- | --- | ---: |
| lake | 湖水 | 26.97 |
| wind | 林风 | 23.97 |
| crickets | 虫鸣 | 28.97 |
| birds | 鸟鸣 | 29.97 |
| fire | 炉火 | 25.20 |
| rain | 细雨 | 25.97 |
| waves | 海浪 | 33.37 |
| brook | 溪流 | 21.97 |

### lake · 29 s

On the edge of a calm lake, very gentle tiny ripples and lapping lake water licking pebbles on a still evening. Delicate bubbly little slosh sounds, soft, close and irregular, small scale, not ocean surf or a rushing stream. Just lake water in stereo. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### wind · 26 s

A light breeze gently moving through the upper branches and thousands of leaves and pine needles in a forest, a smooth airy rustling wind that rises and falls ever so subtly. Pure treetop wind, deep warm and soft, no mic buffeting, no birds or water. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### crickets · 31 s

A few sweet, soft chirping field crickets on a mild summer night in the countryside. Several distances and positions in stereo, very gentle irregular call and response, variation and small lulls, quiet velvety nocturnal backdrop. Only crickets, no birds or frogs. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### rain · 28 s

Light steady soothing rain shower trickling on a leafy canopy in a bamboo grove. Soft detailed pattering raindrops of different sizes landing on broad wet leaves, a blanket of gentle rain, no thunder or wildlife. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### waves · 36 s

Rhythmic rolling waves on a quiet sandy beach from a few metres away. At least four very smooth distinct slow swells of foamy ocean surf gently breaking then receding on soft sand. Warm low rolling sound with delicate frothy water fizz as the wave recedes, no gulls or wind. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### fire · 30 s

Intimate fireplace ambience, very close wood fire steadily burning in a cozy cabin. Soft low hot flame sounds and a gentle mix of small dry organic crackles and tiny ember pops at irregular intervals. Avoid any loud pops. Only burning wood. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### birds · 32 s

Isolated distant songbirds softly calling in a peaceful early morning meadow. A few different gentle melodic natural trills, whistles and little bird calls with pockets of quiet air between them, natural outdoor space. No wind roar, insects, water or people. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

### brook · 24 s

A small crystal clear woodland creek gently babbling and burbling over smooth round stones, close perspective near a little cascade with delicate woven gurgling and hints of dripping. Smooth continuous flow with natural variations. Only the small stream. No birds. Photoreal natural field recording style, clean isolated stereo ambient sound effect for a relaxing seamless loop. Starts and ends already in progress with a similar constant level. No music, rhythm, synthesis, speech, manmade noise, abrupt changes or fades.

## 使用边界

这些声音和景观为合成素材，不代表某地点的实地记录。各轨长度不同，长时间收听仍可能听出局部重复。素材包保留提示词供复现设计方向，重新生成时画面和音频细节会有差异。
