# 流量破局四招专项台账

- **建立日期：** 2026-12-20
- **当前版本：** 1.7
- **对应站点：** `https://getwiseoracle.com`（线上镜像 `4.2.1-auspicious-2027`）
- **定位说明：** 本文档是 [项目后续工作主台账](2026-07-15-project-completion-master-ledger.md)（工程基建与上线验收）之后的**增长破局专项台账**，专门追踪“从 0 外链、13 个页面、零自然点击”到“建立真实搜索与社区流量”的四招落地进度。原主台账保持不变，不与本文冲突。

---

## 一、2026-12-20 实测基线

后续复盘统一以此基线做前后对比：

| 指标 | 基线数值 | 来源 / 说明 |
| --- | --- | --- |
| 线上镜像版本 | `4.1.9-analytics` | 已上线 SEO 修正（`4.1.8-seo`）与真实统计面板（`4.1.9-analytics`） |
| Google 搜索（近 30 天） | **0 点击 / 83 展示** | 2026-11-20 ~ 2026-12-18，GSC API 实测 |
| Google 搜索（近 6 个月） | **2 点击 / 206 展示** | 平均排名 39.9；近 3 个月平均排名 32.6 |
| 外部链接总数 | **0** | Google Search Console「連結」报告 |
| 已提交站点地图 | **13 个 URL** | 2026-12-19 正常读取；2 篇未收录文章已于 2026-12-20 请求编入索引 |
| 已发布文章 | **3 篇** | 2026-09-07 之后未更新 |
| 站内工具真实使用（近 30 天，0 爬虫） | **11 次**（求签 7、黄历 4、AI 八字 0） | `runtime.db` 成功响应计数 |
| 真实浏览器访问（近 30 天，抽样） | **10 次访问 / 30 次浏览** | Cloudflare Web Analytics（`bot=0`），全部来自 `CN` |
| 已有不错排名的潜力词/页 | `wise oracle`（#3.8）、`what-is-zhuge-shensuan`（#3.8）、`/`（#4.5） | 缺外链背书，展示量尚未放大 |
| 待观察的机会词 | `chinese yes no oracle`（#75.7）、`諸葛神算` / `諸葛神數`（#55–#60） | `4.1.8-seo` 已针对性补强页面内容与繁体直出 |

---

## 二、状态与协作规则

- **状态枚举：**
  - `待开始`：尚未启动
  - `进行中`：正在起草、开发或推进
  - `待站长发布`：文案或代码已准备就绪，等待站长确认、上传或对外发布
  - `已完成`：已上线/发布并留下可核验结果
  - `已搁置`：经确认暂缓执行（保留记录）
- **协作边界：** 涉及**对外发帖、改权限、删数据、花钱**的操作，均由 AI 先拟稿或备好方案，**由站长亲自确认/发布**，不越权操作外部账号。
- **验收原则：** 每一项标记 `已完成` 前必须有真实证据（上线链接、发布地址、后台截图或数据变动记录）。

---

## 三、四招总任务台账

### 招式一：破除 0 外链死穴（成本最低、见效最快）

| ID | 任务 | 负责方 | 优先级 | 状态 | 预期效果与验收标准 |
| --- | --- | --- | --- | --- | --- |
| DIST-001 | 补齐 GitHub 仓库主页（`weixun0058/cezi`）官网链接 `https://getwiseoracle.com`、英文简介与主题标签 | 站长（AI 已拟文案） | P0 | 进行中 | GitHub API 实测官网链接与英文简介均已生效；仅差补齐 Topics 主题标签（输入后需回车确认再点保存） |
| DIST-002 | 准备并发布 2 套真实故事分享帖（基于《Why I Turned an Old Chinese Oracle Book Into a Website》）：<br>1. 开发者向（`r/SideProject` / Indie Hackers / Show HN）<br>2. 文化向（`r/ChineseLanguage` / `r/iching` / `r/taoism`） | AI 已拟稿 → 站长审校并发布 | P0 | 待站长发布 | 发出至少 2 个未被删帖的真实分享帖；零基础教程与英文成稿见 [零基础破 0 外链实操手册](../operations/backlink-outreach-beginner-guide.md) |
| DIST-003 | 提交 2–3 个免费产品目录（Product Hunt、AlternativeTo 等），附带 1200×630 分享预览图与非预测定位说明 | AI 拟资料 → 站长提交 | P1 | 待开始 | 至少完成 1 个目录页面公开上线并带官网链接 |
| DIST-004 | 将精选文章（如 *Why I Turned...* 或 *What Is Zhuge Shensuan*）改写摘要版发到 Medium / Substack，末尾带原文链接 | AI 拟稿 → 站长发布 | P2 | 待开始 | 公开文章页面可访问，含明确回到 `getwiseoracle.com` 的原文链接 |
| DIST-005 | 制作 3–5 张 Pinterest 竖版文化图文卡片（指向求签页、黄历页、文章页） | AI 出图/文案 → 站长发布 | P2 | 待开始 | 完成首批图文发布，记录 30 天后的外链与点击变化 |

