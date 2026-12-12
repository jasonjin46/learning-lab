import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04DecodingSampling } from '../components/Sim04DecodingSampling';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-decoding-sampling',
  number: 4,
  shortTitle: '自回归解码与采样控制',
  title: '第 4 课：幻觉与复读从何而来？——Temperature、Top-K 与 Top-P 解码控制',
  tagline:
    '神经网络输出层并不直接吐字，而是给出全词表的原始打分（Logits）——最终是精准作答、长尾编造还是循环复读，由解码采样管道决定。',
  estimatedMinutes: 15,
  coreTakeaway:
    'Temperature 缩放分布熵，Top-K 与 Top-P 截断低概率长尾并重归一化；纯贪心（T≈0）在单轮事实提取中稳健，但在闭环交互中易锁定死循环，需按场景配置。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从 Logits 打分表到下一个 Token：四步采样管道</h2>
        <p>
          自回归模型每生成一个 Token，都是在给定前文条件下预测全词表（5 万~10 万候选）的概率分布。网络最后一层的原始输出叫作 <strong>Logits</strong>——例如事实值 <code>18.4%</code> 得 6.2 分，而错误数字 <code>31.5%</code> 得 1.4 分。
        </p>
        <p>
          <strong>解码采样管道（Decoding Pipeline）</strong>按顺序执行四步变换，将 Logits 转化为最终输出的 Token：
        </p>
        <ol>
          <li>
            <strong>Temperature 温度缩放：</strong>先将每个 Logit 除以温度 <code>T</code> 再过 Softmax。<code>T &lt; 1</code> 放大头部分差、压低分布熵；<code>T &gt; 1</code> 拉平分差，把低分长尾候选抬入采样区。
          </li>
          <li>
            <strong>Top-K 固定截断：</strong>仅保留概率最高的 <code>K</code> 个候选，其余清零。
          </li>
          <li>
            <strong>Top-P（Nucleus 核采样）动态截断：</strong>按概率降序累加，首次达到阈值 <code>P</code>（如 0.90）即截断剩余长尾。
          </li>
          <li>
            <strong>重归一化抽样：</strong>将幸存候选概率等比例缩放回总和 100%，按此分布抽取 1 个 Token 并拼回上下文。
          </li>
        </ol>
      </section>

      <section className="lesson-section">
        <h2>2. Top-P 的动态适应性与 T=0 贪心的隐藏代价</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>Top-K（固定名额）vs Top-P（动态核心）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              面对确定性极强的前缀（如 <code>1 + 1 =</code>），首位候选占据 99.9% 概率；此时 Top-K=50 仍会放入 49 个无关词。Top-P=0.9 则在分布集中时自动收缩为 1 个词，在开放续写时再弹性扩展候选集。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>Greedy（T≈0）的确定性陷阱</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              每步恒选最大概率即 <strong>Greedy Decoding（贪心解码）</strong>，在单轮事实抽取中极为稳健。但在多步 Agent 交互里，一旦环境反馈模糊，相同前缀会锁定同一错误动作，诱发死循环。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：平衡事实准确率与表达弹性</h2>
        <p>
          如何组合温度缩放与尾部截断，在把事实准确率推高到 85% 以上的同时，仍保留适度的表达弹性？
        </p>
        <Sim04DecodingSampling />
      </section>

      <section className="lesson-section">
        <h2>4. 论文实证与校准边界：从 Beam Search 失效到 T=0.7 多路投票</h2>
        <CalloutBox kind="case" title="实证案例：2020–2023 年 RAG 与 ReAct / CoT-SC 的解码策略反转">
          <p>
            2020 年 Lewis 等人在 RAG 论文中发现，机器翻译常用的 <strong>Beam Search（束搜索）</strong>在开放域短答案问答上并无收益，不如直接贪心解码。
          </p>
          <p>
            而到了 2022–2023 年 Yao 等人的 ReAct 实验中，局势再次反转：在工具返回模糊或空结果的交互任务里，<code>T = 0</code> 贪心解码频繁原地重复同一失败指令。在 HotpotQA 上改用 <strong><code>Temperature = 0.7</code> 采样 21 条独立推理轨迹</strong>并执行多数投票（CoT-SC，第 8 课详述），准确率从贪心基线的 <strong>29.4</strong> 提升至 <strong>33.4</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="校准边界：训练期标签平滑为何“恶化 PPL 却提升翻译”？">
          <p>
            2017 年 Transformer 原论文在训练时加入 <strong>Label Smoothing</strong>——以 <code>ε = 0.1</code> 抑制模型对目标词给出 100% 绝对置信度。结果开发集困惑度从 <strong>4.67 升至 4.92</strong>，但 WMT14 英德翻译却从 <strong>25.3 提至 25.8 BLEU</strong>。过分尖锐的概率分布并不等同于更佳的生成质量，分布校准同样关键。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Temperature 缩放 Softmax 与 Top-K / Top-P 重归一化定义',
      kind: '数学定理/算法定义',
      formula: 'p_i = exp(z_i / T) / ∑_j exp(z_j / T)；Nucleus S_P = argmin_{|S|} { ∑_{i ∈ S} p_i ≥ P }；p\'_i = p_i / ∑_{j ∈ S_P ∩ S_K} p_j',
      summary:
        '自回归模型按链式法则 P(y_{1:T}|x) = ∏_t P(y_t | x, y_{<t}) 逐词采样。Temperature T 调节分布熵（T→0 退化为 argmax，T→∞ 趋近均匀分布）；Top-K 限制候选基数，Top-P（Holtzman et al. 2020）按累积概率动态剪枝尾部并严格重新归一化，确保幸存概率之和恒为 1.0。',
      assumptions: '词表概率分布严格非负；Top-P 截断至少保留概率最高的首位 Token（防止高 P 阈值在单峰超集中场景置空集合）。',
      boundaries: '最大似然解码天然倾向生成高频安全平庸序列或高概率长尾幻觉；没有任何解码超参数能从数学上消除“参数知识库外事实”的编造概率。',
      citations: ['[Ext-CS-Standard: Holtzman et al. 2020 Nucleus Sampling]', '[Doc01-Vaswani2017, p.3]'],
    },
    {
      title: 'Greedy Decoding vs 温和升温多路径采样实证规律',
      kind: '实证统计规律',
      summary:
        '事实抽取与单轮检索问答（RAG / Lost in the Middle / CoT 基线）普遍使用 T=0 贪心以稳定输出且 Beam Search 对短答案并无收益；但在 ReAct 闭环中 T=0 易在工具无返回时复读死循环，而采用 T=0.7 采样 21 条路径做 Self-Consistency 投票将 HotpotQA 从 29.4 提至 33.4。',
      assumptions: '推理路径之间存在多样化且单路正确率显著优于随机猜对的区间（通常配合温和 T ∈ [0.5, 0.8]）。',
      boundaries: '若在单次输出且无多数投票验证的严肃事实任务中盲目提高 T > 1.0 并放开 Top-P，长尾捏造数值概率会急剧上升。',
      citations: ['[Doc04-Lewis2020, p.17]', '[Doc06-Yao2023, p.5 Table 1, p.6 Fn.4]', '[Doc07-Liu2023, p.4]'],
    },
    {
      title: '训练期 Label Smoothing 与代理指标 PPL 的背离',
      kind: '实证统计规律',
      summary:
        'Vaswani et al. (2017) 设置 label smoothing ε_ls = 0.1 时，模型刻意分散置信度，导致开发集困惑度从 4.67 升高（恶化）至 4.92，但 WMT14 英德翻译得分却从 25.3 提升至 25.8 BLEU。',
      assumptions: '交叉熵训练目标结合束搜索解码的神经机器翻译管线。',
      boundaries: '证明“概率分布越尖锐/困惑度越低”并不绝对等同于真实生成质量越高，校准（Calibration）与过自信惩罚同样关键。',
      citations: ['[Doc01-Vaswani2017, p.8-9 Table 3]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-temp-zero-vs-one',
      prompt: '把大模型的 Temperature 从 0.2 一路拉高到 1.8（且不加 Top-K / Top-P 截断），词表里所有候选 Token 的概率分布会发生什么物理变化？',
      options: [
        '高分词的优势被进一步放大，模型几乎只吐第 1 名词元',
        '所有词元的概率趋向拉平，原本极低分的长尾噪声词与捏造数字获得显著更高的抽中概率',
        '模型的词表大小会自动缩小一半',
        '不会改变任何概率，只会加快 GPU 推理速度',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是降低温度（T → 0）的效应；升高 T 会压缩分差、摊平分布。',
        2: 'Temperature 仅执行 z_i / T 缩放，词表大小与参数量保持不变。',
        3: 'Temperature 对推理延迟几乎无影响，只改变采样概率分布的陡峭度。',
      },
      intuitionExplanation:
        '除以较大的 T（如 1.8）会压缩各候选的 Logit 差距，经 Softmax 指数变换后，原本微不足道的长尾噪声词会获得可观的抽中概率。',
    },
    {
      id: 'q2-topp-vs-topk',
      prompt: '同样用于切除长尾幻觉，为什么生产环境更常以 Top-P（如 0.9）为主防线，而非单纯依赖固定 Top-K（如 K=50）？',
      options: [
        '因为 Top-K 算法在 GPU 上算起来太慢',
        '因为当模型非常确定答案时（比如 "1+1="），Top-K=50 仍会强行留住 49 个无关词；而 Top-P 能根据当前分布陡峭度自动把候选池缩成 1~2 个词',
        '因为 Top-P 可以让模型跳过 Tokenization 阶段',
        '因为 Top-P 会把概率之和放大到 200%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Top-K 排序在 GPU 上开销极小，缺陷在于固定候选数无法适应不同语境的熵变。',
        2: '分词在输入端执行，解码采样在输出端执行，互不替代。',
        3: '概率截断后必须重归一化，幸存候选概率之和严格等于 100%。',
      },
      intuitionExplanation:
        'Top-K 在分布极度集中时仍硬性保留固定数量的低质候选；Top-P 按累积概率质量动态收放候选池，同时适应确定性与发散性语境。',
    },
    {
      id: 'q3-greedy-react-loop',
      prompt: '某团队将调用搜索引擎的 Agent 全部锁死为 Greedy（T=0, Top-K=1），上线后却频繁复读同一条失败指令。最可能的原因是？',
      options: [
        'T=0 时模型每次面对完全相同的历史报错上下文，算出的最大概率动作永远一模一样，无法跳出局部重复陷阱',
        'T=0 导致搜索引擎返回了空字符串',
        'T=0 关闭了 Transformer 的因果掩码',
        '因为没有开启 Label Smoothing',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '搜索返回为空属于外部环境状态；问题在于面对相同前缀时，确定性贪心缺乏探索余地，只能复现上一步错误动作。',
        2: '因果掩码是网络前向计算的结构约束，与采样温度无关。',
        3: 'Label Smoothing 是训练期正则手段，与线上解码循环无关。',
      },
      intuitionExplanation:
        '在确定性 argmax 解码下，相同前缀必然输出相同动作。因此在闭环交互或多路推理中，需要适度温度（如 T=0.6~0.7）或状态机熔断打破锁定。',
    },
    {
      id: 'q4-factual-api-config',
      prompt: '开发面向财务分析的“财报数字精准抽取 API”，既要压制捏造数字的长尾风险，又希望在同义措辞间保留极克制的弹性。哪组参数最合适？',
      options: [
        'Temperature = 1.8, Top-K = 50, Top-P = 1.0',
        'Temperature = 0.0, Top-K = 1, Top-P = 0.1',
        'Temperature = 0.45, Top-K = 4, Top-P = 0.85',
        'Temperature = 2.5, Top-K = 100, Top-P = 0.99',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: 'T=1.8 且未截断会显著抬高长尾捏造数值的概率，不适用于财务抽取。',
        1: '该配置退化为完全贪心（熵为 0），已无任何同义表达弹性。',
        3: 'T=2.5 分布高度发散，无法保障财务数字的准确性。',
      },
      intuitionExplanation:
        '较低温度（0.35–0.60）强化头部高置信候选，配合 Top-P（约 0.85）与较小 Top-K 物理切除低概率尾部，在准确与克制弹性间取得平衡。',
    },
  ],
};
