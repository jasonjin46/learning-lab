# Round 2 零基础读者试读与教学法审查报告（Pedagogy Review）：`options-intuition`

- **审查日期**：2026-12-10
- **审查视角**：已完成 `quant-intuition`（掌握概率、正态分布、期望、方差、$\sqrt{T}$ 缩放与随机游走直觉），但**首次接触期权与波动率衍生品**的聪明初学者（Cold-Start Beginner）。
- **审查范围**：
  - 课程注册与概念索引：`web/src/courses/options-intuition/index.ts`
  - 全 10 课正文与测验：`web/src/courses/options-intuition/lessons/lesson01.tsx` .. `lesson10.tsx`
  - 全 10 个互动实验室与闯关配置：`web/src/courses/options-intuition/components/Sim01*.tsx` .. `Sim10*.tsx`、`web/src/courses/options-intuition/math/challenges.ts`
- **审查结论汇总**：
  - **MAJOR（重大教学法障碍 / 长段落墙 / 术语断层 / 代码词泄漏）**：**5** 项（涉及 14 处具体位置）
  - **MINOR（细节润色 / 符号衔接 / 交互引导摩擦）**：**5** 项（涉及 13 处具体位置）
  - **PASS（教学设计优秀亮点）**：整体“先直觉比喻 → 互动沙盒先踩坑再拆弹 → 真实历史翻车案例 → 严谨边界与 40 道直觉测验”的骨架极佳；生活类比（买房定金 vs 车险保单、合成期权工厂、开车速度表与油门加速度、乐高积木与保险翼、做市商自动高抛低吸机器）非常抓人，40 道测验全部重直觉推理而非死记硬背。

---

## 一、审计维度总览（PASS / 待修复项对照）

| 审计维度 | 整体评价 | 主要发现 |
| :--- | :---: | :--- |
| **1. 反文字墙（`≤ 4` 行/段）** | 需微调 | 主正文绝大多数 `<p>` 控制在 2–3.5 行，但 `lesson05`、`lesson07`、`lesson09` 的 `<CalloutBox>` 内各有 1–2 段达到 **4.5–5.5 行**；`lesson10` 两张半宽 `.compare-card` 段落长达 **5.4–6.1 行**。 |
| **2. 术语脚手架与先喻后名** | 需补全 | `实值 ITM / 平值 ATM / 虚值 OTM`、`欧式 vs 美式`、`牛市看涨价差`、`25-Delta Put`、`币本位反向期权`、`X:PM` 等关键概念在首次出现时缺少前置白话定义；第 1 课把凸函数误写成“向下弯曲”。 |
| **3. 推导连贯性与模拟器引导** | 需微调 | 第 3 课“毛利率”用词误导且未在正文搭桥 `p*`（风险中性概率）；第 7 课缺少模拟器导览步骤；第 9 课模拟器初始停在终局导致“单步推进”初始灰显不可点。 |
| **4. 测验与闯关卡片清晰度** | 需修复 | 40 道测验直觉解释扎实（**PASS**），仅 L04 Q4 考到正文未命名的 `Rho`、L05 Q1 用到正文未铺垫的 `0.5×Γ·(ΔS)²`；**主要瑕疵在 `challenges.ts` 的 L07–L10 闯关文案直接泄漏了 `!isUncappedLoss`、`choppy-high-rv`、`linear-usd`、`liquidated === false` 等代码变量名**。 |

---

## 二、MAJOR 发现清单与外科手术级改写建议

### MAJOR-1：第 1–2 课核心基础概念脚手架缺失（`行权价 K`、`ITM/ATM/OTM`、`欧式/美式`），且第 1 课“凸函数”弯曲方向描述写反
- **级别**：`MAJOR`
- **位置**：
  - `web/src/courses/options-intuition/lessons/lesson01.tsx:74, 82, 93, 105, 108, 124`
  - `web/src/courses/options-intuition/components/Sim01PayoffQuadrants.tsx:361`
  - `web/src/courses/options-intuition/lessons/lesson02.tsx:32, 35, 81`
