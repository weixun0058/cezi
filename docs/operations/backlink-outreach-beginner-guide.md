# 零基础破 0 外链实操手册（GitHub / Reddit / Medium / Pinterest / 产品目录）

> 这份手册专门写给**从来没有在 Reddit、Medium、Pinterest 发过内容**的你。
> 所有英文帖子都已经按“真实文化分享、不夸大算命、不硬广”的原则写好，**直接复制粘贴就能用**，下面每段都附了中文大意，让你发之前心里完全有底。
> **红线提醒：** 任何平台都不要买外链、不要刷赞刷评论、不要承诺“算得准/改变命运”。

---

## 第一步：5 分钟完成 GitHub 补链（`DIST-001`，零门槛）

1. 打开你的仓库：`https://github.com/weixun0058/cezi`
2. 点击页面右侧 **About** 旁边的小齿轮（设置图标）。
3. 填入以下内容并保存：
   - **Description（简介）：**
     ```text
     Wise Oracle — Traditional Chinese Zhuge Oracle (384 signs), Daily Chinese Almanac, and BaZi cultural self-reflection web app.
     ```
   - **Website（网站地址）：**
     ```text
     https://getwiseoracle.com
     ```
   - **Topics（标签，按空格或回车一个个加）：**
     ```text
     chinese-culture iching oracle almanac bazi flask python
     ```
4. **中文大意**：就是如实介绍这是一个传统文化网页项目，并把正式域名挂到仓库首页右上角。

---

## 第二步：Reddit 零基础发帖教程（`DIST-002`，最容易带来首批真人）

### 1. 注册与防封“养号”铁律（非常重要！）

Reddit 对新注册账号非常敏感，**刚注册第一天就贴自己网站链接，大概率会被系统秒删甚至封号**。请严格照这个节奏来：

- **第 1–3 天（只看不发链接）**：注册好账号后，去你真正感兴趣的版块（如 `r/SideProject`、`r/ChineseLanguage`、`r/iching`、`r/taoism`）正常浏览，给喜欢的帖子点个赞（Upvote），留 **3–5 条真诚的简短英文评论**（比如夸别人的项目细节、回答别人关于中文的疑问），积累到 **10 点左右 karma** 再发自己的帖。
- **第 4 天起发帖**：一次只发 **1 个版块**，不要同一天在 4 个版块复制粘贴同一段话（会被判定刷屏）。发完后保持在线，如果有人回复，认真礼貌回他。
- **发帖前必看**：每个版块右侧都有 `Rules`，先扫一眼是否允许 `Self-promotion`（自我推广）或是否有指定周帖（例如 `Weekly Showoff Thread`）。

### 2. 套路 A：发到开发者社区 `r/SideProject`（推荐首发，最友好）

- **网址**：`https://www.reddit.com/r/SideProject/`
- **发帖类型**：选 `Post`（文字帖，不要只甩一个纯链接）。
- **标题（直接复制）：**
  ```text
  I turned an old Chinese oracle book I found at 18 into a calm, bilingual web app (no ads, no accounts)
  ```
- **正文（直接复制）：**
  ```text
  When I was 18 waiting for my gaokao (college entrance exam) results, I found a dusty, half-forgotten copy of the Zhuge Shensuan — a traditional Chinese collection of 384 short poetic oracle verses linked with the I Ching.

  Years later, I wanted to preserve that quiet feeling online without turning it into a flashy, spammy "fortune teller" site. So I built Wise Oracle (https://getwiseoracle.com):

  - **384 classic oracle signs (EN + Traditional Chinese)**: You hold one question quietly in mind (never typed or stored) and enter three spontaneous words or numbers. You can also browse all 384 verses publicly at https://getwiseoracle.com/oracle-signs.
  - **Daily Chinese Almanac**: Lunar dates, solar terms, and traditional daily indications rendered directly on the server.
  - **BaZi cultural reflection**: Framed explicitly as self-reflection poetry, never medical, legal, or financial advice.
  - **Stack**: Flask + Jinja + SQLite + Docker, running behind Cloudflare Tunnel on a small 1 GB VPS. No tracking pixels, no user accounts, no ads.

  I wrote the full backstory here if anyone enjoys slow indie projects: https://getwiseoracle.com/articles/why-i-built-wise-oracle

  Would genuinely appreciate any feedback from non-Chinese readers — especially whether the English translations and tone feel respectful and clear, rather than gimmicky!
  ```
- **中文大意**：讲 18 岁等高考成绩时翻到旧书的真实缘起，介绍这是无广告、不存隐私、带 384 支精校双语签文和每日黄历的小网站，真诚求英语读者反馈译文和语气是否自然。

### 3. 套路 B：发到文化/语言社区 `r/ChineseLanguage` 或 `r/iching`（隔 2–3 天再发）

- **网址**：`https://www.reddit.com/r/iching/` 或 `https://www.reddit.com/r/ChineseLanguage/`
- **注意**：文化版块更反感推销，所以重点放在**翻译与文本考据**上，语气要谦虚。
- **标题（直接复制）：**
  ```text
  Translating all 384 Zhuge Shensuan (諸葛神算) verses into English — what I tried to preserve and avoid
  ```
