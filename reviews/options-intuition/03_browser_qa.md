# Round 3 三端浏览器真机验收报告：`options-intuition`（《期权与非线性收益 · 互动实验室》）

- **验收日期**：2026-12-10
- **验收环境**：Vite 本地开发服务 `http://127.0.0.1:5173/`（内置 `browser` 真机子代理逐课操作）
- **覆盖视口**：桌面端 `1440×900` · iPad 端 `768×1024` · 手机端 `390×844`
- **覆盖主题**：亮色护眼纸张主题（Light）× 暗色深空墨纸主题（Dark）
- **最终结论**：**PASS（全部 10 课实操通关 + 4 处视觉/排版缺陷修复复验全部通过 + 全站 8 门课零回归）**

---

## 一、书架融合、路由与全局 `Cmd+K` 检索验收

| 验收项 | 测试操作与实测结果 | 状态 |
| --- | --- | --- |
| **8 门课学习路线图排序** | 清除本地进度重置为 `0 / 80` 后检查 `#/`，全部 8 门课按 `recommendedOrder` 严格展示 `01`–`08`：`money-rates-macro`、`investing-and-allocation`、`financial-statements-101`、`probability-bayesian`、`quant-intuition`、`options-intuition`、`ml-tree-models`、`llm-and-agents` | PASS |
| **难度与分类筛选** | 点击 `301 硬核进阶` 筛选返回 2 门课（含 `options-intuition`）；点击 `衍生品与波动率` 分类返回 1 门课（`options-intuition`） | PASS |
| **来源台账诚实展开** | 在书架展开 `options-intuition` 的「查验通读来源」面板，确认显示 11 份完整一手文献、`55 / 55` 块 100% 通读，以及 `MISSING_SOURCES.md` 诚实缺口说明 | PASS |
| **全局 `Cmd+K` 检索与 Hash 防 404** | 全局索引共 `524` 条词条；依次搜索 `"Put-Call Parity"`、`"Gamma"`、`"IV Crush"`、`"Iron Condor"`、`"VIX"`、`"Delta 对冲"` 均即时命中对应课时；点击跳转至 `#/course/options-intuition/lesson-08-multileg-iron-condor` 后强制刷新，HTTP `200` 零 404 | PASS |
| **闯关计数持久化** | 完成全部 10 课 `ChallengeCard` 闯关后返回 `#/` 并刷新页面，全局闯关进度准确保持 `10 / 80` | PASS |

---

## 二、全部 10 课互动模拟器与 `ChallengeCard` 真机实操通关记录

| 课时 | 路由 ID | 实测核心操作与自动化通关判定 | 状态 |
| --- | --- | --- | --- |
| 第 1 课 | `lesson-01-payoff-asymmetry` | 从 Short Put 切换至 Long Call（权利金比例 `<= 15%`）触发通关总结；展开「严谨依据与原书出处」面板并完成 Q1 情景测验交互 | PASS |
| 第 2 课 | `lesson-02-intrinsic-parity` | 在违反 Put-Call Parity 的报价场景中选择 `sell-call-buy-put-buy-stock-borrow-pvK` 锁定无风险套利并自动通关 | PASS |
| 第 3 课 | `lesson-03-binomial-replication` | 切换 Put + 美式期权，验证 1 / 3 / 5 步二叉树展开；将主观上涨概率 `pReal` 分别拉至 `<= 20%` 与 `>= 80%`，验证无套利理论价严格恒定（`$12.554`）并触发通关 | PASS |
| 第 4 课 | `lesson-04-bsm-five-knobs` | `spot=100`、`vol=25%` 下运行 T+0 时间衰减步进动画（`180d -> 1d`）观察逼近到期折线并触发通关；测试「再次尝试」重置（`1d -> 180d`）生效 | PASS |
| 第 5 课 | `lesson-05-delta-gamma` | 将现价调至平值 `spot=100`、剩余到期调至 `1 天`，ATM Gamma 突破 `>= 0.08` 复现末日轮 Gamma 核爆并通关 | PASS |
| 第 6 课 | `lesson-06-theta-vega-ivcrush` | 财报夜标的上涨 `+4%` 叠加 IV Crush 场景下，验证裸买 Call 亏损，切换至 `bull-call-spread`（`K1=100`、`K2=104`）对冲 Vega 坍塌并通关 | PASS |
| 第 7 课 | `lesson-07-iv-smile-skew-vix` | 调节 `atmVol=20%`、`skewSlope=0.40`、`smileCurvature=0.25`、`crashTailIntensity=1.35`（实测 `25d Put Skew=+16.3%`、`VIX=78.9`）通关；实测 IV 反解求解器正确拒绝低于内在价值报价（`$5`）并在有效报价（`$12`）收敛 | PASS |
| 第 8 课 | `lesson-08-multileg-iron-condor` | 自由拼装 4 腿铁鹰策略（`88P/+1`、`94P/-1`、`106C/-1`、`112C/+1`），实测 `PoP 69.0%`、最大封顶亏损 `-$4.72`，到期线 / T+0 线与组合希腊字母仪表盘联动正确并通关 | PASS |
| 第 9 课 | `lesson-09-delta-hedging-scalp` | 切换 `choppy-high-rv` 场景与 `delta-band` 策略，单步推进至到期完成动态对冲，实测收益 `$4.55` 跑赢裸仓 `-$2.50` 并通关 | PASS |
| 第 10 课 | `lesson-10-tail-survival` | 在极端跳空压力测试下切换至 `bull-put-spread` + `linear-usd` + `200` 张，达成「安全存活」（回撤 `-18.0%`、保证金比率 `4.38x`）通关；验证折叠出处与 Q1 情景测验 | PASS |

