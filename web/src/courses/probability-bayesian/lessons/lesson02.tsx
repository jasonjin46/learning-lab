import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02BayesUpdate } from '../components/Sim02BayesUpdate';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-bayesian-updating',
  number: 2,
  shortTitle: '贝叶斯信念更新引擎',
  title: '第 2 课：贝叶斯更新引擎——信念如何随证据一步步进化？',
  tagline:
    '面对极度离谱的假说别急着一棒子打死，也别轻易被一条线索洗脑：看看先验、似然比与后验赔率如何优雅合体。',
  estimatedMinutes: 16,
  coreTakeaway:
    '贝叶斯更新的本质只有一句话：后验赔率 = 先验赔率 × 似然比（Bayes 因子）。无论是图灵破译恩格玛密码的“分贝记分法”、二战搜索失踪潜艇，还是 3Blue1Brown 的电商好评比较，底层都是先验信念在独立新证据驱动下的持续进化。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从“一锤定音”到“赔率乘法”：贝叶斯更新的直觉本质</h2>
        <p>
          生活里有两种极端的人：一种人死脑筋，认准了“绝对不可能”就对任何新证据视而不见；另一种人墙头草，刚看到一条有利消息就立刻百分百深信不疑。
        </p>
        <p>
          贝叶斯定理给了我们一套<strong>既尊重历史底盘、又敏锐吸收新证据</strong>的理性更新公式。把概率换成赌场和侦探最喜欢的<strong>赔率（Odds）</strong>（比如 <code>10%</code> 的概率就是 <code>10:90 = 1:9</code> 的赔率，<code>50%</code> 就是 <code>1:1</code>），公式简单到小学乘法：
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
          更新后赔率 = 原先先验赔率 × 似然比 LR
          <br />
          其中 似然比 LR（贝叶斯因子 K）= P(证据 | 目标假设 H1) / P(证据 | 对照假设 H0)
        </div>
        <p>
          看懂 <strong>似然比 <code>LR</code></strong> 就抓住了贝叶斯的心脏：它问的不是“证据在目标假设 <code>H1</code> 下多常见”，而是<strong>“如果 <code>H1</code> 成立 vs 对照假设 <code>H0</code> 成立，出现这条证据的可能性相差多少倍？”</strong>
        </p>
        <p>
          如果两条证据在两个假设下都同样常见（<code>LR = 1</code>），它就是废话，信念纹丝不动；如果只在 H1 下常见 <code>5</code> 倍（<code>LR = 5</code>），你的支持赔率就乘以 <code>5</code>！
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验室：在贝叶斯靶场逆转 1% 强先验，再对比共轭卖家评分</h2>
        <p>
          下面这个双模式实验室完全由序贯对数赔率引擎与 Beta-Binomial 共轭公式驱动。建议依次体验这两项实验：
        </p>
        <ol>
          <li>
            <strong>强先验逆转靶场：</strong>默认起点是 <code>1%</code> 怀疑先验加 1 条弱线索（<code>LR = 2.0</code>）。试着点「添加证据 (LR=4.5)」并调节滑块，再点「从第 0 步播放」，看累计贝叶斯因子如何跨过 <code>891x</code> 门槛把信念推上 <code>90%+</code>！
          </li>
          <li>
            <strong>Beta-Binomial 卖家比较：</strong>点开右上角「Beta-Binomial 连续更新（好评对比）」，对比「小店 10/10 全好评」与「老店 48/50 (96%好评)」的后验均值与 <strong>90% 可信区间</strong>（有 90% 把握真实好评率落在这个范围内），看懂先验“伪计数”（相当于自带几条虚拟背景经验直接相加）如何治好“小样本满分盲区”。
          </li>
        </ol>

        <Sim02BayesUpdate />
      </section>

      <section className="lesson-section">
        <h2>3. 真实历史传奇：图灵破译密码的“分贝尺”与反直觉血型谜案</h2>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-primary)' }}>
              1940–43 布莱切利园：图灵 Banburismus 分贝法
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              二战期间艾伦·图灵破解德军恩格玛密码机时，每截获一段重复字母模式，就要判断转子排布假设。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              为了避免手算乘法溢出，图灵把似然比取对数定义为 <strong><code>deciban</code>（分贝 = 10·log₁₀ LR）</strong>：每多一条独立线索就把分数往上加，攒够 <code>+20~30 dB</code>（相当于 100~1000 倍似然比）才敢出击！
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-positive)' }}>
              2014 世界杯 7-1 德国 vs 巴西实时预测
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              开场仅 23 分钟德国就闪电连灌 2 球！《Think Bayes 2e》先用历史进球火力打底，再实时吸收“23 分钟连进 2 球”的快节奏信号，动态调高德国队剩余时间的预期进球速度。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              更新后模型立刻算出德国在剩余 67 分钟<strong>再进 ≥5 球</strong>的后验概率达 <strong><code>9.29%</code></strong>——几十分钟后终场比分真的定格在历史性的 <code>7:1</code>！
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="反直觉侦探案例（MacKay / Think Bayes Ch.6）：证据与嫌疑人吻合，为什么反而削弱了嫌疑？">
          <p>
            凶案现场留下两份不同血迹：常见 <strong>O 型血（占人群 <code>60%</code>）</strong>与罕见 <strong>AB 型血（占人群 <code>1%</code>）</strong>。警方抓到嫌疑人 Oliver，一查他恰好也是 <strong>O 型血</strong>！直觉上，“吻合总比不吻合坏吧？”
          </p>
          <p>
            错！用贝叶斯因子比一比两个假设：
          </p>
          <ul>
            <li>
              <strong>假设 A（Oliver 留了一处血）：</strong>另一名同伙随机来自人群且必须是 AB 型，概率 <code>P(D|A) = 0.01</code>。
            </li>
            <li>
              <strong>假设 B（两名路人留的血）：</strong>两人中任意一人出 O、另一人出 AB，共有两种顺序，概率 <code>P(D|B) = 2 × 0.60 × 0.01 = 0.012</code>！
            </li>
          </ul>
          <p>
            贝叶斯因子 <strong><code>K = 0.01 / 0.012 = 5/6 ≈ 0.833 &lt; 1</code></strong>！因为“Oliver 不在场”等于给了现场<strong>两次</strong>从人群中撞见罕见 AB 型血的机会，O 型血反而把他的嫌疑（从 50% 降至 45.45%）略微洗白了一点！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 先验会一直绑架结论吗？“数据淹没先验”与挑战者号外推红线</h2>
        <p>
          批评贝叶斯的人常担心：“先验是你主观猜的，那结果岂不是随便编？”《Think Bayes 2e》第 4 章用 <strong>250 次抛比利时 1 欧元硬币（140 正 110 反）</strong>给出了定心丸：
        </p>
        <p>
          只要样本量足够大，无论最初用的是平坦先验还是尖峰先验，更新后的均值和可信区间几乎完全重合——这叫<strong>数据淹没先验</strong>。
        </p>

        <CalloutBox kind="boundary" title="两条不能踩的边界：小样本先验敏感 & 1986 挑战者号外推警报">
          <ul>
            <li>
              <strong>边界一（样本极少时先验决定结论）：</strong>二战估算德国坦克总数（火车编号问题）时，若只看到 <code>1</code> 辆编号 <code>60</code> 的机车，均匀先验 <code>1..1000</code> 算出均值 <strong><code>333.4</code></strong>，而符合“小厂多、大厂少”现实规律的<strong>幂律先验</strong>则收敛在 <strong><code>134</code></strong>——此时数据远不足以淹没先验。
            </li>
            <li>
              <strong>边界二（样本外结构外推风险）：</strong>1986 年“挑战者号”发射前共有 <code>23</code> 次 O 形圈温度记录（全在 <code>53°F–81°F</code>）。逻辑回归向创纪录严寒 <code>31°F</code> 外推，算出受损概率中位数高达 <strong><code>99.98%</code></strong>。
              警告虽无比正确，但向未观测低温区外推 <code>22°F</code> 实质上强行假设“橡胶材料不会在低温突然变脆”——模型外推永远要保留对物理机制的敬畏。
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
        '医生最初怀疑某位病人得稀有综合征的概率只有 1%（先验赔率 1 : 99）。随后两项完全独立的检查都呈阳性，每项检查的似然比 LR 都是 10（即真病人出现阳性的概率是正常人的 10 倍）。现在后验概率大概升到多少？',
      options: [
        '大约 21%（1% + 10% + 10%）',
        '略高于 50%（先验赔率 1/99 × 10 × 10 = 100/99 ≈ 1.01，对应约 50.3%）',
        '100% 确诊，因为 1% × 10 × 10 = 100%',
        '还是 1% 左右，一次先验太低就永远翻不了身',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '贝叶斯更新绝不是把概率直接相加，而是用“赔率”乘以似然比！',
        2: '拿概率直接乘以 100 很容易爆出超过 100% 的荒谬数字，正因如此才要先把概率转成“赔率”来连乘！',
        3: '只要有足够强的独立证据连乘，1% 先验也能被一步步推过 50% 甚至 90%（比如再多一条 LR=9 的独立线索就突破 90%）。',
      },
      intuitionExplanation:
        '先验 1% 对应赔率 1 : 99。乘以第一条 LR = 10 变成 10 : 99（约 9.2%）；再乘第二条 LR = 10 变成 100 : 99——正面支持力刚刚反超一丁点，对应概率 100 ÷ 199 ≈ 50.3%！',
    },
    {
      id: 'q2-oliver-blood-mystery',
      prompt:
        '凶案现场留下两人血迹：常见 O 型（人群占 60%）和罕见 AB 型（占 1%）。嫌疑人 Oliver 是 O 型血。按贝叶斯因子对比“Oliver 是留血者之一” vs “两名无关路人留的血”，O 型血这条证据其实是？',
      options: [
        '铁证如山，直接把 Oliver 嫌疑飙升到 90% 以上',
        '中立证据，似然比严格等于 1.0',
        '反而略微削弱了 Oliver 嫌疑（似然比 K = 5/6 ≈ 0.833 < 1）',
        '直接 100% 证明 Oliver 无罪',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '许多人看到“血型匹配”就以为加分，却忘了 O 型极其常见，而现场另一摊血是极其罕见的 AB 型！',
        1: '并不是 1.0：如果 Oliver 在场且他是 O 型，那么那摊 1% 的 AB 型只能靠“唯一剩下的 1 个未知同伙”碰出来（0.01）；如果两名路人作案，两份血任意顺序凑齐 (O, AB) 的概率是 2 × 0.60 × 0.01 = 0.012。',
        3: '0.833 只是略微降低嫌疑（比如 50% 降到 45.45%），远不等于 100% 无罪！',
      },
      intuitionExplanation:
        '算贝叶斯一定要同时算分子和分母！Oliver 本身就是 O 型，意味着如果他是凶手，另一人必须贡献稀有的 AB 型（只有 1 次抽奖机会）；如果是两个随机路人，就有 2 次抽奖机会撞出 (O, AB)，概率反而是 0.012 > 0.01，因此略有减分！',
    },
    {
      id: 'q3-beta-seller-choice',
      prompt:
        '买耳机时看到三家店：A 店“10 条评价 10 条好评（100%）”，B 店“50 条评价 48 条好评（96%）”，C 店“200 条评价 186 条好评（93%）”。如果行业先验本就偏向好商家（如 Beta(8, 2)），为什么理性贝叶斯买家最可能优先选 B 店而非看似 100% 的 A 店？',
      options: [
        '因为 100% 好评的店一定是刷单的',
        '因为在 Beta(8,2) 先验下，A 样本量太小，先验里的 2 个虚拟差评把后验均值拉低到 (8+10)/(10+10)=90%；而 B 的大样本把后验稳稳拉高到 (8+48)/(10+50)=93.3% 且区间更窄',
        '因为 48 比 10 数字更大，贝叶斯只看分子绝对数',
        '因为 C 店样本最多，贝叶斯永远只选样本量最大的店',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '就算 A 店完全没刷单、纯属老实经营，仅仅 10 条评价本身也很难排除运气成分（比如真实好评率 85% 的店也有 ~20% 概率连收 10 个好评）。',
        2: 'C 店分子 186 更大，但它的后验均值 (8+186)/(10+200) = 92.4% 反而低于 B 店的 93.3%。',
        3: '不能只看样本量，要看“先验伪计数 + 实测数据”合并后的后验均值与可信区间权衡。',
      },
      intuitionExplanation:
        '共轭先验 Beta(8,2) 相当于系统默认给每家店预先加了“8 好 2 差”的背景经验。A 店加上去变成 18/20 = 90.0%；B 店变成 56/60 = 93.3%；C 店变成 194/210 = 92.4%——B 店同时兼顾了高好评率与充分样本量！',
    },
    {
      id: 'q4-correlated-evidence-trap',
      prompt:
        '你在做投资调研时，把“同一篇券商研报的核心观点”连看 5 家自媒体转发后，每次都把 LR = 3 往贝叶斯模型里乘一次（3^5 = 243 倍）。这样做为什么极其危险？',
      options: [
        '因为似然比上限不能超过 2.0',
        '因为这 5 篇转发高度同源、严重违背“条件独立性”前提，重复连乘等于把一条证据算了 5 遍，制造虚假的极度自信',
        '因为先验概率如果大于 50% 就不能再做贝叶斯更新',
        '因为对数分贝只适用于密码破译，不适用于金融',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '一条真正过硬的独立证据似然比完全可以超过 10 甚至 100，问题不在 3 这个数字大小。',
        2: '任何合法区间 (0, 1) 内的先验都可以继续做贝叶斯更新。',
        3: '分贝只是一种数学对数表达，金融、医学和工程都在用，关键前提是证据必须真的独立！',
      },
      intuitionExplanation:
        '序贯乘法公式之所以成立，硬前提是“每条新证据在给定真相下彼此独立”。5 个自媒体抄同一篇研报，第 2 到第 5 篇的边际信息量几乎是 0（LR ≈ 1），强行连乘就是自己给自己喂回音室！',
    },
  ],
};
