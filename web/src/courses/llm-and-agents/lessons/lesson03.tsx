import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03SelfAttention } from '../components/Sim03SelfAttention';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-self-attention',
  number: 3,
  shortTitle: 'Self-Attention 与 √d_k 缩放',
  title: '第 3 课：为什么一个词能“隔空看懂”整句话？——Self-Attention 与 √d_k 防饱和定理',
  tagline:
    '把以前“逐字排队传话筒”的 RNN，改成全句所有词一步互看互查的 Q/K/V 投票大厅——但维度一高，如果不除以 √d_k，整台机器就会在训练里彻底学不动。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Self-Attention 通过 QKᵀ/√d_k + 因果掩码实现任意两词一步互联（O(1) 路径长度）；除以 √d_k 把独立点积的方差精确拉回 1，防止 Softmax 极化导致梯度消失，而多头机制让模型同时关注语法、指代等不同视角。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从“传话筒”到“圆桌全员投票”：Q、K、V 到底是什么？</h2>
        <p>
          在 Transformer 出现以前，处理文字主流用的是循环神经网络（RNN），就像排队传话筒：第 100 个词要读到第 1 个词的信息，信号必须依次走过 99 步，不仅没法并行加速，传到后面还会忘得一干二净。
        </p>
        <p>
          2017 年的 <strong>Self-Attention（自注意力机制）</strong> 把所有人请进同一间圆桌大厅。每个词都会同时生成三张角色卡：
        </p>
        <ul>
          <li>
            <strong>Query（Q，查询卡）：</strong>“我现在需要找什么样的上下文线索？”（比如动词 <code>追逐</code> 想找谁是主语、谁是宾语）。
          </li>
          <li>
            <strong>Key（K，索引标签）：</strong>“我身上挂着什么关键词标签，方便别人来匹配我？”（比如 <code>猫</code> 挂着“动作发出者”）。
          </li>
          <li>
            <strong>Value（V，内容载荷）：</strong>“一旦你决定关注我，我实际把什么语义信息传给你？”
          </li>
        </ul>
        <p>
          拿当前词的 <code>Q</code> 去和全句所有词的 <code>K</code> 算点积打分，再经 <strong>Softmax（把任意实数打分归一化为加起来等于 100% 的正数概率权重）</strong>，最后按权重把大家的 <code>V</code> 加权混合，就完成了上下文理解！
        </p>

        <div
          className="mono"
          style={{
            fontWeight: 700,
            background: 'var(--bg-code)',
            padding: '0.7rem 0.95rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + Mask ) · V
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 公式里最容易被忽略的细节：为什么要除以 √d_k，还要加 −∞ 掩码？</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>① 为什么必须除以 √d_k？（方差拉回定律）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              如果 <code>q</code> 和 <code>k</code> 的每个维度独立分布（均值 0、方差 1），把 <code>d_k</code> 维乘加起来后，点积方差会膨胀成 <strong><code>d_k</code> 倍</strong>！
            </p>
            <p style={{ marginBottom: 0 }}>
              维度高达 512 时，得分一拉大，Softmax 就会极化成 100% vs 0% 的独裁，导致学习梯度归零；除以 <code>√d_k</code> 恰好把方差拉回 1。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>② 什么是因果掩码 (Causal Mask)？</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              自回归大模型做题时必须从左到右逐字预测，绝不允许在读第 2 个词时偷看第 5 个答案词。
            </p>
            <p style={{ marginBottom: 0 }}>
              因此在进 Softmax 前，把所有未来位置（<code>j &gt; i</code>）的得分强行改成 <code>−∞</code>——经过 <code>e^(−∞)</code> 后，未来词权重严格变成 <strong>0</strong>。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲手抢救 d_k=512 的梯度塌缩与未来泄漏</h2>
        <p>
          下方矩阵由纯线性代数引擎实时计算 <code>QKᵀ/√d_k</code>、<code>−∞</code> 掩码与 Softmax 雅可比梯度。试试看只靠缩放或只靠掩码能不能过关！
        </p>
        <Sim03SelfAttention />
      </section>

      <section className="lesson-section">
        <h2>4. 真实实验与硬代价：多头注意力消融 &amp; O(n²) 平方墙</h2>
        <CalloutBox kind="case" title="真实案例：Vaswani et al. (2017) 多头注意力头数消融实测">
          <p>
            为什么现代大模型不把所有维度放进一个超级大头里，而要拆成 <strong>Multi-Head Attention（多头注意力，把向量切进多个并行子空间分别算注意力再拼接）</strong>？
          </p>
          <p>
            2017 年原论文在总算力完全不变的前提下做了头数消融：用 <strong>8 个头（每头 d_k = 64）</strong> 或 16 个头时，英德翻译质量达到 <strong>25.8 BLEU</strong>（机器翻译质量标准评分，越高越准）。
          </p>
          <p>
            但若退化成只有 1 个头（h = 1），分数立刻跌到 <strong>24.9 BLEU（整整少了 0.9 分）</strong>，因为单头只能取平均，无法同时关注主谓关系和修饰关系；而拆得太碎到 32 个头（每头仅 16 维）时，表征能力变窄也会跌回 <strong>25.4 BLEU</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="核心边界代价：路径 O(1) 换来的 O(n²) 二次方算力墙">
          <p>
            Self-Attention 让句子里任意两个词的最大通讯路径缩短为 <strong><code>O(1)</code></strong>（一步直达），代价是必须构造一张 <code>n × n</code> 的两两配对表，每层计算复杂度为 <strong><code>O(n² · d)</code></strong>。
          </p>
          <p>
            当序列长度 <code>n</code> 比隐藏维度 <code>d</code> 还长时（例如长文档 32K~128K 上下文），序列长度每翻 2 倍，注意力计算量就要暴涨 <strong>4 倍</strong>——这就是第 5 课“显存墙”与第 6 课“注意力稀释”的共同物理根源。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Scaled Dot-Product Attention 与 √d_k 方差归一化定理',
      kind: '数学定理/算法定义',
      formula: 'Attention(Q,K,V) = softmax((QKᵀ + M) / √d_k) V；若 q_i, k_i ~ (0, 1) i.i.d.，则 Var(q·k) = d_k ⇒ Var((q·k)/√d_k) = 1',
      summary:
        'Vaswani et al. (2017) 公式 (1) 与脚注 4 给出严格概率论解释：当单头维度 d_k 较大时，未缩放点积量级按 √d_k 增长，导致 Softmax 进入极度平坦的饱和区间（权重趋向 one-hot，梯度 ∂softmax/∂z = p_i(δ_ij − p_j) 趋向 0）；除以 √d_k 将点积方差精确恢复为单位方差 1。',
      assumptions: 'Q 与 K 各分量近似零均值、单位方差且相互独立；M_ij = −∞ (j > i) 用于 Decoder 自回归因果约束。',
      boundaries: '若 Q/K 权重出现极端异常幅值（如训练不稳定或极深层未加 QK-Norm），仅靠 √d_k 仍可能出现注意力熵塌缩（Entropy Collapse）。',
      citations: ['[Doc01-Vaswani2017, p.3-5 Eq.(1) & Fn.4]'],
    },
    {
      title: 'Multi-Head Attention 消融规律（Base h=8, d_k=64）',
      kind: '实证统计规律',
      formula: 'MultiHead(Q,K,V) = Concat(head_1, ..., head_h) W^O，其中 head_i = Attention(Q W_i^Q, K W_i^K, V W_i^V)',
      summary:
        '保持总参数与总计算量不变（d_model = 512），h=8 (d_k=64) 与 h=16 (d_k=32) 取得最优 25.8 BLEU；单头 h=1 显著降至 24.9 BLEU（−0.9）；过度切分 h=32 (d_k=16) 降至 25.4 BLEU。',
      assumptions: 'WMT14 英德新测试集标准 Transformer Base 训练配置。',
      boundaries: '多头在推理期需缓存 h 份独立的 K/V 张量，成为长上下文 KV-Cache 显存瓶颈，促使现代大模型演化出 MQA/GQA（见第 5 课）。',
      citations: ['[Doc01-Vaswani2017, p.4-5, p.9 Table 3]'],
    },
    {
      title: '层复杂度 O(n²·d) 与最大路径长度 O(1) 对比',
      kind: '数学定理/算法定义',
      formula: 'Self-Attention: 复杂度 O(n²·d) ｜ 串行步数 O(1) ｜ 任意两位置最大路径 O(1)（对比 RNN: O(n·d²), O(n), O(n)）',
      summary:
        '自注意力完全消除了跨长距依赖的路径衰减并支持全序列并行计算；但当序列长度 n > d 时，其每层计算量反超循环层，且注意力矩阵内存随 n² 增长。',
      assumptions: '标准稠密全对全（Dense All-to-All）注意力算子。',
      boundaries: '超长序列需依赖 FlashAttention（分块降低 HBM 访存但仍是 O(n²) 算力）、稀疏/滑动窗口注意力或外部 RAG 检索降维。',
      citations: ['[Doc01-Vaswani2017, p.6 Table 1 & p.7]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-sqrt-dk-variance',
      prompt: '在 Self-Attention 公式中，为什么要把点积 QKᵀ 除以 √d_k，而不是除以 d_k 或直接不除？',
      options: [
        '为了凑一个好看的整数比例',
        '因为 d_k 维独立零均值单位方差向量的点积，其方差恰好等于 d_k（标准差等于 √d_k）；除以 √d_k 能把方差拉回 1，避免 Softmax 饱和导致梯度消失',
        '不除的话计算机算浮点乘法会溢出报错',
        '除以 d_k 会让注意力权重全部变成负数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是严格的数理统计方差性质：标准差 = √(方差) = √d_k，所以必须除以 √d_k 而非 d_k（除以 d_k 会让方差缩水到 1/d_k 而过于平坦）。',
        2: '即便只有 d_k=512，点积大小也远未达到 IEEE 754 浮点数溢出上限，真正致命的是 Softmax 指数函数进入平坦饱和区使梯度消失。',
        3: 'Softmax 的输出永远严格非负且和为 1，除以正数 d_k 不会变出负数。',
      },
      intuitionExplanation:
        '向量越长，随便乱乘加出来的数字波动幅值就越大（像 512 个人一起乱喊分贝炸棚）。除以 √d_k 相当于把麦克风增益精确调回正常音量，既分得出主次，又不至于让 Softmax 震聋失去梯度。',
    },
    {
      id: 'q2-causal-mask-value',
      prompt: '构建自回归语言模型 Decoder 的因果掩码（Causal Mask）时，如果要屏蔽位置 j > i 的未来词，工程师应该在 Softmax 之前把对应的分数改成多少？',
      options: [
        '改成 0',
        '改成 1',
        '改成 −∞（负无穷）',
        '先做完 Softmax 再把未来位置清零，不需要重归一化',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '大错特错！e^0 = 1，如果把未来位置得分改成 0，Softmax 后它照样会分走大量权重，依然严重泄漏未来答案！',
        1: 'e^1 ≈ 2.718，反而给了未来词更高的权重！',
        3: '如果不把未来位置置为 −∞ 并重新归一化，剩下过去位置的权重和将小于 1.0，破坏概率分布守恒。',
      },
      intuitionExplanation:
        'Softmax 第一步是算 e^x。只有把未来位置压到 −∞，e^(−∞) 才会严格等于 0，剩下过去所有合法位置的权重依然自动加起来等于 100%！',
    },
    {
      id: 'q3-multihead-ablation',
      prompt: '根据 Vaswani 等人（2017）的消融实验，如果在总算力预算完全不变的情况下，把 Transformer Base 的 8 个注意力头强行合并成 1 个超级大头（h=1），结果通常会怎样？',
      options: [
        '因为单头维度变宽了，翻译质量显著飙升',
        '效果反而显著下降（约降 0.9 BLEU），因为单头只能算出一组混合权重，无法同时从语法、语义、指代等不同子空间并行提取信息',
        '完全没有任何变化，多头只是代码写起来好看',
        '模型会立刻丧失因果掩码能力',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '实验实证 h=1 得分仅 24.9 BLEU，明显输给 h=8 / h=16 的 25.8 BLEU。',
        2: '多头各自拥有独立的 W^Q, W^K, W^V 投影矩阵，能同时关注不同位置与不同关系类型。',
        3: '单头照样可以加因果掩码，问题出在单组注意力分布表达分辨率不足。',
      },
      intuitionExplanation:
        '就像审案不能只听一个目击者的综合印象：1 个头负责盯住“主语是谁”，另 1 个头负责盯住“时态修饰”，第 3 个头负责盯住“代词指代”，多视角并行才能看清复杂句式。',
    },
    {
      id: 'q4-quadratic-complexity',
      prompt: '把一段长文本上下文从 4,096 tokens 拉长到 32,768 tokens（长度翻了 8 倍），标准稠密 Self-Attention 层的计算量大致会增加多少倍？',
      options: [
        '8 倍（线性增长）',
        '16 倍',
        '64 倍（随序列长度平方 O(n²) 增长）',
        '几乎不变（O(1) 增长）',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '线性增长的是 Decode 阶段的 KV-Cache 显存与单步访存，而 Prefill 全句两两互看是 O(n²) 平方增长！',
        1: '8 的平方是 64，不是 16。',
        3: 'O(1) 是信息传递的“最大路径跳数”，不是计算量！',
      },
      intuitionExplanation:
        '因为全句每个词都要和全句其他所有词两两握手打分，人数翻 8 倍，握手配对表就变成 8 × 8 = 64 倍大！',
    },
  ],
};