- **问题详情**：
  1. `lesson01.tsx:74, 82` 表格里直接出现 `K − 权利金`、`权利金 − K`，但前文从未定义“约定交易价叫做**行权价（Strike Price，简记为 $K$）**”；`line 93` 出现“裸卖”未解释“裸（Naked）”指不持现货也不买保护腿；`line 105, 124` 与 `Sim01:361` 直接使用“虚值 / 实值 / 平值”，而 `lesson02.tsx:32` 也直接出现 `平值 ATM` 与 `深度实值`，**全课程前两课从未系统定义 `实值 (ITM) / 平值 (ATM) / 虚值 (OTM)` 对 Call 和 Put 的判定方向**。
  2. `lesson02.tsx:35` 直接说“欧式期权必须熬到 1 年后才能拿到那 $100 现金”，但正文此前从未介绍过 **欧式（只能到期日行权）vs 美式（到期前随时可提前行权）** 的区别。
  3. `lesson01.tsx:108` 写道：`是一条向下弯曲的“凸函数”（Convexity）`——几何直觉写反了！标准期权价值曲线随股价呈碗状**向上弯曲**（数学上叫“下凸”，斜率越来越陡），“向下弯曲”会让初学者误以为是向下凹的负凸性曲线。
- **改写方案**：
  - **1）`lesson01.tsx:26` 后补一句基础定义**：
    > 在期权合同里，上面约定的“200 万元买房价 / 20 万赔付线”叫做**行权价（Strike，简记为 `K`）**；不持有股票或保护腿、赤手空拳直接当卖方则称为**“裸卖（Naked Short）”**。
  - **2）`lesson01.tsx:108` 修正几何描述**：
    - 原文：`标准期权的价值关于股价是一条向下弯曲的“凸函数”（Convexity）`
    - 改为：`标准期权的价值关于股价是一条像滑板 U 型池一样向上弯曲的“正凸性曲线”（Convexity）`
  - **3）`lesson02.tsx:28` 后（`CalloutBox` 之前）新增 3 行“行话速查小卡片”**：
    > 顺手记下两个交易员天天挂在嘴边的分类词：
    > - **实值 / 平值 / 虚值（ITM / ATM / OTM）：** 假如此刻立刻行权**能直接赚到钱**（Call 的 `S > K`，或 Put 的 `S < K`）叫**实值（ITM）**；现价贴着行权价（`S ≈ K`）叫**平值（ATM）**；现在行权**一分不值**（Call 的 `S < K`，或 Put 的 `S > K`）叫**虚值（OTM）**。
    > - **欧式 vs 美式期权：** **欧式（European）**只能等到到期日当天才能行权；**美式（American）**在到期前的任何一天都可以随时提前行权。

---

### MAJOR-2：第 2–3 课数学符号断层（`q`、`e^(−qT)`、`p*`、`u/d/R`）与误导性中文术语“毛利率”
- **级别**：`MAJOR`
- **位置**：
  - `web/src/courses/options-intuition/lessons/lesson02.tsx:13, 53, 63, 74`
  - `web/src/courses/options-intuition/lessons/lesson03.tsx:19, 30, 49, 116`（关联 `Sim03BinomialTree.tsx:315, 347, 404`）
- **问题详情**：
  1. `lesson02.tsx:63` 写 `买入 1 股股票（含股息再投资为 e^(−qT) 股）`，不仅没有定义 `q` 是连续股息率（`r` 是无风险利率），而且把方向说反了——现实是今天只需买入 `e^(−qT)` 股，靠分红自动滚存到到期日才正好凑成 `1` 整股！
  2. `lesson03.tsx:19`（及测验 `line 116`）把无风险本息因子 `R = 1.25` 写成 `银行无风险借贷毛利率是 25%`（“毛利率”在中文财经语境是企业营收减成本的 Gross Margin，初学者极易看懵）。
  3. `lesson03.tsx` 正文只讲了 `(Δ 股 + B 元)` 复制组合，紧接着在 `Sim03BinomialTree.tsx:315, 347, 404` 直接弹出 `风险中性概率 p*`、`上涨因子 u`、`下跌 d`、`R`，正文完全没搭桥说明 `p*` 是怎么从复制成本里整理出来的（它只在默认折叠的 `rigorousBasis` 里）。
