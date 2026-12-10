import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04DecodingSampling } from '../components/Sim04DecodingSampling';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-decoding-sampling',
  number: 4,
  shortTitle: '自回归解码与采样控制',
  title: '第 4 课：大模型为什么会胡说八道，或者变成复读机？——Temperature、Top-K 与 Top-P 采样控制',
  tagline:
    '神经网络算到最后其实从不直接“吐出一个字”，它算出的是一张覆盖全词表的打分表——决定最终说真话、胡编还是卡死复读的，是解码器里的采样三剑客。',
  estimatedMinutes: 15,
  coreTakeaway:
    'Temperature 通过缩放 Logits 改变分布陡峭度，Top-K 与 Top-P 则负责截断低概率幻觉尾巴并重新归一化；纯贪心（T≈0）在事实 QA 中最稳健，但在多步 Agent 交互中极易死循环，需按场景权衡。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 模型其实在“掷骰子”：从 Logits 打分表到下一个 Token</h2>
        <p>
          大模型每生成 1 个字（Token），本质上都是执行一次条件概率预测：根据你前面的提问和它已经吐出的上半句，在 5 万~10 万个词表候选中挑出下一个词。
        </p>
        <p>
          在真正选词之前，模型最后一层的输出是一串未经归一化的原始实数打分，叫作 <strong>Logits（对数几率原始分）</strong>——比如正确答案 <code>18.4%</code> 拿了 6.2 分，而胡编数字 <code>31.5%</code> 拿了 1.4 分。
        </p>
        <p>
          接下来由 <strong>解码采样管道（Decoding Pipeline）</strong> 按顺序走四步，才决定屏幕上蹦出哪一个字：
        </p>
        <ol>
          <li>
            <strong>Temperature 温度缩放：</strong>把每个原始分先除以温度 <code>T</code>，再送进 Softmax 变成概率。<code>T &lt; 1</code> 会拉大贫富差距，让第一名一家独大；<code>T &gt; 1</code> 则劫富济贫，把原本不起眼的胡编词抬上牌桌。
          </li>
          <li>
            <strong>Top-K 硬截断：</strong>只留下概率最高的前 <code>K</code> 个词，其余一刀砍掉。
          </li>
          <li>
            <strong>Top-P（Nucleus 核采样）动态截断：</strong>按概率从高到低累加，一旦总和达到阈值 <code>P</code>（比如 0.90），把剩下占最后 10% 的长尾废话全部清零。
          </li>
          <li>
            <strong>重归一化抽样：</strong>把幸存者的概率等比例放大使其总和重新回到 100%，再按这个概率分布抽取 1 个 Token，拼回上下文继续算下一个字！
          </li>
        </ol>
      </section>

      <section className="lesson-section">
        <h2>2. Top-K 为什么比不上 Top-P 聪明？以及为什么“T=0”也有致命伤？</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>Top-K（固定名额）vs Top-P（动态核心圈）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              如果上下文是 <code>1 + 1 =</code>，正确答案几乎 99.9% 集中在前 1 个词；此时 Top-K=50 仍会让 49 个乱码词混进抽奖池！
            </p>
            <p style={{ marginBottom: 0 }}>
              而 Top-P=0.9 在分布集中时会自动只留 1 个词，在发散造句（如“今天天气真__”）时自动扩到十几个合法形容词。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>完全确定性的陷阱：Greedy（T≈0）不是万能解</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              把 <code>T</code> 降到 0（每步永远无脑选最大概率，即 <strong>Greedy Decoding 贪心解码</strong>）在单轮事实提取里很稳。
            </p>
            <p style={{ marginBottom: 0 }}>
              但一旦放进长文本或多轮 Agent 试错，只要某一步出错，贪心就会在原地反复吐出一模一样的废话或错误命令。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：砍掉高温长尾幻觉，避开死板复读机</h2>
        <p>
          下方实验室精确运行着 <code>Logits → /T → Softmax → Top-K → Top-P → 重归一化</code> 的全套算法。试着调低温度并配合截断，让准确事实稳超 85%，同时留住一点合法的表达弹性！
        </p>
        <Sim04DecodingSampling />
      </section>

      <section className="lesson-section">
        <h2>4. 真实研究实证：从 Beam Search 失效到 CoT-SC 刻意升温 T=0.7</h2>
        <CalloutBox kind="case" title="真实案例：RAG / ReAct / CoT-SC 中的解码策略反转 (2020–2023)">
          <p>
            在 2020 年 Lewis 等人的经典 RAG 论文中，研究者测试了机器翻译常用的 <strong>Beam Search（束搜索，在多条候选序列中找总概率最高句子的算法）</strong>，结果发现开放域短答案问答开 Beam Search 根本不如直接贪心解码，反而在长篇知识生成里有用。
          </p>
          <p>
            更戏剧性的反转出现在 2022–2023 年的 ReAct 与思维链实验中：在知识问答与交互环境里，ReAct 一旦遇到工具返回模糊或空结果，<strong>贪心解码（T=0）就会反复输出完全相同的错误指令陷入死循环</strong>。
          </p>
          <p>
            于是研究者转而在 HotpotQA 上改用 <strong><code>Temperature = 0.7</code> 采样 21 条独立推理路径</strong>再做多数投票（CoT-SC 思维链自洽投票，第 8 课详拆），准确率直接从贪心思维链的 <strong>29.4</strong> 跃升至 <strong>33.4</strong>！
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="反直觉彩蛋：为什么训练时故意加“标签平滑”让概率更散，翻译反而更好？">
          <p>
            2017 年 Transformer 原论文在训练期引入了 <strong>Label Smoothing（<code>ε = 0.1</code>，故意不让模型对标准答案给到 100% 绝对自信）</strong>。
          </p>
          <p>
            这让模型预测的困惑度（PPL）反而从 <strong>4.67 变差到了 4.92</strong>，但实际英德翻译质量（BLEU）却从 <strong>25.3 提升到了 25.8</strong>——防止模型在早期过于傲慢自信，在真实解码时更有容错空间。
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
        0: '这是 Temperature 降低（T → 0）时的效应，升高 T 恰恰相反，是把差距缩小、把分布摊平！',
        2: 'Temperature 只做缩放运算 z_i / T，词表长度和参数量纹丝不动。',
        3: 'Temperature 对算力耗时几乎毫无影响，它只改变每步采样的概率分布形状。',
      },
      intuitionExplanation:
        '除以很大的 T（比如 1.8），就像把奥运短跑 100 米选手和路人的成绩差全都缩小，再一起送进 Softmax 指数函数——原本只有 0.1% 机会上场的长尾幻觉词瞬间变成百分之好几的常客！',
    },
    {
      id: 'q2-topp-vs-topk',
      prompt: '同样为了砍掉长尾胡言乱语，为什么生产环境更推崇把 Top-P（如 0.9）作为动态主防线，而不是单纯依赖固定 Top-K（如 K=50）？',
      options: [
        '因为 Top-K 算法在 GPU 上算起来太慢',
        '因为当模型非常确定答案时（比如 "1+1="），Top-K=50 仍会强行留住 49 个无关词；而 Top-P 能根据当前分布陡峭度自动把候选池缩成 1~2 个词',
        '因为 Top-P 可以让模型跳过 Tokenization 阶段',
        '因为 Top-P 会把概率之和放大到 200%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Top-K 排序在 GPU 上极快，真正的问题出在“固定人数”无法适应上下文不确定性的剧烈波动。',
        2: '分词发生在输入端，解码采样发生在输出端，两者互不替代。',
        3: '任何合规概率截断后都必须重新归一化，保证幸存词元概率和严格等于 100%。',
      },
      intuitionExplanation:
        'Top-K 像死板的“每次考试固定录取前 50 名”，哪怕第 2 名开始全是交白卷的胡说词也得录进来；Top-P 则是“只录取分数线累计占总分前 90% 的核心学霸圈”，人少精悍、人多不漏。',
    },
    {
      id: 'q3-greedy-react-loop',
      prompt: '某工程团队写了一个调用搜索引擎的 Agent，为了追求“稳定不胡说”把所有步骤强制锁死为 Greedy（T=0, Top-K=1）。上线后频繁出现死循环复读同一句失败命令，原因最可能是？',
      options: [
        'T=0 时模型每次面对完全相同的历史报错上下文，算出的最大概率动作永远一模一样，无法跳出局部重复陷阱',
        'T=0 导致搜索引擎返回了空字符串',
        'T=0 关闭了 Transformer 的因果掩码',
        '因为没有开启 Label Smoothing',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '搜索返回为空是外部环境状态，关键是面对“工具无结果”的同样上下文时，确定性贪心策略没有随机探索余地，只能原封不动重复上一步！',
        2: '因果掩码是模型前向计算的硬结构，与采样温度完全无关。',
        3: 'Label Smoothing 是预训练阶段的正则技巧，与线上解码死循环不是一回事。',
      },
      intuitionExplanation:
        '在确定性机器上输入一模一样的历史，Greedy 永远吐出一模一样的输出。这就是为什么文献里一再提醒：在闭环交互和 Self-Consistency 多路推理中，保留一点温和温度（如 T=0.6~0.7）或加入状态机熔断至关重要！',
    },
    {
      id: 'q4-factual-api-config',
      prompt: '你正在开发一个面向财务总监的“财报数字精准抽取 API”，既要极力杜绝捏造不存在的百分比数字，又希望偶尔在同义表述间有一丝极克制的备选余地。以下哪组参数最合理？',
      options: [
        'Temperature = 1.8, Top-K = 50, Top-P = 1.0',
        'Temperature = 0.0, Top-K = 1, Top-P = 0.1',
        'Temperature = 0.45, Top-K = 4, Top-P = 0.85',
        'Temperature = 2.5, Top-K = 100, Top-P = 0.99',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: 'T=1.8 且未截断会把长尾捏造数值的概率急剧拉高，财务场景直接爆雷。',
        1: '这组已经退化为绝对贪心（候选仅 1 个、信息熵为 0），完全失去了任何同义表达弹性。',
        3: 'T=2.5 极度发散，适合写天马行空的诗，绝不能用来抽财报数字！',
      },
      intuitionExplanation:
        '低温度（0.35–0.60）先压紧高分词优势，再用 Top-P（~0.85）和较小的 Top-K 把右侧可能胡编乱造的数字长尾彻底物理切除，精准又不僵化。',
    },
  ],
};
