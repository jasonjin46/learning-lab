import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03SelfAttention } from '../components/Sim03SelfAttention';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-self-attention',
  number: 3,
  shortTitle: 'Self-Attention 与 √d_k 缩放',
  title: '第 3 课：词与词如何一步互联？——Self-Attention 与 √d_k 防饱和定理',
  tagline:
    '从逐词接力到全句一步互联：自注意力如何用矩阵点积重构上下文关联，又为何离了 √d_k 就会在训练中瘫痪？',
  estimatedMinutes: 16,
  coreTakeaway:
    'Self-Attention 借助 QKᵀ/√d_k 与 −∞ 因果掩码将任意两词的通信路径压至 O(1)；除以 √d_k 将点积方差拉回 1 避免 Softmax 饱和，多头投影则在并行子空间内解耦不同语言关系。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从串行递归到全句一步互联：Q、K、V 的矩阵分工</h2>
        <p>
          在 Transformer 之前，循环神经网络（RNN）必须按语序逐词传递隐藏状态。第 100 个词要获取第 1 个词的信息，信号必须串联经过 99 步——既无法跨时间步并行，长距离梯度也随之衰减。
        </p>
        <p>
          2017 年提出的 <strong>Self-Attention（自注意力）</strong>将序列内任意两词的最大信息路径压缩为 <code>O(1)</code>。每个输入词向量经三组独立线性投影，生成三个向量：
        </p>
        <ul>
          <li>
            <strong>Query（Q，查询向量）：</strong>表达当前词需要检索的上下文特征——例如动词 <code>追逐</code> 寻找施事主语与受事宾语。
          </li>
          <li>
            <strong>Key（K，索引向量）：</strong>标识每个候选词可供匹配的特征属性，例如 <code>猫</code> 对应动作发出者。
          </li>
          <li>
            <strong>Value（V，内容载荷）：</strong>匹配成功后，实际向外传递的语义表征。
          </li>
        </ul>
        <p>
          模型计算当前 <code>Q</code> 与全句 <code>K</code> 的点积得分，经 <strong>Softmax</strong> 归一化为总和为 1 的非负权重，再对所有 <code>V</code> 加权求和，即得融合全局语境的新表征。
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
        <h2>2. 两个决定成败的细节：√d_k 缩放与 −∞ 因果掩码</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>① √d_k 方差归一化</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              若 <code>q</code> 与 <code>k</code> 各分量独立且均值 0、方差 1，则 <code>d_k</code> 维点积的方差精确等于 <code>d_k</code>。当维度升至 512 时，点积标准差放大至 <code>√512 ≈ 22.6</code>，经指数运算后得分差距悬殊，把 Softmax 推向 100% / 0% 的平坦饱和区，反向梯度趋近于零；除以 <code>√d_k</code> 恰好把方差拉回 1。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>② 因果掩码 (Causal Mask)</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              自回归解码器必须严格从左向右预测，不能在位置 <code>i</code> 偷看任何未来词（<code>j &gt; i</code>）。在进入 Softmax 前将上三角未来位置的得分置为 <code>−∞</code>，经 <code>e^(−∞)</code> 后未来权重严格归零，且历史权重仍保持和为 1。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：诊断 d_k=512 梯度塌缩与未来泄漏</h2>
        <p>
          单头维度升至 512 时，未缩放的 Softmax 梯度会衰减到何种程度？去掉因果掩码又会造成怎样的信息泄漏？
        </p>
        <Sim03SelfAttention />
      </section>

      <section className="lesson-section">
        <h2>4. 论文实证与复杂度边界：多头消融与 O(n²) 平方墙</h2>
        <CalloutBox kind="case" title="实证案例：2017 年 Vaswani 等人多头注意力头数消融">
          <p>
            Transformer 并未把全部维度塞进单个注意力头，而是拆分为 <strong>Multi-Head Attention（多头注意力）</strong>——在多个并行低维子空间内分别计算注意力后再拼接投影。
          </p>
          <p>
            2017 年原论文在总算力与总维度（<code>d_model = 512</code>）不变下对比了 WMT14 英德翻译表现：<strong>8 头（每头 d_k = 64）</strong>与 16 头均达到 <strong>25.8 BLEU</strong>；退化为单头（<code>h = 1</code>）时跌至 <strong>24.9 BLEU（−0.9 分）</strong>，因为单组权重无法同时兼顾句法与指代；过度切分至 32 头（每头仅 16 维）则因单头表达受限跌回 <strong>25.4 BLEU</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="核心代价：O(1) 路径换来的 O(n²) 算力墙">
          <p>
            全对全自注意力需构建 <code>n × n</code> 配对矩阵，单层计算复杂度为 <strong><code>O(n² · d)</code></strong>。一旦序列长度 <code>n</code> 超过隐藏维度 <code>d</code>，长度每翻倍，注意力计算量便增至 <strong>4 倍</strong>，这也是第 5 课显存瓶颈与第 6 课注意力稀释的共同计算根源。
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
        0: '这是方差的平方根性质：点积方差为 d_k、标准差为 √d_k，除以 d_k 会使方差过度缩水至 1/d_k。',
        2: '即便 d_k = 512，点积量级也远低于浮点溢出上限，核心风险在于 Softmax 指数饱和导致梯度趋零。',
        3: 'Softmax 输出恒非负且和为 1，除以正数 d_k 不会引入负权重。',
      },
      intuitionExplanation:
        '高维独立分量乘加会使点积方差按 d_k 线性膨胀；除以 √d_k 将得分波动恢复至单位量级，保证 Softmax 处于梯度灵敏区间。',
    },
    {
      id: 'q2-causal-mask-value',
      prompt: '构建自回归 Decoder 的因果掩码（Causal Mask）时，为屏蔽位置 j > i 的未来词，应在 Softmax 前将对应得分设为多少？',
      options: [
        '改成 0',
        '改成 1',
        '改成 −∞（负无穷）',
        '先做完 Softmax 再把未来位置清零，不需要重归一化',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: 'e^0 = 1，将未来位置设为 0 后，经 Softmax 仍会分配显著正权重，造成未来信息泄漏。',
        1: 'e^1 ≈ 2.718，反而会抬高未来位置的注意力权重。',
        3: '若在 Softmax 后强行清零且不重归一化，剩余历史位置的权重之和将小于 1.0，破坏分布守恒。',
      },
      intuitionExplanation:
        'Softmax 对输入先取指数 e^x。只有将未来位置压至 −∞，e^(−∞) 才严格等于 0，同时其余合法位置的权重自然归一为 100%。',
    },
    {
      id: 'q3-multihead-ablation',
      prompt: '根据 Vaswani 等人（2017）的消融实验，在总算力与总维度不变的前提下，将 Transformer Base 的 8 个头合并为 1 个头（h=1），结果通常会怎样？',
      options: [
        '因为单头维度变宽了，翻译质量显著飙升',
        '效果反而显著下降（约降 0.9 BLEU），因为单头只能算出一组混合权重，无法同时从语法、语义、指代等不同子空间并行提取信息',
        '完全没有任何变化，多头只是代码写起来好看',
        '模型会立刻丧失因果掩码能力',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '实证显示 h = 1 仅得 24.9 BLEU，明显低于 h = 8 / h = 16 的 25.8 BLEU。',
        2: '各头拥有独立的 W^Q、W^K、W^V 投影矩阵，能在不同表征子空间并行聚合不同关系。',
        3: '单头同样支持因果掩码，性能损失源于单组注意力权重表达力不足。',
      },
      intuitionExplanation:
        '单头只能将所有关系平均进同一组权重；多头拆分让不同子空间分别负责主谓搭配、修饰关系与指代消解，提升表征分辨率。',
    },
    {
      id: 'q4-quadratic-complexity',
      prompt: '将长文本上下文从 4,096 tokens 拉长到 32,768 tokens（长度增至 8 倍），标准稠密 Self-Attention 层的计算量大致增加多少倍？',
      options: [
        '8 倍（线性增长）',
        '16 倍',
        '64 倍（随序列长度平方 O(n²) 增长）',
        '几乎不变（O(1) 增长）',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '线性增长的是 Decode 阶段的 KV-Cache 显存，而全序列两两注意力计算按 O(n²) 增长。',
        1: '长度增至 8 倍，平方缩放因子为 8² = 64。',
        3: 'O(1) 指的是任意两词间的最大信息路径跳数，而非计算复杂度。',
      },
      intuitionExplanation:
        '稠密自注意力需要计算全序列 n × n 的两两相关性矩阵，长度增至 8 倍时，矩阵元素数与计算量同步放大为 64 倍。',
    },
  ],
};