- **改写方案**：
  - **1）`lesson02.tsx:63` 改为**：
    > 买入 **`e^(−qT)` 股股票**（其中 `q` 为连续股息率，分红自动再投资后到期正好滚成整整 `1` 股 `S_T`；若股票不分红 `q = 0`，就是直接买 `1` 股）+ 买入 **1 份欧式 Put**。
    - 并在 `line 53` 补充 `（r 为年化无风险利率）`。
  - **2）`lesson03.tsx:19` 与 `line 116` 替换“毛利率”**：
    - `line 19` 改为：`银行半年期无风险利率是 25%（即存 $1 到期连本带息变成 R = 1.25 美元）`
    - `line 116` 改为：`无风险本息倍数 R = 1.05（单期利率 5%）`
  - **3）`lesson03.tsx:43`（`CalloutBox` 末尾）新增 3 行桥梁过渡**：
    > 把上面的复制成本 `V_0 = Δ·S + B` 做个代数变形，就能改写成 `e^(−rΔt) × [p*·V_涨 + (1−p*)·V_跌]`，其中 `p* = (R − d)/(u − d)`（`u`、`d` 分别是涨跌倍数，`R` 是无风险本息倍数）。
    >
    > 数学家给这个只由涨跌幅度与利率决定的权重 `p*` 起了个名字叫**风险中性概率**——它不是现实中股价上涨的概率，而是“复制成本换算出的等价权重”。

---

### MAJOR-3：6 处段落明显超过 4 行红线（反文字墙违规）
- **级别**：`MAJOR`
- **位置**：
  - `web/src/courses/options-intuition/lessons/lesson05.tsx:65-67`（`<CalloutBox>` 内约 182 中文等价字 ≈ **4.8–5.0 行**）
  - `web/src/courses/options-intuition/lessons/lesson05.tsx:68-70`（`<CalloutBox>` 内约 192 中文等价字 ≈ **5.1–5.5 行**）
  - `web/src/courses/options-intuition/lessons/lesson07.tsx:69-75`（`<CalloutBox>` 内约 194 中文等价字 ≈ **5.1 行**）
  - `web/src/courses/options-intuition/lessons/lesson09.tsx:96-99`（`<CalloutBox>` 内约 171 中文等价字 ≈ **4.5–4.8 行**）
  - `web/src/courses/options-intuition/lessons/lesson10.tsx:59-62`（半宽 `.compare-card` 内 134 中文等价字 ≈ **6.1 行**）
  - `web/src/courses/options-intuition/lessons/lesson10.tsx:66-69`（半宽 `.compare-card` 内 120 中文等价字 ≈ **5.4 行**）
- **问题详情**：
  - 即使正文区在 720px 下能容纳 ~40–42 字/行，`<CalloutBox>` 因内边距和图标更窄，而 `.compare-grid` 的双列卡片宽度仅约 ~330px（约 21–23 字/行），导致上述 6 处 `<p>` 在桌面端实际渲染为 5–6 行的密集“文字墙”，严重拉高初学者阅读负荷。