---

## 三、三端视口 × 亮/暗双主题全量体检指标

| 体检维度 | `1440×900` 桌面（亮/暗） | `768×1024` iPad（亮/暗） | `390×844` 手机（亮/暗） | 状态 |
| --- | --- | --- | --- | --- |
| 控制台报错 / 未捕获异常 | `0` | `0` | `0` | PASS |
| 静态资源与网络请求失败 | `0` | `0` | `0` | PASS |
| 页面级横向溢出（`scrollWidth > innerWidth`） | `0` | `0` | `0` | PASS |
| 暗色模式刺眼纯白背景 / SVG 白块 | `0` | `0` | `0` | PASS |
| 测验卡片残留未解析 Markdown 符号 | `0` | `0` | `0` | PASS |
| 移动端滑块触控热区（`< 36px`） | N/A | N/A | `0`（全部达标） | PASS |
| 移动端折叠侧边栏隐藏态 | N/A | N/A | `isVisible() === false` | PASS |

---

## 四、首轮 QA 发现的 4 项视觉/布局缺陷及修复复验记录

在首轮三端巡检中发现以下 4 处图表标注或宽表容器排版缺陷，全部当场修复并在相同视口与双主题下二次复验通过：

1. **`Sim01PayoffQuadrants.tsx`（第 1 课）：`S = K = $100` 时 SVG 竖线标注叠字**
   - **现象**：当现价 `S` 与行权价 `K` 重合或相邻极近时，`"行权价 K=$100"` 与 `"现价 S=$100"` 两条标注文字重叠。
   - **修复**：在 `web/src/courses/options-intuition/components/Sim01PayoffQuadrants.tsx` 中，当 `Math.abs(spotIndex - strikeIndex) <= 4` 时合并为单一清晰标注 `"S = K = $100"`，并加宽盈亏平衡点标注的最小间距阈值（`> 5`）。
   - **复验结果**：`1440×900`（亮色）与 `390×844`（暗色）实测 `overlaps: 0`，PASS。

2. **`Sim04BsmFiveKnobs.tsx`（第 4 课）：`S = K = $100` 时 SVG 竖线标注叠字**
   - **现象**：与第 1 课类似，平值默认状态下 `"K=$100"` 与 `"S=$100"` 两条竖线文字发生重叠。
   - **修复**：在 `web/src/courses/options-intuition/components/Sim04BsmFiveKnobs.tsx` 中，当 `Math.abs(spotIdx - strikeIdx) <= 4` 时自动合并为 `"S = K = $100"`。
   - **复验结果**：`390×844`（亮色）与 `1440×900`（暗色）实测 `overlaps: 0`，PASS。

3. **`Sim10TailStress.tsx`（第 10 课）：5 列历史极端冲击横向压测表被半宽双栏容器挤压截断**
   - **现象**：原 `.compare-grid` 两列网格使 5 列横向压测表仅获得半宽空间，桌面/平板端均出现表内横向裁切。
   - **修复**：在 `web/src/courses/options-intuition/components/Sim10TailStress.tsx` 中将压测表容器改为全宽纵向堆叠布局，并在窄屏端保留独立横向滚动容器及明确视觉提示 `"窄屏可左右滑动对比全列 →"`。
   - **复验结果**：`1440×900` 暗色实测 `tableW: 712 === parentW: 712`（零裁切），`768×1024` 暗色实测 `tableW: 663 === parentW: 663`（零裁切），`390×844` 亮色实测页面主体无溢出（`articleR: 390`）且提示可见，PASS。

4. **`Sim09DeltaHedgingGame.tsx`（第 9 课）：10 列逐日对冲台账在桌面/平板端略微超出表框**
   - **现象**：10 列逐日对冲记录表因表头文字较长、单元格水平内边距偏宽，在桌面及 iPad 视口下需横向滚动。
   - **修复**：在 `web/src/courses/options-intuition/components/Sim09DeltaHedgingGame.tsx` 中紧凑优化表头文案与单元格间距（`0.76rem`），并补充手机端 `"窄屏可左右滑动查看全列 →"` 提示。
   - **复验结果**：`1440×900` 暗色实测 `tableW: 749 === parentW: 749`，`768×1024` 暗色实测 `tableW: 700 === parentW: 700`，`390×844` 亮色实测页面无横向溢出（`articleR: 390`）且提示可见，PASS。

---

## 五、修复后全量回归测试与生产构建签收

在完成上述 4 项修复并二次真机复验后，执行全量单元测试与静态站点生产构建：

- **`cd web && npm test`**：**28 / 28 测试文件、419 / 419 项单测 100% PASS**（耗时 `3.38s`，其中 `options-intuition` 含 `58` 项核心数学与可解性单测，`shell.test.ts` 含全部 8 门课 80 节课时 SSR 渲染冒烟测试）。
- **`cd web && npm run build`**：`tsc -b && vite build` 成功编译打包 **1,863 个模块**（耗时 `1.43s`），零 TypeScript 错误、零构建警告，保持 `base: './'` 纯静态可部署。

> 核验签收结论：`options-intuition` 全部 10 课在 390px / 768px / 1440px 三端视口与亮/暗双主题下通过 Round 3 真机浏览器验收，准予进入最终全站门禁签收与交付。