### 招式二：盘活 384 支精校签文与 2027 吉日专题页（页面池杠杆最高）

| ID | 任务 | 负责方 | 优先级 | 状态 | 预期效果与验收标准 |
| --- | --- | --- | --- | --- | --- |
| PROG-001 | 定稿 384 支签文公开图鉴页方案：确定 URL（英文 `/oracle-signs` + `/oracle-signs/<1..384>`；繁体 `/zh-hant/signs` + `/zh-hant/signs/<1..384>`）、互链结构、每页底部导流求签按钮、sitemap 收录策略，且不破坏现有测试契约 | AI | P0 | 已完成 | 已复用权威 JSON 数据源、双向 `hreflang`、唯一 title/description 与保守 `WebPage` JSON-LD |
| PROG-002 | 开发、测试并部署 384 支签文公开图鉴页（英文 + 繁体）到 `lisa` | AI | P0 | 已完成 | `4.2.0-oracle-signs`（提交 `c923629`）已上线；线上站点地图实测扩至 **783 个唯一 URL**，中英文抽检页与 404 均通过 |
| PROG-003 | 开发并上线 2027 年高频吉日专题页（婚嫁 / 搬家 / 开业 / 签约 / 出行）：由现有黄历引擎自动生成全年候选日期 + 简明文化阅读说明 | AI 开发部署 → 站长验收 | P1 | 已完成 | `4.2.1-auspicious-2027`（提交 `736ded8`）已上线；总览页与 5 个专题页公网 HTTP 200（签约页含非法律建议提示，异常路径 404），同步修复 2027 年 118 天农历日期漏译问题，线上站点地图实测扩至 **790 个唯一 URL** |
| PROG-004 | 新页面上线后在 Google Search Console 重新核验 `sitemap.xml`，追踪发现网页数与首批收录进度 | 站长（AI 可辅助只读检查） | P1 | 已完成 | 站长确认 Search Console 已刷新 `https://getwiseoracle.com/sitemap.xml`，发现网页数已同步增至 **794** 个 |

### 招式三：精准抢写 5 篇高意图英文文章（瞄准真实搜词与 2027 窗口期）

> **统一交付方式：** AI 先结合项目边界（非医疗/投资/法律/确定性预测）起草完整英文 Markdown，保留本地原稿；站长审校后直接通过 `https://getwiseoracle.com/165131` 一键上传即时发布，**无需重启容器或重新部署**。