- **改写方案**（拆分为短句 `<p>` 或要点列表）：
  - **`lesson05.tsx:65-70`** 拆为两条短列表或 4 段短句（每段 ≤ 2.5 行）：
    ```tsx
    <ul>
      <li>
        <strong>散户买 Call 引爆做市商追涨（2021 年 1 月 GME）：</strong>股价数日从 <strong>$20</strong> 飙至 <strong>$483</strong>。卖给散户虚值 Call 的做市商处于剧烈<strong>负 Gamma</strong>——股价每涨一截，负 Delta 敞口就急剧扩大，迫使对冲系统在现货市场<strong>机械追买正股</strong>，反过来引爆逼空螺旋（Gamma Squeeze）。
      </li>
      <li>
        <strong>交易所加装“末日减震阀”（Deribit 规则）：</strong>交割前最后 30 分钟（<code>07:30–08:00 UTC</code>）平值 Gamma 飙至极限，极易引发 <strong>Pin Risk（钉子风险：价格卡在 K 附近让对冲盘来回打脸砍仓）</strong>。为此 Deribit 强制按 <code>(1 − t/30)</code> 线性衰减账面推送 Delta，防止踩踏盘口（<code>[Doc05-Deribit, L485-L538]</code>）。
      </li>
    </ul>
    ```
  - **`lesson07.tsx:69-75`** 拆为两段 ≤ 3 行的 `<p>`：
    - 第一段写“单日 20 个标准差崩盘吓醒卖方 + 左尾绝非几年一遇”；
    - 第二段单独列 `1993/1994` Derman & Kani 实测偏斜数据与 `2020 年 3 月` VIX `85.47` 数据。
  - **`lesson09.tsx:96-99`** 拆为两段：第一段点出核心公式里乘数 `½·Gamma·S²` 的含义；第二段写“前半月早早偏离 K、后半月在低 Gamma 区空转”的例子。
  - **`lesson10.tsx:56-71`** 两张半宽 `.compare-card` 改为精炼的 2 段/卡片（或拆成 3 行要点 `<ul>`），确保每块文字视觉不超过 3–4 行（具体见 **MAJOR-4** 中关于币本位反向期权的拆分改写）。

---

### MAJOR-4：第 6、7、8、10 课多处专业术语未作前置类比直接“冷抛”
- **级别**：`MAJOR`
- **位置**：
  - `web/src/courses/options-intuition/lessons/lesson06.tsx:101, 123`
  - `web/src/courses/options-intuition/lessons/lesson07.tsx:52, 90, 98`（及 `Sim07IvSmileVix.tsx:346, 454`）
  - `web/src/courses/options-intuition/lessons/lesson08.tsx:42-47, 113`（及 `Sim08MultiLegBuilder.tsx:156-158`）
  - `web/src/courses/options-intuition/lessons/lesson10.tsx:60, 79, 111`
- **问题详情**：
  1. **`lesson06.tsx:101`（牛市看涨价差）& `123`（借方价差）**：第 8 课才正式教多腿组合，第 6 课正文前 100 行**从未解释什么是“牛市看涨价差”**，却在实验室第 2 步直接命令初学者点“牛市看涨价差”；`line 123` 的“借方价差”也未解释“借方 = 开仓净花钱”。
  2. **`lesson07.tsx:52, 98` & `Sim07`**：正文冷抛“卖备兑 Call”（此前未教过 Covered Call）与“期限升水（Contango）”；`Sim07` 和闯关任务冷抛 **`25-Delta Put`**（初学者极易把 `25-Delta` 误解为行权价 `$25` 或 `25%`）；且 `<Sim07IvSmileVix />` 上方缺少操作导览。
  3. **`lesson08.tsx:43-46, 113`**：表格列出 `Bull Put Spread = +1 Put(K1) & -1 Put(K2)`，初学者常困惑“为什么两个 Put 拼起来反而叫‘牛市’”；`line 113` 冷抛从未讲过的“不对称蝶式（Broken-Wing Butterfly）”与“贷方”。
  4. **`lesson10.tsx:60, 79, 111`**：先直接写出 `(K − S_T) / S_T` 枚币，未先用 1 句话交代“币本位反向期权 = 用 BTC 收保费、用 BTC 赔付，币价跌时赔的美元要除以更便宜的币价”；`line 79` 直接抛出交易所内部代号 **`X:PM`** 和 **`Offset-Only`**，零基础读者完全看不懂；`line 111` 冷抛 `Cash-Secured`。
