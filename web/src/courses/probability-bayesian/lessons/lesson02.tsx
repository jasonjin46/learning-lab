import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig02BayesUpdate } from '../components/Fig02BayesUpdate';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-bayesian-updating',
  number: 2,
  shortTitle: '贝叶斯信念更新引擎',
  title: '第 2 课：贝叶斯更新引擎——信念如何随独立证据持续演化？',
  tagline:
    '既不被历史偏见锁死，也不被单一线索左右：贝叶斯赔率乘法将先验底盘与新证据的区分力度精确合成。',
  estimatedMinutes: 16,
  coreTakeaway:
    '贝叶斯更新的赔率形式极为简洁：后验赔率 = 先验赔率 × 似然比（贝叶斯因子）。从图灵破译恩格玛密码的分贝记分法，到 Beta-Binomial 共轭商家评分，其底层逻辑均是独立证据驱动下的序贯信念演化。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 赔率乘法：先验信念如何吸收新证据</h2>
        <p>
          理性判断需要同时兼顾两件事：尊重历史基础率，并按证据强度及时修正判断。将概率改写为<strong>赔率（Odds）</strong>——例如 <code>10%</code> 概率对应 <code>1:9</code> 赔率，<code>50%</code> 对应 <code>1:1</code>——贝叶斯定理便化简为直接的乘法：
        </p>
        <div
          style={{
            background: 'var(--bg-code)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.88rem',
          }}
        >
          后验赔率 = 先验赔率 × 似然比 LR
          <br />
          似然比 LR（贝叶斯因子 K）= P(证据 | H1) / P(证据 | H0)
        </div>
        <p>
          <strong>似然比 <code>LR</code></strong> 度量的并非证据在单一假设下有多常见，而是该证据在目标假设 <code>H1</code> 与对照假设 <code>H0</code> 下出现可能性的比值。当 <code>LR = 1</code> 时证据毫无区分力，信念维持原状；当 <code>LR = 5</code> 时，支持 <code>H1</code> 的赔率精确放大为原来的 5 倍。
        </p>
        <p>
          处理连续比例（如商家真实好评率）时，<strong>Beta-Binomial 共轭模型</strong>将先验信念表示为一组虚拟“伪计数”经验，每新增一条真实好评或差评，只需直接累加计数即可更新后验均值与 90% 可信区间。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 图解贝叶斯赔率连乘与先验收敛曲线</h2>
        <p>
          独立证据如何按赔率乘法逐级推升后验概率？以下两张图解展示赔率连乘阶梯与强弱先验的收敛过程。
        </p>

        <Fig02BayesUpdate />
      </section>

      <section className="lesson-section">
        <h2>3. 图灵分贝法与反直觉血型谜案</h2>

        <CalloutBox kind="case" title="真实历史案例：1940–1943 布莱切利园图灵 Banburismus 分贝法">
          <p>
            二战期间，艾伦·图灵在破译德军恩格玛密码机时，每截获一段重复字母模式，就须更新对密码转子排布假设的置信度。
          </p>
          <p>
            为避免手算连乘溢出，图灵将似然比取对数定义为<strong>分贝（<code>deciban = 10·log₁₀ LR</code>）</strong>：每多一条独立线索，直接将对数分值累加；当累计证据跨越 <code>+20~30 dB</code>（相当于 100~1000 倍似然比）时才触发破译行动。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反直觉侦探案例（MacKay / Think Bayes Ch.6）：吻合证据为何反而削弱嫌疑？">
          <p>
            凶案现场留下两份血迹：人群中占 <strong><code>60%</code> 的 O 型血</strong>，与仅占 <strong><code>1%</code> 的罕见 AB 型血</strong>。嫌疑人 Oliver 恰好是 O 型血，这是否加重了他的嫌疑？
          </p>
          <ul>
            <li>
              <strong>假设 A（Oliver 留了一处血）：</strong>唯一未知同伙须贡献罕见 AB 型，概率 <code>P(D|A) = 0.01</code>。
            </li>
            <li>
              <strong>假设 B（两名随机路人留血）：</strong>两人任意顺序凑齐 O 型与 AB 型，概率 <code>P(D|B) = 2 × 0.60 × 0.01 = 0.012</code>。
            </li>
          </ul>
          <p>
            由此得贝叶斯因子 <strong><code>K = 0.01 / 0.012 = 5/6 ≈ 0.833 &lt; 1</code></strong>。因为“两名无关路人”提供了两次从人群中撞见罕见 AB 型的机会，O 型血匹配反而将 Oliver 的嫌疑从 50% 略微降至 45.45%。计算似然比必须同时核验分子与分母。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 数据淹没先验与三条适用边界</h2>
        <p>
          大样本条件下，证据的累积力量会覆盖先验分歧。《Think Bayes 2e》第 4 章用 <strong>250 次抛比利时 1 欧元硬币（140 正 110 反）</strong>验证：无论起点是均匀先验还是尖峰先验，更新后的后验均值与可信区间高度趋同，称为<strong>数据淹没先验</strong>。
        </p>

        <CalloutBox kind="boundary" title="三条适用边界：条件独立、小样本先验敏感与样本外外推">
          <ul>
            <li>
              <strong>边界一（条件独立前提）：</strong>连乘似然比要求各条证据在给定假设下相互独立；把同一份研报的五篇自媒体转发重复连乘，只会制造虚假自信。
            </li>
            <li>
              <strong>边界二（小样本先验敏感）：</strong>二战德国坦克编号估算中，若仅观测到 <code>1</code> 辆 <code>60</code> 号机车，均匀先验 <code>1..1000</code> 给出均值 <strong><code>333.4</code></strong>，而幂律先验收敛在 <strong><code>134</code></strong>——数据稀少时先验直接主导结论。
            </li>
            <li>
              <strong>边界三（样本外结构外推）：</strong>1986 年挑战者号发射前 <code>23</code> 次 O 形圈记录均位于 <code>53°F–81°F</code>；逻辑回归外推至 <code>31°F</code> 得出受损概率中位数 <strong><code>99.98%</code></strong>。预警方向虽正确，但跨出观测区间 <code>22°F</code> 隐含了橡胶材料在低温下不发生结构相变的假设，外推始终须结合物理机理复核。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '历时态贝叶斯更新、序贯顺序不变性与赔率（Odds）乘法形式',
      kind: '数学定理/算法定义',
      formula:
        'P(H_i | D) = P(H_i)·P(D | H_i) / ∑_k P(H_k)·P(D | H_k)\n赔率形式：odds(A | D) = odds(A) · [P(D | A) / P(D | B)] = odds(A) · K\n对数赔率增量（图灵分贝）：ΔdB = 10 · log10(K)',
      summary:
        '在条件独立观测序列 D1, D2 下，将 D1 的后验作为 D2 的先验进行序贯更新，与一次性用联合似然更新完全等价（顺序无关）。要将 p0=1%（赔率 1:99）逆转至 p>=90%（赔率 9:1），累计贝叶斯因子需至少达到 99×9 = 891（约 29.5 dB）。',
      assumptions: '假设集合互斥完备；连续多条证据在给定假设 H 下保持条件独立。',
      boundaries:
        '若两条证据来自同一重复消息源（高度正相关），直接连乘似然比会制造严重的过度自信；Oliver 血型反例（K=5/6 < 1）警示我们切勿只看单侧似然 P(D|A) 而忽略备择假设似然 P(D|B)。',
      citations: [
        '[Doc01-ThinkBayes2, Ch.2 L650-L1200, Ch.6 L3600-L4522]',
        '[Doc02-GrinsteadSnell, p.153-154]',
        '[外部公开实证/史实背景，非 Doc01–Doc07 原文：Turing Banburismus 分贝史实；已登记 MISSING_SOURCES.md]',
      ],
    },
    {
      title: 'Beta-Binomial 共轭闭式更新与 Laplace 继承律',
      kind: '数学定理/算法定义',
      formula:
        '若先验 p ~ Beta(α, β)，观测 n 次独立伯努利试验出现 i 次成功、j = n - i 次失败：\n后验 p | data ~ Beta(α + i, β + j)，后验期望 E[p | data] = (α + i) / (α + β + n)',
      summary:
        '共轭先验将连续积分化简为伪计数加法。取均匀先验 Beta(1,1) 即得经典 Laplace 继承律 (i+1)/(n+2)；取 Beta(8,2) 乐观先验则可解释 3Blue1Brown 电商问题中 10/10、48/50、186/200 的理性排序差异。',
      assumptions: '试验独立同分布（固定真实成功率 p）、单峰连续比例先验。',
      boundaries:
        '若真实总体是多峰混合（如刷单作弊商家 vs 真实商家混杂），单峰 Beta 共轭无法捕捉双峰结构，需改用混合模型或非共轭网格/MCMC。',
      citations: ['[Doc02-GrinsteadSnell, p.176-179]', '[Doc01-ThinkBayes2, Ch.18 L18400-L18950]'],
    },
    {
      title: '数据淹没先验（250 次硬币）vs 小样本先验敏感与挑战者号外推边界',
      kind: '实战经验法则',
      formula: '250 次抛硬币 (140H/110T)：均匀先验与三角先验后验均趋同，K_fair = 2.14 vs 1.20\n挑战者号 (23 次 53°F–81°F)：31°F 预测受损中位数 99.98% (90% CI [97.28%, 100%])',
      summary:
        '大样本下似然峰会淹没合理范围内的先验差异；但在只有 1 辆编号 60 号火车的德国坦克小样本问题中，均匀先验均值 333.42 与幂律先验均值 134 相差悬殊。挑战者号案例则揭示了样本外强行外推的物理结构假设风险及 Jensen 不等式导致的非线性预测偏差（20.16% vs 22.02%）。',
      assumptions: '参数生成机制在观测区间与外推区间保持结构不变。',
      boundaries:
        '当数据稀少、维度高（如 2020 WHR 8 维网格需要 20^8 = 256 亿点）或远离观测范围外推时，必须显式检验先验敏感性与结构假设。',
      citations: ['[Doc01-ThinkBayes2, Ch.4 L2100-L2360, Ch.5 L2900-L3350, Ch.16 L16300-L16950, Ch.19 L20100-L20450]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-bayes-odds-multiplication',
      prompt:
        '医生对某罕见综合征的先验判断为 1%（先验赔率 1 : 99）。随后两项完全独立的检查均呈阳性，每项似然比 LR 为 10。更新后的后验概率约为多少？',
      options: [
        '大约 21%（1% + 10% + 10%）',
        '略高于 50%（先验赔率 1/99 × 10 × 10 = 100/99 ≈ 1.01，对应约 50.3%）',
        '100% 确诊，因为 1% × 10 × 10 = 100%',
        '仍停留在 1% 左右，低先验无法逆转',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '贝叶斯更新不是概率相加，而是先验赔率乘以似然比。',
        2: '直接用概率连乘似然比可能超出 100%，因此必须转换为赔率相乘。',
        3: '只要累积独立证据的似然比足够大，极低先验也能被稳步推过 50% 乃至 90%。',
      },
      intuitionExplanation:
        '先验 1% 对应赔率 1 : 99，连续乘以两个 LR = 10 后得 100 : 99，折算概率为 100 ÷ 199 ≈ 50.3%。',
    },
    {
      id: 'q2-oliver-blood-mystery',
      prompt:
        '凶案现场留下常见 O 型（人群占 60%）与罕见 AB 型（占 1%）两份血迹，嫌疑人 Oliver 为 O 型血。按贝叶斯因子对比“Oliver 留了一处血”与“两名无关路人留血”，这条 O 型血匹配证据的效果是？',
      options: [
        '强力坐实，使 Oliver 嫌疑升至 90% 以上',
        '中性证据，似然比严格等于 1.0',
        '反而略微削弱了 Oliver 嫌疑（似然比 K = 5/6 ≈ 0.833 < 1）',
        '直接 100% 证明 Oliver 无罪',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '仅看血型匹配而忽略另一摊罕见 AB 型血的分母概率，会遗漏对照假设下的双重抽签机会。',
        1: '若 Oliver 留血，另一人须为 AB 型（0.01）；若两名路人留血，任意顺序凑齐 (O, AB) 概率为 2 × 0.60 × 0.01 = 0.012，故 K = 5/6 ≠ 1。',
        3: 'K = 0.833 仅将 50% 先验降至约 45.45%，远不构成无罪证明。',
      },
      intuitionExplanation:
        'Oliver 为 O 型意味着若其在场，现场仅有一次从人群中随机抽中 AB 型的机会（0.01）；若为两名随机路人，则有两次机会凑齐 (O, AB)（0.012），故分子略小于分母。',
    },
    {
      id: 'q3-beta-seller-choice',
      prompt:
        '三家网店评价分别为：A 店 10/10 好评（100%），B 店 48/50 好评（96%），C 店 186/200 好评（93%）。在行业先验 Beta(8, 2) 下，贝叶斯买家为何更倾向选择 B 店而非 100% 好评的 A 店？',
      options: [
        '100% 好评的店铺必然存在刷单行为',
        '在 Beta(8, 2) 先验下，A 样本量过小，先验伪计数将其后验均值拉至 18/20 = 90%；B 店后验均值达 56/60 = 93.3% 且区间更窄',
        '贝叶斯决策只看好评绝对数量，48 大于 10',
        '贝叶斯决策永远只选样本量最大的店铺',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '即便毫无刷单，真实好评率 85% 的店铺也有约 20% 概率在前 10 单碰巧全获好评。',
        2: 'C 店好评绝对数 186 更高，但后验均值 194/210 = 92.4% 仍低于 B 店的 93.3%。',
        3: '共轭更新综合衡量先验伪计数与观测比例，而非单纯追逐最大样本量。',
      },
      intuitionExplanation:
        '先验 Beta(8, 2) 等价于为每家店附带 8 好 2 差的背景经验：A 店更新为 90.0%，B 店 93.3%，C 店 92.4%，B 店在均值与不确定性间达到最佳平衡。',
    },
    {
      id: 'q4-correlated-evidence-trap',
      prompt:
        '调研投资标的时，有人将同一篇券商研报被 5 家自媒体转发的内容视作 5 条证据，连续 5 次乘以 LR = 3（3^5 = 243 倍）。该操作为何严重失真？',
      options: [
        '似然比上限不得超过 2.0',
        '五篇转发高度同源，违背条件独立前提，重复连乘等于将同一条证据计入五次并制造虚假自信',
        '先验概率高于 50% 后不可继续更新',
        '对数分贝仅适用于密码破译',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '真正独立的强证据似然比可以远大于 3，问题在于同源重复而非数值本身。',
        2: '区间 (0, 1) 内的任意先验均可继续接受独立证据更新。',
        3: '对数赔率是通用的数学等价表达，关键前提始终是证据的条件独立性。',
      },
      intuitionExplanation:
        '序贯乘法的数学前提是新证据在给定真相下彼此独立；重复转述同一信源的边际似然比接近 1，连乘只会放大回音室偏差。',
    },
  ],
};
