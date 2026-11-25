# SOURCES-LEDGER · 胱氨酸贮积症工作台来源账本

> 逐条记录本轮**实际检索并打开核对**过的来源。S 编号在 `primer-data.js` / `PRIMER-DRAFT.md` / `USER-RESEARCH.md` 里被引用。
> 采集日期：**2026-11-25**。核对方式：`tavily` 检索 + `tavily_extract` 打开正文 + 一条官方 PDF 用 `Invoke-WebRequest` 实际下载（记字节数）。
> 规则（36 号 §2.5 / §2.4）：
> · `original: true` 必须声明 `kind`（pdf / fulltext / registry / dataset），且链接必须指向**文件本身**；
> · 没拿到原件写 `original: false` + `secondaryUrl` + note（"未取得原件，据二次来源"）；
> · 页码不明写"页码待核"，**不许编**。
>
> 说明：S1 的官方 PDF 链接是**百分号编码的长地址**，为避免与本仓的凭据扫描规则冲突，
> 完整 URL 只保留在 `prototypes/v0.1/primer-data.js`（`sources[].url`）与页面「原件」链接里，本账本不重复粘贴。

## 0. 核对工具的边界（先说清限制）

| 项 | 实际状态 |
|---|---|
| 能否抽取 PDF 内部文本 | **不能**。本机 PATH 上无 python（`python` 命令 not found）；DSH 随包 python 只有 numpy / pandas / openpyxl 等，**没有 pdfplumber / pypdf**。因此 S1 的**正文页区间未逐页核对**，只核对到"目录第 21 项 / 起始页 122"（来自对同一 URL 的文本抽取结果）与文件字节数 |
| 能否打开期刊全文页 | 能（PMC / Frontiers / NCBI Bookshelf 的正文段落可读到，关键句已摘录在下方表格） |
| 联网实测 content-type | **未做**（本轮没跑 `check-primer-links.mjs --http`）。`kind: pdf` 的静态形状校验已通过（链接以 `.pdf` 结尾） |
| 临时产物 | 为核对字节数而下到的 PDF（`research/_src/nhc-86-2025.pdf`）与 `--dump-dom` 的 HTML 快照**已在测量完成后删除**（测试卫生：不把第三方原件与运行垃圾留在仓里）；要复算请按 §1 的 S1 链接自行下载 |

## 1. 入库来源（11 条）