- **改写方案**（精简补全前置脚手架）：
  - **`lesson06.tsx:91`（第 3 节开头）加 2 句过渡**：
    > 既然单腿买入高 IV 期权这么容易被 Vega 砸死，怎么“拆弹”？答案是**同时买入低行权价 Call、再卖出高行权价 Call**——这就叫**牛市看涨价差（Bull Call Spread）**：卖出的那条腿帮你把多余的 Vega 恐慌溢价退还回来，哪怕建仓净掏钱（行话叫**借方价差 Debit Spread**），也能大幅抵御 IV Crush！
  - **`lesson07.tsx:52`** 改为：`还有大批机构手里拿着现货、顺手在上方卖出虚值 Call 赚外快（**备兑看涨 Covered Call**），一起压低右侧 IV。`
  - **`lesson07.tsx:90`（`<Sim07IvSmileVix />` 上方）新增 3 步导览**，并顺手定义 **`25-Delta Put`**（即“Delta = -0.25 的轻度虚值看跌期权，柜台常用它当左尾恐慌的标尺”）；`line 98` 补充 `（即远月合约比近月贵，基金每月卖出快到期低价合约、买入下月高价合约，持续高买低卖流血）`。
  - **`lesson08.tsx:62`（表格下方）加 2 句解释**：“为什么两个 Put 拼起来叫**牛市**看跌价差？因为核心是卖出更高价的 Put 收租、买更低价的 Put 当保险，盼着股价不暴跌；习惯上把开仓净收钱叫**贷方（Credit）**，净掏钱叫**借方（Debit）**。” 并将 `line 113` 改写为：`不对称蝶式（Broken-Wing Butterfly，即左右两翼宽度不等的 3 档组合）隐藏贷方硬亏损。`
  - **`lesson10.tsx:59-62`** 改写为两段短文（同步解决文字墙）：
    > 在 Deribit 等平台的**币本位反向期权**中，保费和赔付都直接用 BTC/ETH 结算：美元亏 `(K − S_T)` 时，必须折算成 **`(K − S_T) / S_T` 枚币**赔出。
    >
    > 币价腰斩跌破 `K/2` 时，单张 Put 价格突破 **1 枚币**并按 `1/S` 飙升，维持保证金切至 `1.075 × Mark`——赔出的币数暴涨的同时，抵押的币本身美元价值也在暴跌，形成双向绞杀（<code>[Doc05-Deribit, L69-L105]</code>）。
  - **`lesson10.tsx:79, 111`**：将 `X:PM` 与 `Offset-Only` 写透为 `在跨币种组合保证金（X:PM）下，用仅能抵扣保证金却不能直接赔付亏损的（Offset-Only）山寨币现货做备兑卖 Call`；将 `Cash-Secured` 补上 `（账户里放足按 K 接盘的全部现金）`。

---

### MAJOR-5：`ChallengeCard` 目标与检查清单直接泄漏原始代码标识符
- **级别**：`MAJOR`
- **位置**：`web/src/courses/options-intuition/math/challenges.ts:142, 152, 162, 172, 644, 725, 798, 868, 872`
- **问题详情**：
  - 学习者在网页界面看到的 `ChallengeCard` 目标描述与动态清单中，多处出现了未经翻译的 TypeScript 变量名、布尔表达式和内部枚举值：
    - L07 (`line 142, 644`): `atmVol ≤ 30%`
    - L08 (`line 152, 725`): `（!isUncappedLoss）`（普通读者完全看不懂感叹号取反代码写法！）
    - L09 (`line 162, 798`): `（choppy-high-rv，且 RV > IV）`、`（非 unhedged）`、`（hedgedPnl > unhedgedPnl）`
    - L10 (`line 172, 868, 872`): `（contracts ≥ 1）`、`（liquidated === false）`、`linear-usd`、`（liquidated = true）`
- **改写方案**（`challenges.ts` 全部替换为与页面按钮一致的自然中文）：
  - `line 142, 644`: `atmVol ≤ 30%` → `平值波动率（ATM Vol）≤ 30%`
  - `line 152, 725`: `（!isUncappedLoss）` → `（锁死双边最大亏损上限）`
  - `line 162, 798`:
    - `choppy-high-rv` → `「剧烈震荡 (高 RV)」`
    - `（非 unhedged）` → `（告别“不对冲 (裸持)”）`
    - `（hedgedPnl > unhedgedPnl）` → `（对冲净收益严格跑赢裸持）`
  - `line 172, 868, 872`:
    - `（contracts ≥ 1）` → `（卖出张数 ≥ 1 张）`
    - `linear-usd` → `「线性 USD 保证金」`
    - `（liquidated === false）` / `（liquidated = true）` → `（当前状态：安全存活 / 已触发强平）`