- **正文（直接复制）：**
  ```text
  Hi everyone,

  I spent the past several months carefully compiling, cross-checking, and translating all 384 classical verses of Zhuge Shensuan (諸葛神算) into English alongside Traditional Chinese.

  A couple of translation choices I'd love your thoughts on:
  1. I intentionally stripped out blunt "auspicious/inauspicious" labels (吉凶) in the UI and kept the verses as poetic metaphors for reflection rather than rigid yes/no predictions.
  2. I tried to avoid overly dramatic "destiny/doom" phrasing in English and kept classical imagery intact wherever possible.

  If you're curious to read any of the bilingual verses (for example Sign #88, "Alone by the cold pond I fish..."), I put the open library online here for free with no ads or login: https://getwiseoracle.com/oracle-signs

  For anyone familiar with classical Chinese or the Yijing: are there phrases or allusions you think are hardest to carry into natural English without losing their restraint?
  ```
- **中文大意**：分享自己把 384 支诸葛神算签文整理翻译成英文与繁体中文的心得（比如为什么去掉死板的吉凶标签、保留克制诗意），邀请懂古文或易经的朋友来读并交流翻译难点。

---

## 第三步：Medium 一键导入文章（`DIST-004`，最省力的高权重外链）

**Medium 的最大好处**：自带“导入原文”功能，会自动告诉谷歌“原始权威出处在 `getwiseoracle.com`”，**不会跟你官网抢排名**，还能白拿一条高权重外链！

操作步骤（全程 3 分钟）：
1. 登录 `https://medium.com`（用 Google 账号直接登最省事）。
2. 点右上角头像 → **Stories** → 右上角 **Import a story**。
3. 粘贴你已发表的文章网址（先导这一篇故事文效果最好）：
   ```text
   https://getwiseoracle.com/articles/why-i-built-wise-oracle
   ```
4. 点 **Import**，核对排版和小标题没乱，末尾加一句：
   ```text
   Originally published on Wise Oracle (https://getwiseoracle.com). Explore the 384 Zhuge Oracle signs at https://getwiseoracle.com/oracle-signs.
   ```
5. 点 **Publish**，添加 3–5 个标签：`Chinese Culture`, `I Ching`, `Self Reflection`, `Indie Dev`, `Writing`。
6. 过几天再按同样步骤导入 `https://getwiseoracle.com/articles/what-is-zhuge-shensuan`。

---

## 第四步：Pinterest 零基础教程（`DIST-005`，长期吃视觉搜索）

欧美对东方文化、黄历、易经、正念反思感兴趣的用户很爱在 Pinterest 存图。

1. 注册并打开 `https://www.pinterest.com`（免费）。
2. 在 **Settings → Claimed external accounts → Claim Website** 中，按提示把 `getwiseoracle.com` 验证成你的网站（选添加 TXT 记录或 HTML 标签；不会操作时把验证文本发给我，我帮你加）。
3. 创建一个画板（Board），名字叫：`Chinese Oracle & Cultural Reflection`。
4. 先发 **3 条 Pin**（直接上传项目里的 [og-wise-oracle.png](../../frontend/static/images/og-wise-oracle.png) 也可以，后续想做得更漂亮再用 Canva 做竖版 `1000×1500`）：

| Pin | 标题（Title） | 描述（Description） | 跳转链接（Link） |
| --- | --- | --- | --- |
| 1 | `Zhuge Oracle: 384 Classical Chinese Verses` | `Explore the complete cultural archive of Zhuge Shensuan — poetic verses for calm self-reflection, not rigid fortune telling.` | `https://getwiseoracle.com/oracle-signs` |
| 2 | `Chinese Yes or No Oracle? Try Poetic Reflection` | `Stuck at a crossroads? Hold one question in mind and offer three spontaneous words or numbers to draw one of 384 classical Chinese oracle signs.` | `https://getwiseoracle.com/ask-oracle` |
| 3 | `Daily Chinese Almanac — Lunar Date & Solar Terms` | `Check today's traditional Chinese almanac indications, solar terms, zodiac rhythm, and cultural context.` | `https://getwiseoracle.com/daily-almanac` |

---

## 第五步：免费产品目录顺手提交（`DIST-003`）

不用全部做，挑 1–2 个免费提交即可：
1. **Indie Hackers**：`https://www.indiehackers.com/products` → 新增产品 `Wise Oracle`，填官网、用上面 `r/SideProject` 的简短介绍即可。
2. **Product Hunt**（挑一个周二或周三发效果更好）：`https://www.producthunt.com/posts/new`
   - Name: `Wise Oracle`
   - Tagline: `384 classical Chinese oracle signs & daily almanac for calm reflection`
   - Thumbnail/Gallery: 上传 `og-wise-oracle.png` 和首页/求签页截图。
3. **AlternativeTo**：搜 `I Ching` 或 `tarot` 类工具，按需推荐作为传统文化反思替代品。

---

## 发出后怎么看效果？

每次发出 1 条，在 [流量破局四招专项台账](../plans/2026-12-20-seo-growth-breakthrough-ledger.md) 里记下链接和日期；过 1–2 周打开 `https://getwiseoracle.com/165131/analytics`，重点看：
1. 「外部来源网站」里有没有出现 `reddit.com` / `medium.com` / `pinterest.com`；
2. 「站内工具真实使用」里的求签 / 黄历次数有没有明显上升；
3. Google Search Console 的「外部連結」什么时候从 `0` 变成非零。
