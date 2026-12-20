# RET-005 全站英文翻译质量体检与中文回译审校包

- **创建日期：** 2026-12-20
- **审计脚本：** `scripts/audit_english_translations.py`（可随时复跑核验）
- **定位基准：** 理性、克制、展现中国传统文化之美（非算命噱头、非确定性预测、无医疗/法律/财务保证）
- **阅读方式：** 站长只需看表格里的 **“中文白话回译”** 和 **“审校意见”**，就能直观判断英译有没有翻偏、丢意、生硬或语气过重，不需要逐句死磕英文。

---

## 一、第一阶段（本次）体检与修复总览

针对全部 **384 支英文签文**（共 3,072 个字段）的机器扫描与修复前后对比：

| 检查维度 | 修复前 | 修复后 | 变化说明 |
| --- | ---: | ---: | --- |
| 开头被截断（`...` 残句） | 16 | **0** | 全部对照权威中文底稿重写为完整温和英文 |
| 过短残缺字段（非签诗 `<80` 字符） | 48 | **0** | 如第 175 签 6 项仅剩半句、第 311 签健康仅剩“八段锦”等已全部补全 |
| 残留中文圆圈序号（`①②③`） | 10 | **0** | 已统一规范为英文 `1) / 2) / 3)` |
| 中式直译 `small people`（小人） | 2 | **0** | 改为 `petty detractors`（职场/小人是非） |
| 中式直译 `cold war`（感情冷战） | 14 | **0** | 改为 `silent standoff`（避免让老外联想到美苏冷战） |
| 中式直译 `cold evil`（寒邪） | 1 | **0** | 改为 `seasonal chill`（自然季节寒意） |
| 中式直译 `good doctor`（良医） | 8 | **0** | 改为 `qualified healthcare professional`（合规、地道） |
| 确定性字眼 `predict / predicts` | 27 | **0** | 改为 `points toward` / `foretell`（仅保留否定语境） |
| 中文汉字泄漏（CJK） | 0 | **0** | 零泄漏 |
| **第二阶段待润色：** `fortune` 残留 | 247 | 242 | 需分批结合语境改为更温和的 `prospects / outlook / turn` 等 |
| **第二阶段待润色：** 吉凶等级标签语（如 `very favorable sign`） | 173 | 172 | 需分批与项目“去吉凶分级”定位对齐，改为平静文化隐喻表述 |

- 黄历词表（`data/content/huangli_terms_en.json`）：已审校神煞 **20** 个、活动类别 **38** 个、暂隐藏古语 **19** 个，**0 处中文泄漏**。
- 英文核心模板（`frontend/templates/en/*.html`）：共检查 **16** 个模板，**0 处 `Yellow Calendar` 旧译名残留**。

---

## 二、审校包文件导航

1. **[tier1-ui-and-tier3-almanac.md](tier1-ui-and-tier3-almanac.md)** — 核心页面界面文案 & 黄历神煞/活动词条的「英文原文 + 中文白话回译 + 意见」对照表。
2. **[tier2-phase1-repaired-signs.md](tier2-phase1-repaired-signs.md)** — 本次第一阶段修复的全部 **57 处截断/残缺签文** 逐条对照表（含中文原意、修复前、修复后、白话回译）及批量修正清单。
3. **[tier2-remaining-tone-batches.md](tier2-remaining-tone-batches.md)** — 第二阶段剩余 `fortune` 与吉凶标签语的分批润色队列（Batch A–D）及前 8 支代表签的白话对照示例。

---

## 三、站长下次有空怎么审？（省力流程）

1. 先扫一遍 `tier2-phase1-repaired-signs.md` 里的中文白话回译，觉得哪条不够传神直接报签号告诉我。
2. 再翻 `tier1-ui-and-tier3-almanac.md`，确认首页、求签、黄历、八字这 4 个入口的语气是否完全符合你心里的“克制、平静、文化之美”。
3. 确认后，我们再按 `tier2-remaining-tone-batches.md` 里的 Batch A → D 逐批把剩余的 `fortune` 和吉凶等级措辞彻底洗干净。