---

## 三、MINOR 发现清单与润色建议

1. **MINOR-1（`lesson01.tsx:96` 与 `Sim01PayoffQuadrants.tsx:472` 文案定位与超前术语）**：
   - `lesson01.tsx:96` 指示读者看 `右上角的盈利概率（PoP）`，但实际“盈利概率 (PoP)”指标卡位于图表**下方**第 3 格（并非右上角）；且 `Sim01` `line 472` 的提示 `风险中性对数正态下到期 PnL > 0 概率` 提前使用了第 3 课才讲的“风险中性”。
   - *建议*：将 `右上角` 改为 `下方指标卡`；将 `Sim01:472` 提示改为 `按当前波动率与路径分布估算的到期盈利概率`。

2. **MINOR-2（第 4 课符号顺序与缺失希腊字母命名 `Rho`）**：
   - `lesson04.tsx:27` 提前出现 `N(d1) 和 N(d2)`（第 3 节 `line 92` 才拆解）；`line 67` 表格第 ⑤ 行为 `无风险利率 r ↑`，未标注希腊字母名字 **`Rho`**，但 Quiz 4（`line 209, 221`）直接考 `（Rho > 0）` 与 `（Rho < 0）`；`line 92` 最好顺带点明 `N(·)` 是标准正态累积概率（范围 0 到 1）；`line 83` 建议加一句括号区分“今日现价曲线（交易员常叫 **T+0 曲线**）”与“剩余到期天数 **T**”。
   - *建议*：`line 27` 改为 `与其死记偏微分公式里的字母`；`line 67` 改为 `⑤ 无风险利率 r ↑（希腊字母 Rho）`；`line 92` 补 `（其中 N(·) 表示标准正态分布下的累积概率）`。

3. **MINOR-3（第 5 课 `0DTE`、`0.3989`、`Volga` 与 Quiz 1 的 `0.5×Γ·(ΔS)²` 衔接）**：
   - `lesson05.tsx:13, 44` 首提 `0DTE` 时未展开英文全称（`Zero Days to Expiration，即临近或当日到期的“末日轮”`）；`line 61` 出现常数 `0.3989` 未说明来源（`即正态钟形曲线最高点 1/√(2π) ≈ 0.3989`）；`Sim05DeltaGamma.tsx:351` 卡片显示 `Volga = ...`，但正文未提过 `Volga`（建议在 `line 75` 或 `Sim05` 提示里补充：`Volga` 衡量波动率大幅波动时 Vega 自身的变化速度）；Quiz 1（`lesson05.tsx:114`）直接计算 `0.5×0.06×9`，建议在正文第 1 节或第 3 节补一句直觉说明（“涨 $3 期间 Delta 从 0.50 匀加速升到 0.68，多出来的加速奖金正好等于 `½ × Gamma × (ΔS)²`”）。

4. **MINOR-4（第 2、6、7、8 课零星可读性与术语微调）**：
   - `Sim02IntrinsicAndParity.tsx:396`：`净 Delta = 0`（第 5 课才教 Delta），建议改为 `净方向敞口 (Delta) = 0`。
   - `lesson06.tsx:37-40`：`.compare-card` 内 92.5 中文等价字（半宽约 4.2 行），建议分成两段短 `<p>`；`Sim06ThetaVegaCrush.tsx:373` 的柱子 `高阶交叉 (二阶以上)` 可在 `sim-insight` 加 1 句话解释“股价大跳叠加 IV 腰斩时，Vega 与 Delta 联动产生的余项”。
   - `lesson07.tsx:33` 补 6 字解释 `混合牛顿–二分法（切线加夹逼快速反解）`；`line 50-53` `.compare-card`（约 4.7 行）微调拆分；`line 71-72` 的 `90% 行权价处` / `104% 处` 改为 `相当于现价 90% 的行权价处` / `104% 处`，避免初学者与 `17%` IV 混淆。
   - `lesson08.tsx:79-81`（约 4.1 行）拆成两句短 `<p>`。

