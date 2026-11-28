# Schema 冻结契约（小胱宝 CystiPal · 胱氨酸贮积症 · 罕见病 R3 #21）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`ffa9418ba5d98b5eece2cbc4b707880683e0238fbdd3b3644d6584d6e30bfc64`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何判读类、推算类或入选资格类列名；CTNS 17p13.2 基因双等位变异原文照录，LCL 与 eGFR 分轨存储，q6h/q12h 给药时刻表只存原始次数与原因原文，8 项多系统随访采用四档纯流程词表（未安排 / 已预约 / 已做·结果待核 / 已核对）。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
