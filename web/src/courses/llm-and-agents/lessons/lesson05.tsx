import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig05ScalingKvCache } from '../components/Fig05ScalingKvCache';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-scaling-kv-cache',
  number: 5,
  shortTitle: 'Scaling Laws 与 KV-Cache',
  title: '第 5 课：参数规模与显存账本——Chinchilla 缩放定律与 KV-Cache 显存墙',
  tagline:
    '预训练阶段决定算力该投向参数量还是语料规模；推理上线后，决定服务是否显存溢出的则是随上下文与并发线性膨胀的 KV-Cache。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Chinchilla 定律证明预训练算力最优须让参数 N 与语料 D 按 1:1 扩张（约 20 tokens/参数）；而在长上下文并发推理中，GQA 分组查询与 KV 量化才是避开 OOM 显存墙的关键杠杆。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 预训练算力分配：扩大参数 N，还是增加语料 D？</h2>
        <p>
          密集型自回归 Transformer 的预训练算力遵循简洁近似式 <strong><code>C ≈ 6 · N · D</code></strong>（前向 2N、反向求导 4N），其中 <code>N</code> 为参数量，<code>D</code> 为训练 Token 总数。在总算力预算 <code>C</code> 锁定时，行业曾出现两种截然不同的扩张路线：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>Kaplan (2020)：重参数、轻数据</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              早期拟合给出 <code>N ∝ C^0.73</code>、<code>D ∝ C^0.27</code>，推动业界竞相堆高千亿参数规模，但大量模型实际上处于严重欠训练状态。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>Chinchilla (2022)：参数与数据 1:1 并行</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              DeepMind 拟合 400 余次实验并将余弦学习率周期与各 <code>D</code> 严格对齐后，证实算力最优须满足 <code>N ∝ C^0.50, D ∝ C^0.50</code>——经验配比约为 <strong>每参数 20 个训练 Token</strong>。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 推理阶段的显存瓶颈：KV-Cache 与 GQA 压缩</h2>
        <p>
          模型权重仅需驻留一份，但上线后将上下文拉至 32K、并发升至 8 路，双卡 80GB 节点仍会迅速触发 <strong>OOM（显存溢出）</strong>。症结在于自回归解码为了避免重复计算前序 Token 的 <code>Key</code> 与 <code>Value</code>，必须为每条并发请求常驻 <strong>KV-Cache（键值缓存）</strong>：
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
          KV 显存 (Bytes) = 2 × 层数 × KV头数 × 单头维度 × 上下文长度 L × 字节精度 × 并发路数 Batch
        </div>
        <p style={{ marginTop: '0.75rem' }}>
          传统全头注意力（如 64 个 KV 头）搭配 FP16 精度会让缓存迅速占满显存。现代架构引入 <strong>GQA（分组查询注意力）</strong>——让多个 Query 共享少数几组 KV 头，再结合 <strong>FP8 / INT4 量化</strong>，可将 KV 缓存压缩 8~32 倍。
        </p>
        <p>
          同时须区分两个推理阶段：<strong>Prefill（预填充）</strong>一次处理整段输入提示词，计算量按 <code>O(L²)</code> 增长，受限于算力；<strong>Decode（逐字生成）</strong>每步仅吐 1 个 Token 却要通读全部 KV-Cache，受限于显存容量与带宽。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 缩放律与显存图解：Chinchilla 算力配比与 KV-Cache 显存墙</h2>
        <p>
          以下两张图先在双对数平面对比 Kaplan 与 Chinchilla 的算力最优轨迹，再核算 70B 模型在 32K 窗口、8 路并发下的显存账本与压缩效果。
        </p>
        <Fig05ScalingKvCache />
      </section>

      <section className="lesson-section">
        <h2>4. 论文实证与推理期反转：以小博大与刻意“过训练”</h2>
        <CalloutBox kind="case" title="实证案例：2022 年 Chinchilla 70B 全面超越 4 倍参数的 Gopher 280B">
          <p>
            2022 年 DeepMind 在几乎相同的预训练总算力下对比了两款模型：<strong>Gopher 280B</strong> 仅喂入 300B tokens（1.07 tok/param），而 <strong>Chinchilla 70B</strong> 喂足 1.4T tokens（20 tok/param）。
          </p>
          <p>
            参数量仅为 1/4 的 Chinchilla 70B 在 MMLU 拿到 <strong>67.6%</strong>（Gopher 60.0%），在 BIG-bench 拿到 <strong>65.1%</strong>（Gopher 54.4%），同时将在线推理显存与延迟同步压低至 1/4。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="推理经济学反转：为何 LLaMA-3 8B 喂入 15T tokens？">
          <p>
            Chinchilla 的 1:1 配比仅优化<strong>预训练单次 FLOPs 成本</strong>，未计入模型上线后数亿次推理的长期 GPU 账单。高频部署的开源小模型因此会刻意超出 20 tok/param 实施<strong>过训练（Over-training）</strong>，以一次性预训练算力换取长期极低的推理费用与 KV-Cache 占用。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Chinchilla 风险分解公式与 1:1 算力最优缩放定理',
      kind: '实证统计规律',
      formula: 'L̂(N, D) = 1.69 + 406.4 / N^0.34 + 410.7 / D^0.28；C ≈ 6·N·D ⇒ N_opt ∝ C^0.50, D_opt ∝ C^0.50 (D_opt ≈ 20·N_opt)',
      summary:
        'Hoffmann et al. (2022) 指出 Kaplan et al. (2020) 因固定长余弦学习率周期截断取中间点而高估小数据损失；在对齐余弦衰减周期至各自 D 后拟合 400+ 模型，证实 N 与 D 应等比例扩展，使 70B/1.4T 的 Chinchilla 在 MMLU（67.6% vs 60.0%）与 BIG-bench（65.1% vs 54.4%）全面击败 280B/300B 的 Gopher。',
      assumptions: '标准密集自回归 Transformer（C ≈ 6ND 在 d_model ≫ n_ctx/12 时误差仅 1%~10%）；优化目标为最小化给定预训练 FLOPs 下的交叉熵损失。',
      boundaries:
        '不直接涵盖推理部署总成本（TCO）——高频推理场景下工程界普遍采用超过 20 tok/param 的 Over-training（如 LLaMA-3）；此外 1.69 常数代表自然语言固有不可约熵下界。',
      citations: ['[Doc02-Kaplan2020, p.5-7, p.20-21]', '[Doc03-Hoffmann2022, p.1-13, p.25-28 Table A4]'],
    },
    {
      title: 'KV-Cache 显存精确字节恒等式与 GQA / 量化压缩',
      kind: '数学定理/算法定义',
      formula: 'KV Bytes = 2 × n_layers × n_kv_heads × d_head × L × B_bytes × batch；Prefill Attention FLOPs ∝ O(L² · d)',
      summary:
        '自回归 Decode 阶段为避免重复计算前序 Token 的 Key/Value 投影，须在 HBM 显存中持久保留所有层、所有 KV 头在全序列 L 上的张量。通过 Grouped-Query Attention (GQA) 将 n_kv_heads 缩减为 Query 头数的 1/8，或采用 FP8 (1B) / INT4 (0.5B) 量化，显存按倍数线性削减。',
      assumptions: '标准 KV 缓存连续分配（未计入 PagedAttention 分页碎片优化或模型激活值临时内存）。',
      boundaries: 'KV-Cache 量化过激（如极低比特无校准 INT4）可能损伤长程精确检索与数值推理保真度；且 L 极长时 Prefill 阶段依然受限于 O(L²) 延迟。',
      citations: ['[Ext-CS-Standard: Shazeer 2019 / Ainslie 2023 GQA / Pope 2022 Inference Arithmetic]', '[Doc01-Vaswani2017, p.6]', '[Doc04-Lewis2020, p.19]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-chinchilla-vs-gopher',
      prompt: '在预训练总算力完全相同的前提下，为什么 70B 参数的 Chinchilla 能在推理测试上全面击败 4 倍参数的 Gopher 280B？',
      options: [
        '因为 70B 模型使用了特殊的量子计算芯片',
        '因为 Gopher 把太多算力浪费在庞大参数量上，只喂了 300B tokens（严重欠训练）；Chinchilla 按 1:1 均衡法则喂足 1.4T tokens（20 tok/param），使每个参数都得到充分训练',
        '因为 Gopher 没有使用 Self-Attention',
        '因为训练 Token 越多，模型的 KV-Cache 就会自动变成 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两者均使用标准 Transformer 架构，胜负取决于算力预算在参数 N 与语料 D 之间的分配。',
        2: 'Gopher 同样基于标准自回归 Transformer 架构。',
        3: 'KV-Cache 大小取决于推理期模型结构、上下文长度与并发数，与预训练数据量无关。',
      },
      intuitionExplanation:
        '固定算力预算下，过度扩张参数量会挤压每个参数可分配的训练 Token 数；1:1 均衡扩张能让模型参数得到充分收敛，同时缩小推理体积。',
    },
    {
      id: 'q2-kv-cache-math',
      prompt: '某服务部署在双卡 80GB 节点上，将并发路数（Batch Size）从 2 提至 16、上下文保持 32K 不变时，KV-Cache 显存占用会怎样变化？',
      options: [
        '完全不变，因为大家共用同一份模型权重',
        '变成原来的 8 倍（线性随 Batch Size 翻倍），极易直接触发 OOM 爆显存',
        '变成原来的 64 倍',
        '反而减小，因为批处理会压缩内存',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '模型权重只需存 1 份共享，但每条并发请求拥有独立上下文，必须各自保存一份 KV-Cache。',
        2: '按平方增长的是 Prefill 注意力算力，而 KV-Cache 显存随长度 L 和并发数 Batch 均呈线性增长。',
        3: '批处理提升计算利用率，但每路请求的 KV 显存是严格线性叠加的。',
      },
      intuitionExplanation:
        '模型权重是静态共享资产，而 KV-Cache 是每条并发请求的独占状态；并发数增至 8 倍，KV 显存严格放大为 8 倍。',
    },
    {
      id: 'q3-gqa-and-quant',
      prompt: '工程团队将 64 头全多头注意力（MHA）改为 8 个 KV 头的分组查询注意力（GQA-8），并将 KV 缓存从 FP16 量化为 FP8。KV-Cache 显存将缩减为原来的几分之几？',
      options: [
        '1/2（省一半）',
        '1/8',
        '1/16（GQA 砍掉 8 倍 × FP8 砍掉 2 倍）',
        '1/64',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '1/2 仅计算了 FP16→FP8 的精度减半，忽略了 KV 头数从 64 降至 8 的 8 倍缩减。',
        1: '1/8 仅是 GQA 压缩比，叠加 FP8 后还需再缩减一半。',
        3: '头数压缩 8 倍与精度压缩 2 倍相乘为 16 倍，并非 64 倍。',
      },
      intuitionExplanation:
        '由公式 2 × 层数 × KV头数 × 维度 × 长度 × 精度字节 × batch 可见，KV 头数缩 8 倍、字节精度缩 2 倍，乘积即为 1/16。',
    },
    {
      id: 'q4-overtraining-reason',
      prompt: 'Chinchilla 给出“每参数配 20 Token”的训练最优配比，为何 LLaMA-3 8B 仍喂入 15T tokens（约 1,875 tokens/参数）？',
      options: [
        'Meta 团队算错了乘法公式',
        '为了压低上线后海量推理的长期显存与延迟成本——宁可预训练阶段多烧一次性电费把小模型榨干，也要换取推理期极小的模型体积与极快吞吐',
        '因为 8B 模型如果不喂 15T tokens 根本无法运行 Softmax',
        '因为 Chinchilla 公式只适用于英文，不适用于多语种',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Chinchilla 优化的是给定预训练 FLOPs 下的最小 Loss，并未把部署后的推理总成本纳入目标函数。',
        2: 'Softmax 算子只与最后一层词表维度有关，不依赖训练语料规模。',
        3: '幂律关系本身跨语种成立，分歧在于目标函数选“训练最优”还是“推理最优”。',
      },
      intuitionExplanation:
        '对高频部署的开源小模型而言，长期累计的推理电费远高于一次性预训练投入，刻意过训练是用一次性训练开销换取持续的推理成本优势。',
    },
  ],
};