5. **MINOR-5（第 9 课模拟器初始步态冲突、`VRP`/`bps` 释义与第 10 课缩写）**：
   - **重要交互细节**：`Sim09DeltaHedgingGame.tsx:92` 初始化 `currentStep` 为 `input.steps`（即一进来就停在终点 `Step 30 / 30`），导致 `line 220` 的「单步推进」按钮初始处于 **`disabled`（灰显不可点）** 状态，这与 `lesson09.tsx:62` 指引初学者“点击「从头播放」或「单步推进」”略有冲突！建议在 `lesson09.tsx:62` 补充 `（若当前停在第 30 步，点「回到第 0 步」即可逐格单步推进）`。
   - `lesson09.tsx:50` 首提 `VRP` 时同步释义（`波动率风险溢价 VRP：因为市场习惯为防暴跌多付一层保费，平时 IV 长期略高于真实波动 RV`）；`line 65` 给 `90 bps` 补括号 `（即千分之 9 手续费）`；`line 100-103`（约 4.0 行）可微调拆分为两句。
   - `lesson10.tsx:33` 给 `市值 MV` 补 `（Mark Value，按市价买回平仓的价格）`；`line 181` 测验 `intuitionExplanation` 中的 `MM` 建议写全称 `维持保证金`。

---

## 四、逐课 40 题测验与教学亮点核查（PASS 总览）

- **40 道情境判断测验（L01–L10 每课 4 题）**：
  - 除上述 `lesson04.tsx` Q4 提前出现 `Rho` 命名、`lesson05.tsx` Q1 使用 `0.5·Γ·(ΔS)²` 未在正文铺垫外，**全部 40 道题均做到了“场景化决策 + 4 选 1 排雷 + 每个错误选项精准点破思维误区 + 直觉化原理解释”**，无任何考死记硬背的题目（**PASS**）。
- **课程核心教学亮点（建议保留）**：
  - 第 1 课默认故意把读者放进“69.8% 高胜率裸卖 Put 陷阱”再让其亲手逃离；
  - 第 3 课用 `借 $13.33 + 自掏 $20 = $33.33 买 2/3 股` 彻底讲透“主观涨跌概率为何被踢出公式”；
  - 第 6 课用“方向猜对 +4% 却暴亏 -81%”的财报夜真实困局切入，再用牛市价差现场拆弹；
  - 第 9 课用 `100 → 106 → 94 → 100` 原点往返实例直观演示 Gamma Scalping 为什么必须高抛低吸；
  - 第 10 课在 Sandbox 中直接用 2020 熔断与币本位双杀螺旋作毕业大考，完成从理论到风控生存的闭环。

---

## 五、Re-Verification Pass（复检闭环核验）

- **复检时间**：2026-12-10
- **全量回归测试实测**：执行 `cd /Users/jason/Developer/learning-lab/web && npm test`，**27 个测试文件 / 402 个测试用例 100% 通过**（含 `shell.test.ts` 全 8 门课 80 课 `renderToStaticMarkup` 渲染冒烟测试，零报错、零 `NaN`/`Infinity`/`undefined` 泄漏）。
- **正文段落长度扫描**：对修改后的 `lesson01.tsx`–`lesson10.tsx` 重新扫描所有 `<p>` 段落，原 6 处超长文字墙（L05、L07、L09、L10）均已拆分至 `≤ 3–4` 行。

### 逐项复检核验台账

