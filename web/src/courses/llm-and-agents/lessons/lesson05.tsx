import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05ScalingKvCache } from '../components/Sim05ScalingKvCache';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-scaling-kv-cache',
  number: 5,
  shortTitle: 'Scaling Laws 与 KV-Cache',
  title: '第 5 课：模型越胖就越聪明吗？——Chinchilla 缩放定律与 KV-Cache 显存墙',
  tagline:
    '预训练阶段决定“同样烧一百万电费，该做大参数还是多喂数据”；推理上线后，决定服务器会不会炸内存的则是每生成一个字都在膨胀的 KV-Cache。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Chinchilla 定律修正了早期盲目做大参数的偏差，证明预训练算力最优须让参数 N 与语料 D 按 1:1 比例同步扩张（约 20 tokens/参数）；而在长上下文并发推理中，GQA 分组查询与 KV 量化才是避开 OOM 显存墙的核心工程杠杆。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一场算力分歧：1 块钱该买“更大的脑子”，还是“更多的书”？</h2>
        <p>
          训练一个标准 Transformer 大模型，总算力消耗可以用一个极其简洁的会计公式估算：<strong><code>C ≈ 6 · N · D</code></strong>（前向算 2N、反向求导算 4N），其中 <code>N</code> 是模型参数量，<code>D</code> 是喂给它的训练 Token 总数。
        </p>
        <p>
          假如你的显卡预算总额 <code>C</code> 已经封顶，该造一个“2800 亿参数的巨人，但只让它草草翻完 3000 亿字”，还是造一个“700 亿参数的中型大脑，让它踏踏实实啃完 1.4 万亿字”？
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>早期 Kaplan (2020) 路线：重参数、轻数据</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              2020 年的早期缩放定律认为，预算翻 10 倍时，模型参数应占大头（<code>N ∝ C^0.73</code>，数据仅占 <code>C^0.27</code>），导致业界竞相攀比“千亿参数巨兽”，很多大模型其实处于严重饥饿欠训练状态。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>Chinchilla (2022) 修正：参数与数据 1:1 并行</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              2022 年 DeepMind 跑了 400 多次实验并对齐学习率衰减周期后，发现算力最优必须让参数和数据 <strong>1:1 等比例扩张（<code>N ∝ C^0.50, D ∝ C^0.50</code>）</strong>。
            </p>
            <p style={{ marginBottom: 0 }}>
              由此得出著名的黄金经验配比：大约 <strong>每 1 个参数配 20 个训练 Token</strong>！
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 推理阶段的真正刺客：KV-Cache 显存墙与 GQA 瘦身术</h2>
        <p>
          好不容易训练完上线了，为什么把上下文拉到 32K、并发开到 8 路，原本能装下模型权重的两张 80GB 显卡瞬间报 <strong>OOM（Out Of Memory，显存溢出崩溃）</strong>？
        </p>
        <p>
          因为自回归生成第 10,000 个字时，如果不想把前面 9,999 个字的 <code>Key</code> 和 <code>Value</code> 向量全重新算一遍，就必须把它们稳稳存在显卡里——这就是 <strong>KV-Cache（键值缓存）</strong>：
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
          注意看公式里的 <code>KV头数</code> 和 <code>字节精度</code>！如果沿用老式全头注意力（64 个 KV 头）+ FP16（2 字节半精度浮点），显存会成倍爆炸；现代工程用 <strong>GQA（分组查询注意力，让多个 Query 共享少数几组 KV 头）</strong> 配合 <strong>FP8/INT4 量化</strong>，直接把缓存砍掉 8~32 倍！
        </p>
        <p>
          同时要区分推理的两个阶段：<strong>Prefill（预填充阶段）</strong> 是一次性读完你输入的长提示词，计算量按序列长度平方 <code>O(L²)</code> 暴涨；<strong>Decode（逐字生成阶段）</strong> 每吐 1 个新字，都得把显存里的 KV-Cache 完整读一遍，因此极度受制于显存容量与带宽。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：在 2×80GB 显卡里塞进 32K 长窗口与 8 路并发</h2>
        <p>
          下方实验室由 Chinchilla 风险分解公式与精确 KV-Cache 张量字节引擎联合驱动。动手解决这台 160 GB 节点的双料危机吧！
        </p>
        <Sim05ScalingKvCache />
      </section>

      <section className="lesson-section">
        <h2>4. 真实行业转折：2022 Chinchilla 70B 以小博大 &amp; 现代推理反向“过训练”</h2>
        <CalloutBox kind="case" title="真实案例：2022 年 Chinchilla 70B 全面击溃 4 倍体型的 Gopher 280B">
          <p>
            2022 年 DeepMind 用几乎完全相同的预训练总算力，对比了两条路线：<strong>Gopher 280B</strong>（仅喂 300B tokens，平均每参数只读了 1.07 个字）与 <strong>Chinchilla 70B</strong>（喂足 1.4T tokens，正好每参数 20 个字）。
          </p>
          <p>
            结果令整个行业震动：体型只有 1/4 的 Chinchilla 70B 在综合知识基准 MMLU 上拿到 <strong>67.6%</strong>，完胜 Gopher 的 <strong>60.0%</strong>；在通用推理基准 BIG-bench 上拿到 <strong>65.1%</strong>，碾压 Gopher 的 <strong>54.4%</strong>！
          </p>
          <p>
            更划算的是，因为参数少了 4 倍，Chinchilla 在线推理时的显存占用与单步延迟也同步暴降为原来的 1/4——这直接催生了后来 LLaMA 系列“中等参数 + 海量语料”的行业新范式。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="重要工程反转：为什么 LLaMA-3 8B 要喂 15T tokens（远超 20 倍）？">
          <p>
            Chinchilla 的 1:1 法则优化的只是<strong>“预训练阶段花最少电费（FLOPs，浮点运算总次数）达到最低预测误差（Loss）”</strong>，它没有把模型上线后几亿次推理的 GPU 租用账单算进去！
          </p>
          <p>
            如果一个 8B 或 70B 模型要服务全世界上百万开发者，推理总算力早已远超预训练本身。因此现代开源模型会刻意违反 Chinchilla 比例，对更小的模型实施“过度训练（Over-training）”，用一次性的高训练成本换取长期极低的推理费用与极小 KV-Cache！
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
        0: '两者均使用标准 Transformer 架构在常规 TPU/GPU 上训练，决定胜负的是算力在 N 与 D 之间的分配比例！',
        2: 'Gopher 同样是标准的自回归 Transformer 架构。',
        3: 'KV-Cache 大小取决于推理时的参数结构、上下文长度和并发数，与预训练喂了多少数据没有关系。',
      },
      intuitionExplanation:
        '脑容量（参数 N）再大，如果只让它看几本书（Token D 太少）也考不过好学生；Chinchilla 的核心启示就是：把造超级巨兽的算力省下来一半，去给中等身材的模型多买几倍高质量语料！',
    },
    {
      id: 'q2-kv-cache-math',
      prompt: '某服务部署在双卡 80GB 显存上，当把并发用户数（Batch Size）从 2 路提高到 16 路、上下文保持 32K 不变时，KV-Cache 显存占用会怎样变化？',
      options: [
        '完全不变，因为大家共用同一份模型权重',
        '变成原来的 8 倍（线性随 Batch Size 翻倍），极易直接触发 OOM 爆显存',
        '变成原来的 64 倍',
        '反而减小，因为批处理会压缩内存',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '模型权重确实只需存 1 份供所有人共享，但每个用户请求的对话上下文各不相同，KV-Cache 必须为每条并发请求单独存一份！',
        2: 'O(L²) 平方膨胀的是 Prefill 注意力计算量，而 KV-Cache 显存随上下文长度 L 和并发数 Batch 均呈线性（1 次方）增长！',
        3: '批处理能提高 GPU 矩阵算力利用率，但显存开销是实打实线性叠加的。',
      },
      intuitionExplanation:
        '模型权重是“全班共用的一本教科书”，但每个并发用户的上下文 KV-Cache 是“每个人自己桌上的草稿本”——同时服务 16 个人，就要在显存里摆 16 本 32K 厚的草稿本！',
    },
    {
      id: 'q3-gqa-and-quant',
      prompt: '工程团队发现长上下文 KV-Cache 占满显存，于是把原本 64 头的全多头注意力（MHA）改为 8 个 KV 头的分组查询注意力（GQA-8），并把 KV 缓存从 FP16 量化到 FP8。KV-Cache 显存将缩减为原来的几分之几？',
      options: [
        '1/2（省一半）',
        '1/8',
        '1/16（GQA 砍掉 8 倍 × FP8 砍掉 2 倍）',
        '1/64',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '只看 FP16→FP8 才是省一半，忘了计算 GQA 把 KV 头数从 64 降到 8 带来的 8 倍压缩！',
        1: '1/8 仅是 GQA 的收益，叠加 FP8（2 字节变 1 字节）后还要再除 2。',
        3: '64 ÷ 8 = 8 倍，再乘 FP16/FP8 = 2 倍，一共是 16 倍压缩，不是 64 倍。',
      },
      intuitionExplanation:
        '对照公式 2 × 层数 × KV头数 × 维度 × 长度 × 精度字节 × batch：KV 头数缩 8 倍、精度字节缩 2 倍，两者相乘直接省下 15/16 的 KV 显存！',
    },
    {
      id: 'q4-overtraining-reason',
      prompt: 'Chinchilla 论文说“每参数配 20 个 Token”最省算力，为什么 LLaMA-3 8B 却喂了高达 15T tokens（近 1,875 tokens/参数，几乎超标 100 倍）？',
      options: [
        'Meta 团队算错了乘法公式',
        '为了压低上线后海量推理的长期显存与延迟成本——宁可预训练阶段多烧一次性电费把小模型榨干，也要换取推理期极小的模型体积与极快吞吐',
        '因为 8B 模型如果不喂 15T tokens 根本无法运行 Softmax',
        '因为 Chinchilla 公式只适用于英文，不适用于多语种',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '工程界非常清楚 Chinchilla 公式的前提——它只优化“训练 FLOPs”，没计入推理阶段的调用次数！',
        2: 'Softmax 算子只依赖最后一层维度，与训练数据总量无关。',
        3: 'Chinchilla 的功率律关系在各种语料分布下总体趋势成立，差异在于优化目标函数选“训练最优”还是“推理最优”。',
      },
      intuitionExplanation:
        '就像建一座天天过百万辆车的大桥：Chinchilla 帮你算的是“造桥本身怎么最省钢筋”，而 LLaMA-3 算的是“多花点工费把桥修得极顺畅，未来几亿次过桥费能省回百倍钱”！',
    },
  ],
};