| ID | 文章题目（目标意图） | 目标关联词 / 内链 | 优先级 | 状态 | 验收标准 |
| --- | --- | --- | --- | --- | --- |
| CONT-001 | *Chinese Yes or No Oracle: How Zhuge Shensuan Works* | 承接 `chinese yes no oracle`（当前曝光第 1，#75.7）→ 链向 `/ask-oracle` 与 `/oracle-signs/88` | P0 | 已完成 | 站长已上传发布；公网 `/articles/chinese-yes-no-oracle-zhuge-shensuan` 实测 HTTP 200 并纳入站点地图 |
| CONT-002 | *Best Days for a Wedding in 2027 (Chinese Almanac Guide)* | 抢 2027 婚嫁吉日窗口 → 链向 `/auspicious-dates-2027/wedding` 与 `/daily-almanac` | P0 | 已完成 | 站长已上传发布；公网 `/articles/best-days-for-a-wedding-in-2027-chinese-almanac` 实测 HTTP 200（单 H1、表格与分享图正常）并纳入站点地图 |
| CONT-003 | *Best Days to Move House in 2027 (Chinese Almanac Guide)* | 抢 2027 搬家吉日窗口 → 链向 `/auspicious-dates-2027/moving-home` 与 `/daily-almanac` | P1 | 已完成 | 站长已上传发布；公网 `/articles/best-days-to-move-house-in-2027-chinese-almanac` 实测 HTTP 200（单 H1、表格与分享图正常）并纳入站点地图 |
| CONT-004 | *Best Days to Start a Business or Sign a Contract in 2027* | 抢 2027 开业/签约窗口 → 链向 `/auspicious-dates-2027/business-opening`、`/auspicious-dates-2027/signing-contracts` 与 `/daily-almanac` | P1 | 已完成 | 站长已上传发布；公网 `/articles/best-days-start-business-sign-contract-2027` 实测 HTTP 200（单 H1、表格与分享图正常，含非法律/投资建议声明）并纳入站点地图 |
| CONT-005 | *What Is BaZi (Four Pillars)? A Calm Beginner's Guide* | 拉动目前 0 使用的 `/birth-chart-reading` | P1 | 已完成 | 站长已上传发布；公网 `/articles/what-is-bazi-four-pillars-beginners-guide` 实测 HTTP 200（单 H1、表格与分享图正常）并纳入站点地图 |
| CONT-006 | *The 12,700-Character Matrix Behind Zhuge Shensuan (Origin & Stride-384 Research)* | 基于 `docs/research/zhuge-origin-research.md` 改写官网旗舰考据长文，并拆出 `r/iching` 与极客社区讨论帖（待 Reddit 养号达标后发）→ 链向 `/ask-oracle` 与 `/oracle-signs/24` | P1 | 待开始 | 原创长文已上传公网 HTTP 200，且完成社区合规版草稿供站长发布 |
| CONT-007 | *Confusing Chinese Almanac Terms Explained (解除, 破土 vs 动土, 沐浴 & More)* | 分两步推进：① **先考据写稿讨论**：基于 [黄历与八字术语考据备忘录](../research/almanac-and-bazi-terminology-notes.md) 逐一考据暂隐藏的 **19 个黄历古语**及 `破土 vs 动土`、`馀事勿取`、`入宅 vs 移徙` 等易误译词，产出官网长文与 `r/ChineseLanguage` / `r/taoism` 探讨帖 → 链向 `/daily-almanac` 与 `/auspicious-dates-2027`；② **后择优回填产品**：考据成熟且核对合规边界（如 `求嗣`/`分居` 仍保持隐藏、不做消灾承诺）后，再决定哪些术语补回英文黄历前端释义 | P1 | 待开始 | 19 个暂隐藏词完成考据记录、原创长文公网 HTTP 200 且备好社区讨论稿；前端词表仅在站长拍板后选择性更新 |
| CONT-008 | *Why "Seven Killings," "Hurting Officer," and "Goat Blade" Aren't Bad Words in BaZi* | 基于 [黄历与八字术语考据备忘录](../research/almanac-and-bazi-terminology-notes.md) 逐步考据八字神煞（羊刃、驿马、华盖、桃花、天乙贵人、文昌、魁罡、空亡）与十神（七杀、伤官、枭神）的文化隐喻，产出“去恐吓、理性科普”官网长文与社区探讨帖 → 链向 `/birth-chart-reading` | P2 | 待开始 | 原创长文公网 HTTP 200，非确定性预测口径，备好社区讨论稿 |

### 招式四：产品留存小闭环与阶段复盘

| ID | 任务 | 负责方 | 优先级 | 状态 | 验收标准 |
| --- | --- | --- | --- | --- | --- |
| RET-001 | 第 2 周（约 2027-01-03）与第 4 周（约 2027-01-17）用 `/165131/analytics` 对照基线复盘真实点击、展示、工具使用与外链数 | AI + 站长 | P1 | 待开始 | 在本文进度日志追加 2 份真实数据对照表，决定后续加码或调整方向 |
| RET-002 | 评估并实现签文/黄历结果页“一键复制 / 生成分享卡片”功能，降低真人自发分享门槛 | AI 开发 → 站长验收 | P2 | 待开始 | 桌面与手机端均可一键复制/导出干净分享文案或卡片，不收集隐私 |
| RET-003 | 待真实搜索点击与工具使用连续起量后，再重新评估赞助 / 广告 / 深度报告商业化（对接原台账 `COM-001`） | 站长拍板 | P3 | 已搁置（待起量） | 达到阶段判断门槛前不折腾复杂付费或广告 |