| 原问题编号 | 涉及文件与位置 | 复检核验结果 | 状态 |
| :--- | :--- | :--- | :---: |
| **MAJOR-1** | `lesson01.tsx:32-34, 111`、`lesson02.tsx:30-40` | `行权价 K`、`裸卖` 已在 L01 §1 定义，凸性描述已修正为“像滑板 U 型池一样向上弯曲的正凸性曲线”；§3 列表后误粘贴的 3 行重复段落已清除；L02 已补全“行话速查小卡片”（`ITM / ATM / OTM` 及 `欧式 vs 美式`）。 | **RESOLVED / PASS** |
| **MAJOR-2** | `lesson02.tsx:65, 75`、`lesson03.tsx:19, 44-48, 122` | L02 已定义 `r`、`q` 及 `e^(−qT)` 股滚存逻辑；L03 已将“毛利率”替换为“无风险利率 / 本息倍数 R”，并在 §1 结尾补全 `V_0 = Δ·S + B` 到 `p*`、`u`、`d`、`R` 的桥梁过渡。 | **RESOLVED / PASS** |
| **MAJOR-3** | `lesson05.tsx:65-72`、`lesson07.tsx:71-76`、`lesson09.tsx:96-109`、`lesson10.tsx:59-73` | 6 处超 4 行的 `<CalloutBox>` / 半宽 `.compare-card` 长段落已全部拆分为 `≤ 3–4` 行短段落或要点列表。 | **RESOLVED / PASS** |
| **MAJOR-4** | `lesson06.tsx:95-99, 130`、`lesson07.tsx:54, 91-104, 114`、`lesson08.tsx:64-70, 124`、`lesson10.tsx:59-64, 83, 115` | 已全部补齐前置白话解释（`牛市看涨价差`、`借方/贷方`、`备兑看涨 Covered Call`、`25-Delta Put`、`期限升水 Contango`、`不对称蝶式`、`币本位反向赔付`、`X:PM / Offset-Only`、`Cash-Secured`）以及 `<Sim07IvSmileVix />` 上方 3 步导览。 | **RESOLVED / PASS** |
| **MAJOR-5** | `challenges.ts:142, 152, 162, 172, 644, 725, 798, 868, 872` | 全部泄漏在 `ChallengeCard` 目标与检查清单中的代码标识符（`!isUncappedLoss`、`atmVol`、`choppy-high-rv`、`unhedged`、`hedgedPnl > unhedgedPnl`、`contracts ≥ 1`、`liquidated === false`、`linear-usd`、`liquidated = true`）均已替换为与 UI 按钮一致的自然中文。 | **RESOLVED / PASS** |
| **MINOR-1** | `lesson01.tsx:99`、`Sim01PayoffQuadrants.tsx:472` | 已改为“下方指标卡”，且指标卡提示不再提前使用“风险中性”。 | **RESOLVED / PASS** |
| **MINOR-2** | `lesson04.tsx:27, 67, 83, 92` | 已删除前置 `N(d1)/N(d2)`、表格补齐 `（希腊字母 Rho）`、解释 `T+0 曲线` 与 `N(·)` 标准正态累积概率。 | **RESOLVED / PASS** |
| **MINOR-3** | `lesson05.tsx:13, 38, 44, 61`、`Sim05DeltaGamma.tsx:351` | 已展开 `0DTE`、补充 `½·Gamma·(ΔS)²` 直觉来源、解释 `0.3989 = 1/√(2π)` 并为 `Volga` 添加通俗提示。 | **RESOLVED / PASS** |
| **MINOR-4** | `Sim02IntrinsicAndParity.tsx:396`、`lesson06.tsx:37-42`、`Sim06ThetaVegaCrush.tsx:443`、`lesson07.tsx:33, 50-55, 75`、`lesson08.tsx:87-92` | 已将 `净 Delta` 改为 `净方向敞口 (Delta)`、拆分窄卡片段落、解释 `高阶交叉 (二阶以上)`、补充牛顿–二分法与 `相当于现价 90% 的行权价` 澄清。 | **RESOLVED / PASS** |
| **MINOR-5** | `lesson09.tsx:50, 62, 65, 100-109`、`lesson10.tsx:33, 80, 185` | 已补充 `VRP`、`bps` 与 `市值 MV` 释义，写全 `维持保证金`，并在第 9 课导览中提示停在终点时点「回到第 0 步」即可单步推进。 | **RESOLVED / PASS** |

- **复检结论**：原全部 **5 项 MAJOR 与 5 项 MINOR** 均已核验修复到位（`lesson01.tsx` 重复段落亦已清除），`npm test`（27 文件 / 402 用例）全绿通过，Round 2 零基础读者试读与教学法审查 **100% RESOLVED / PASS**，可正式进入 Round 3 浏览器真机验收。