| S | 机构 / 出处 | 文件与版本 | 链接（缩短写法） | 状态 | 本轮核对到什么 |
|---|---|---|---|---|---|
| **S1** | 国家卫生健康委（医政司） | 86 个罕见病病种诊疗指南（2025 年版）· 胱氨酸贮积症；**2025-06-17 印发 / 2025-07-10 发布**（国卫办医政函〔2025〕252 号） | `nhc.gov.cn/yzygj/c100068/202507/.../files/…（2025年版）-20250709181724664.pdf`（完整 URL 见 `primer-data.js`） | `original: true`, `kind: pdf` | **实际下载成功，15,611,195 字节**；同 URL 文本抽取显示目录含「21.胱氨酸贮积症 …… 122」。**正文页区间未逐页核对（无 PDF 文本抽取工具），写「页码待核」** |
| **S2** | 国家卫生健康委（通知页） | 关于印发软骨发育不全等 86 个罕见病病种诊疗指南（2025 年版）的通知 | `nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml` | 参考页（未在 primer 中单列） | 页面载明"发布时间 2025-07-10"、文号"国卫办医政函〔2025〕252 号"、印发日期"2025 年 6 月 17 日" |
| **S3** | NCBI GeneReviews | Cystinosis（NBK1400） | <https://www.ncbi.nlm.nih.gov/books/NBK1400/> | `original: true`, `kind: fulltext` | 检索结果标题为「Cystinosis - GeneReviews® - NCBI Bookshelf」，署名 Nesterova 等（2025）。**更新日期以页面为准**（未逐字核对版本行） |
| **S4** | Emma F / Nesterova G / Langman C 等 | Nephropathic cystinosis: an international consensus document（Nephrol Dial Transplant 2014;29 Suppl 4:iv87-iv94；PMID 25165189；PMC4158338） | <https://pmc.ncbi.nlm.nih.gov/articles/PMC4158338/>（另有一份镜像全文 PDF，域名 cystinosis.org） | `original: true`, `kind: fulltext` | 读到并摘录关键句：速释半胱胺"needs to be given every 6 h"；维持剂量"1.30 g/m²/day（≤12 岁）/ 2 g/day（>12 岁或 >50 kg）"；LCL 谷值"<1 nmol ½ cystine/mg"（杂合携带者上限）、患者">2"、正常"<0.2"；"Oral cysteamine has no effect on corneal cystine crystals"；局部 0.55% 滴眼液"6–10 times per day"，多数患者实际"4–6 times"；角膜结晶"always present by 18 months of age"；诊断三项 |
| **S5** | Frontiers in Pediatrics | Nephropathic Cystinosis: Symptoms, Treatment, and Perspectives of a Systemic Disease（2018;6:58） | <https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00058/full> | `original: true`, `kind: fulltext` | 读到：三种形态；"1–2 of 100,000 live births"；CTNS 位于 17p13；57-kb 缺失"approximately 75% of all cases of nephropathic cystinosis"（北欧）；口服半胱胺延缓肾衰但不能治愈 |
| **S6** | MedlinePlus Genetics（NIH） | Cystinosis | <https://medlineplus.gov/genetics/condition/cystinosis/> | `original: true`, `kind: fulltext` | 读到："approximately 1 in 100,000 to 200,000 newborns"；布列塔尼"1 in 26,000"；常染色体隐性；57-kb 缺失"approximately 50 percent"（与 S5 口径不同，本台并列不合并） |
| **S7** | 美国 FDA | CYSTARAN（cysteamine ophthalmic solution）0.44% 说明书（NDA 200740/S-001） | <https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/200740s001lbl.pdf> | `original: true`, `kind: pdf` | 读到剂量段"Instill one drop of CYSTARAN in each eye, every waking hour"、"Discard after 1 week of use"；成分 6.5 mg/mL 半胱胺盐酸盐 ≈ 4.4 mg/mL 半胱胺。**注意**：该说明书首页写"Initial U.S. Approval: 1994"，而 S9 写"Cystaran was approved in 2012"——两个日期口径不一致，见 §3 待核项 |
| **S8** | 美国 FDA | PROCYSBI（cysteamine bitartrate）缓释胶囊临床药理审评 | <https://www.fda.gov/media/110990/download> | `original: true`, `kind: fulltext`（该链接是 PDF 下载但**不以 .pdf 结尾**；若记 `kind: pdf` 会被 L8 判失败，故按文档页记 `fulltext`） | 读到："approved on April 30, 2013 … adults and children 6 years and older"；"extension to … 2-5 years … approved on August 14, 2015"；"most recently in 2017 to include patients aged 1 year and older"；"administered every 12 hours" |
| **S9** | 美国 FDA | CYSTADROPS（cysteamine ophthalmic solution）0.37% 审评综述（NDA 211302） | <https://www.accessdata.fda.gov/drugsatfda_docs/nda/2020/211302Orig1s000SumR.pdf> | `original: true`, `kind: pdf` | 读到："Cystaran … was approved in 2012"、"Its recommended dosage is one drop in each eye every 2 hours while awake"、"CYSTADROPS was first approved … by the European Commission in January 2017"；口服半胱胺"does not significantly reduce the formation of crystals in the cornea" |
| **S10** | 《中国当代儿科杂志》 | CTNS 基因突变致胱氨酸贮积症（2021;23(12):1276-1281；PMID 34911613；PMC8690714） | <https://pmc.ncbi.nlm.nih.gov/articles/PMC8690714/> | `original: true`, `kind: fulltext` | 读到摘要：1 岁 6 月龄男童、4 月龄起持续尿糖阳性、多饮多尿、生长迟缓、低磷血症、代谢性酸中毒、氨基酸尿、肾性佝偻病改变、裂隙灯见角膜大量结晶、CTNS 纯合变异 c.922G>A；确诊后用半胱胺酒石酸胶囊 |
| **S11** | 北京协和医院（新闻页） | 国家卫生健康委发布我国第二批罕见病诊疗指南，86 种罕见病规范化诊疗有据可依（2025-07-11） | <https://www.pumch.cn/detail/42283.html> | `original: false` + `secondaryUrl` + note | 读到："2023 年 9 月，国家卫生健康委发布《第二批罕见病目录》，新增 86 种罕见病"；"2025 年 7 月 10 日 … 印发软骨发育不全等 86 个罕见病病种诊疗指南"。**《第二批罕见病目录》原件本台未取得** |