---

## 四、推荐分周推进节奏

| 阶段 | 时间窗口 | 重点推进项 | 当阶段目标 |
| --- | --- | --- | --- |
| **第 1 周（破冰周）** | 2026-12-20 ~ 2026-12-27 | `DIST-001`、`DIST-002`、`PROG-001`、`CONT-001` | 破除 0 外链；敲定 384 签公开页方案；发布第 1 篇高潜文章（Yes/No 决策词） |
| **第 2 周（放量周）** | 2026-12-28 ~ 2027-01-03 | `PROG-002`、`CONT-002`、`PROG-004`、`RET-001`（第一次复盘） | 384 签文图鉴上线，可搜页面数从 13 扩至 780+；上线 2027 婚嫁吉日文；复核 GSC 抓取 |
| **第 3–4 周（巩固周）** | 2027-01-04 ~ 2027-01-17 | `PROG-003`、`CONT-003`、`CONT-004`、`CONT-005`、`DIST-003`、`RET-001`（第二次复盘） | 补齐 2027 专题与八字入口文；视数据情况推进 `DIST-004/005` 和 `RET-002` |

---

## 五、4 周观察指标与调整信号

| 指标 | 当前基线（2026-12-20） | 4 周健康信号（推测目标，非承诺） | 未达预期时的调整方向 |
| --- | --- | --- | --- |
| Google 外链总数 | 0 | **≥ 5–10 条**真实来源 | 若仍为 0，加做 `DIST-003/004/005` 并优化分享标题/社区选择 |
| 站点地图发现 / 已收录页数 | 13 / 17 | 发现页数 **≥ 780**，开始批量抓取收录 | 检查签文页加载速度、内部互链密度与标题区分度 |
| Google 近 30 天展示 / 点击 | 83 / 0 | 展示明显突破（如 **300+**），实现**破零点击** | 根据新出现的高展示词，迭代标题/描述并补写长尾文 |
| 站内工具真实使用（近 30 天） | 11 次（八字 0） | 真实使用持续增长且八字破零 | 优化文章内链引导文案，推进 `RET-002` 分享功能 |

---

## 六、进度日志