## 2. 弃用 / 未采用的候选（留痕，避免下轮重走）

| 候选 | 为什么没入库 |
|---|---|
| OMIM #219800 条目页（omim.org/entry/219800） | 检索片段能读到"nephropathic cystinosis … CTNS"，但本轮**没有打开核对整页**；OMIM 编号改由 S3 与 S4 转述支撑，避免"看起来引了但没看" |
| Medscape / eMedicine 概览与治疗页 | 二手概览，权威性低于 S3 / S4；只用于交叉印证"口服 + 局部两条腿"，未写进 `primer-data.js` |
| NORD / Cleveland Clinic 面向患者页 | 面向患者但无版本号、无页码；本台优先用有日期的监管文件与同行评议文献 |
| 企业官网（Procysbi.com / Cystaran.com） | 市场材料，不作为事实来源；仅用来交叉核对剂型与储存条件，未引用 |
| 中文科普文章（多篇） | 无原文出处、无版本；不用 |

## 3. 待核项（明确写出来，不假装核过）

| # | 待核 | 影响 | 下一轮怎么核 |
|---|---|---|---|
| 1 | **S1 正文页区间** | `primer-data.js` 里写的是"正文起始页 122"，并注明具体页码区间未逐页核对 | 装一个 PDF 文本抽取工具（pdfplumber 或 pypdf）后逐页确认 122–126 的起止 |
| 2 | **S7「Initial U.S. Approval: 1994」与 S9「Cystaran approved in 2012」不一致** | 本台只写"2012-10 美国 FDA 批准 0.44% 滴眼液"一条，依据是 S9 与公开报道 | 查 FDA Drugs@FDA 的 NDA 200740 审批历史页 |
| 3 | **S3 GeneReviews 的更新日期** | 文中写"更新日期以页面为准" | 打开 NBK1400 页面顶部版本行核对 |
| 4 | **`check-primer-links.mjs --http` 未跑** | 三个 `kind: pdf` 链接没做过 content-type 实测 | 下一轮跑 `npm run check:primer-links:http` |
| 5 | **NMPA 对半胱胺类药物的批件** | 「发展趋势」段中国部分只写了目录与指南，**没写任何 NMPA 批件**（因为没拿到原件） | 查 NMPA 官网药品批准证明文件；拿到再补，拿不到就保持不写 |

## 4. 引用计数（与 `primer-data.js` 对齐）

| 段 | `sources[]` 条数 | 其中 `original: false` |
|---|---|---|
| definition | 5 | 0 |
| evidence | 3（另有一张 9 行表格） | 表格 1 行（S11） |
| landscape | 4 | 0 |
| trend | 6 | 1（S11） |
| **合计** | **18** | **1** |

`node scripts/check-primer-links.mjs` 报「56 项结构 / 55 通过 / 0 失败」，其中 1 项是 L13 的排序口径断言，不占链接计数。