| 日期 | 任务 ID | 实际动作与结果 | 证据 / 备注 | 下一步 |
| --- | --- | --- | --- | --- |
| 2026-12-20 | 前置准备 | 完成谷歌后台检查并手动请求收录 2 篇未收录文章 + 验证 10 月 `/lunming` 5xx 旧报错 | Google Search Console 后台确认 | 等待 1–2 周复查收录 |
| 2026-12-20 | 前置准备 | 完成并上线 `4.1.8-seo`（1200×630 分享图、文章去重 H1 与标题压短、作者/配图结构化、繁体直出、每日黄历首屏直出、内链与 Yes/No 说明） | 提交 `aeb92d7`，`https://getwiseoracle.com` 实测全部通过 | 观察 `chinese yes no oracle` 与繁体词排名变化 |
| 2026-12-20 | 前置准备 | 将 Google Cloud 授权状态切至「實際運作中」，重新换取长期刷新令牌并同步至 `lisa` | 本地与生产容器均成功拉取近 30 天 GSC 数据 | 无需每 7 天重新授权 |
| 2026-12-20 | 前置准备 | 完成并上线 `4.1.9-analytics` 真实数据统计面板（剔除扫描 404，接入 `bot=0` 浏览器统计、GSC 搜索词/页面排行与站内工具真实计数） | 提交 `de569e7`，`lisa` 容器健康运行且三大接口实测通过 | 供 `RET-001` 复盘使用 |
| 2026-12-20 | 台账建立 | 新建本《流量破局四招专项台账》v1.0，固化基线、17 项任务、分周节奏与 4 周观察信号 | 本文档 | 建议从 `DIST-002` 分享帖拟稿 + `PROG-001` 384 签图鉴方案并行启动 |
| 2026-12-20 | DIST-001/002、CONT-001 | 产出《零基础破 0 外链实操手册》（含 GitHub、Reddit 养号+2 套英文帖、Medium 一键导入、Pinterest、目录）与首篇高意图文章 `outputs/chinese-yes-no-oracle-zhuge-shensuan.md` | 手册已入库，文章待站长从 `/165131` 上传 | 站长审校后发布 |
| 2026-12-20 | PROG-001/002 | 384 支签文双语公开图鉴页开发测试并部署 `4.2.0-oracle-signs` 上线 `lisa` | 205 项定向测试全过；公网 `/sitemap.xml` 实测 **783 个唯一 URL**，`/oracle-signs`、`/oracle-signs/1,88,384`、`/zh-hant/signs`、`/zh-hant/signs/88` 均 200，`/oracle-signs/999` 404 | 下一步可在 GSC 复核新 sitemap（`PROG-004`），并由站长上传 `CONT-001`、按手册破 0 外链 |
| 2026-12-20 | CONT-001 | 站长上传发布 *Chinese Yes or No Oracle: How Zhuge Shensuan Works* | 公网 `/articles/chinese-yes-no-oracle-zhuge-shensuan` 实测 HTTP 200，站点地图增至 784 个 URL | 观察 `chinese yes no oracle` 收录与排名 |
| 2026-12-20 | PROG-003、CONT-002 | 上线 2027 五大吉日专题页与总览页（`4.2.1-auspicious-2027`），修复农历“正/冬/腊/初十/二十”漏译，支持黄历链接直达具体日期与场景；并起草验证 `CONT-002` 2027 婚嫁吉日文章 | 提交 `736ded8`；226 项定向测试通过（告警复跑清零）；公网 `/sitemap.xml` 实测 **790 个唯一 URL**，总览页与 5 个专题页全 200、异常路径 404；`outputs/best-days-for-a-wedding-in-2027-chinese-almanac.md` 41 个周末日与引擎 100% 核对一致 | 站长审校上传 `CONT-002`（完成后 sitemap 将增至 791）；可在 GSC 复核一次 sitemap（`PROG-004`） |
| 2026-12-20 | CONT-003/004/005 | 批量起草并校验剩余 3 篇高意图英文文章（2027 搬家、2027 开业与签约、八字入门） | 3 篇均通过 `parse_article_text` 与合规口径检查；`CONT-003`（33 个周末日+12 个月表）和 `CONT-004`（68 个双宜日+12 个月表，含非法律/投资声明）均与引擎 100% 核对一致 | 站长连同 `CONT-002` 一并从 `/165131` 上传（全部上传后 sitemap 将增至 **794** 个 URL） |
| 2026-12-20 | CONT-002~005 | 站长全部上传发布，完成公网验收（5 篇高意图文章全部结项） | 公网 `/articles` 及 4 篇新文均 HTTP 200（单 H1、表格、`og:image` 正常）；`/sitemap.xml` 实测扩至 **794 个唯一 URL** | 在 GSC 重新提交 `https://getwiseoracle.com/sitemap.xml`（`PROG-004`），并按手册推进破 0 外链（`DIST-001/002`） |
| 2026-12-20 | PROG-004、DIST-001 | 站长刷新 GSC 站点地图并发现 **794** 个页面；完成 Reddit 老号主页简介与官网外链；核验 GitHub 仓库官网链接与英文简介已生效（仅 Topics 为空） | GitHub API 实测 `homepage=https://getwiseoracle.com`、`description` 已更新、`topics=[]`；GSC 发现页数以站长确认为准 | 站长顺手补齐 GitHub Topics；Reddit 连续 3–5 天无链接评论养号至 15–30 分后发 `DIST-002` |
| 2026-12-20 | CONT-006/007 | 将站长提出的“诸葛神算 12,700 字表起源考据”与“黄历易误译术语考释（含‘解除’）”录入专项台账作为待办（今天先不动笔） | 本文档招式三新增 2 条 | 待站长确认动笔时机与黄历术语清单，并与 Reddit 养号节奏衔接 |
| 2026-12-20 | CONT-007 | 明确黄历术语“先考据、发文章与社区探讨、后择优回填前端”两步节奏，盘点词表中暂隐藏的 **19 个黄历古语** | `data/content/huangli_terms_en.json` `excluded_activities` 共 19 项 | 以后可按每批 5–6 个词逐批考据，不急于改动线上词表 |
| 2026-12-20 | CONT-007/008 | 新建《黄历与八字专业术语考据备忘录》，完整归档 19 个黄历隐藏词、5 组易误译词、八字羊刃/驿马辨析、神煞/十神清单及古籍线索，并在台账新增 `CONT-008` | `docs/research/almanac-and-bazi-terminology-notes.md` | 站长有空随时按词条逐个拆解考据 |
