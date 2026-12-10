import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08CotTestTime } from '../components/Sim08CotTestTime';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-cot-self-consistency-budget',
  number: 8,
  shortTitle: '思维链与推理期算力',
  title: '第 8 课：让 AI “打草稿”的数学——思维链涌现与 Test-Time Compute',
  tagline:
    '为什么强制模型先写过程再给答案，准确率能从 17.9% 飙到 56.9%？而小模型这么做为什么反而更笨？用二项分布看清多路投票的算力账本。',
  estimatedMinutes: 15,
  coreTakeaway:
    '自回归模型一步硬猜多步难题时，准确率按 p^k 指数级塌缩；Chain-of-Thought（思维链）把长跳拆成高可靠性的局部草稿步骤，使中间状态得以显式外化（仅在大模型跨过约 10B+ 涌现门槛后生效）。再配合适度温度下的 Self-Consistency 多路采样投票，可用可控的推理期算力（Test-Time Compute）换取指数级稳定性提升。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么“直接报答案”做不对六步应用题？</h2>
        <p>
          还记得我们在前面学过的自回归生成规则吗？大模型每吐出一个字，本质上只在做一次前向计算。如果你让它看一眼复杂的 6 步算术应用题，然后第一个字就直接吐出最终数字，它就相当于在<strong>没有草稿纸</strong>的情况下心算 6 步！
        </p>
        <p>
          更要命的是误差累积：假如直接心算一步的概率只有 <code>75%</code>，硬要一步跨过 6 个隐含逻辑跳，全对的概率大约会跌到 <code>0.75^6 ≈ 17.8%</code>。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              直接跳答（Standard Prompting）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              一步给出最终结论，所有中间逻辑全被压缩在单次前向计算里，题越长崩溃越快。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              思维链（Chain-of-Thought, CoT）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              把每一步推理显式写进上下文里，相当于把自己的输出变成“外挂草稿纸”，后续步骤只需做简单的局部衔接。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              自洽投票（Self-Consistency）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              用适度温度采样出 M 条不同的解题草稿再多数表决——即使单条草稿只有 65% 对，7 路投票也能冲到 80%+。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：CoT 涌现门槛 &amp; Test-Time Compute 预算前沿</h2>
        <p>
          下面的实验室由<strong>自回归多步衰减模型 + 精确二项分布多数表决引擎</strong>驱动（<strong>Test-Time Compute</strong> 指的是在推理回答阶段多花算力思考，而不是去重训模型权重）。建议按这 3 步做实验：
        </p>
        <ol>
          <li>
            <strong>体验草稿纸魔力：</strong>先看默认 <code>120B</code> 模型直接回答 <code>6 步难题</code> 只有约 <code>23.1%</code>；点击「开启思维链 CoT」，看单路准确率瞬间翻倍！
          </li>
          <li>
            <strong>踩一次小模型坑：</strong>点预设「7B 小模型开 CoT 陷阱」，亲眼看低于 <code>~10B</code> 涌现门槛的模型写长推理链时，准确率反而<strong>倒退</strong>。
          </li>
          <li>
            <strong>破解投票克隆陷阱：</strong>如果采样 <code>M=9</code> 却把温度设为 <code>0</code>，所有路只是复制粘贴（有效投票=1）！把 <code>T</code> 调到 <code>0.6–0.7</code>、<code>M</code> 选在 <code>5–9</code> 通关 4,500 tokens 预算。
          </li>
        </ol>

        <Sim08CotTestTime />
      </section>

      <section className="lesson-section">
        <h2>3. 思维链为什么有效？三组对照实验的铁证</h2>
        <p>
          有人曾质疑：“CoT 提分是不是因为输出变长、让模型多算了几次而已？”2022 年 Google 团队的三组精巧消融实验彻底否定了这个猜测：
        </p>
        <ul>
          <li>
            <strong>等长省略号无效（Variable compute only）：</strong>让模型在答案前输出与推理过程等长的点号 <code>......</code>，准确率原地踏步——光耗算力不写语义中间状态没用。
          </li>
          <li>
            <strong>先答后解释无效（Reasoning after answer）：</strong>让模型先吐出答案再补写理由，准确率同样不涨——因为自回归模型是从左到右生成的，答案生成完再写理由根本来不及救场。
          </li>
          <li>
            <strong>纯公式不如自然语言（Equation only）：</strong>在复杂文字应用题上只写纯算式不写文字推导，提分极小，因为自然语言帮助模型在算术前完成了题意拆解。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：2022–2023 年 GSM8K 与 HotpotQA 推理期算力跃迁">
          <p>
            <strong>8 个示例撬动 3 倍准确率（2022 年 Wei 等人）：</strong>不改任何参数，仅在提示词里放 8 个带自然语言步骤的示例，PaLM 540B 在小学数学竞赛题 GSM8K 上就从 <strong>17.9%</strong> 飙至 <strong>56.9%</strong>（Codex 达 <strong>63.1%</strong>）。
          </p>
          <p>
            在多步算术基准 MultiArith 上，它的准确率更是从 <strong>42.2%</strong> 跃升至 <strong>94.7%</strong>。
          </p>
          <p>
            <strong>外挂计算器补齐算术短板：</strong>大模型的弱项是多位数字硬算（容易算错位数）。把 CoT 生成的公式交给外部 Python 计算器执行，LaMDA 在 GSM8K 上直接从 14.3% 提至 <strong>17.8%</strong>。
          </p>
          <p>
            <strong>Self-Consistency 多路投票（2023 年）：</strong>在需要多跳检索的 HotpotQA 上，采用温度 <code>T=0.7</code> 独立采样 <code>M=21</code> 条 CoT 路径做多数表决，将 PaLM 540B 准确率从单路贪心的 <strong>29.4%</strong> 稳步拉升到 <strong>33.4%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：CoT 不是免费的，更不保证推理忠实">
          <ul>
            <li>
              <strong>小模型 &amp; 单步简单题可能倒退：</strong>参数量小于约 <code>10B</code> 的小模型自身逻辑容易写偏，强行展开 CoT 反而比直接答更差；而在 1 步就能算完的简单题（SingleOp）上，写一堆过程同样可能微幅掉分。
            </li>
            <li>
              <strong>不忠实思维链（Unfaithful CoT）：</strong>研究发现约 54% 的 CoT 错题源于语义理解崩塌或连贯性断裂；甚至模型还会出现“中间推导逻辑写反了、最后却碰巧蒙对正确答案”的假忠实现象——千万别把流畅的步骤文字当作百分之百的逻辑证明。
            </li>
            <li>
              <strong>Prompt 极其脆弱：</strong>仅仅把几个少样本示例（few-shot）的排列顺序调换一下，准确率就能在 54% 到 93% 之间剧烈摇摆，甚至一套完美示例搬到另一款模型上会直接失效。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '自回归多步分解与条件误差累积边界',
      kind: '数学定理/算法定义',
      formula: 'P_chain ≈ Π_{t=1}^k p_step(t) = p_step^k （独立近似基线）；CoT 通过显式外化中间状态提升局部转移概率 p_step',
      summary:
        '自回归语言模型按条件概率连乘逐步生成文本。当复杂问题需要 k 步中间推导而强行单步直出答案时，隐含状态跳变过大导致成功率急剧衰减；CoT 在生成答案前以自然语言将中间状态落盘进上下文，三组控制消融实验证明提分来自显式语言化中间推理，而非单纯增加输出长度或事后解释。',
      assumptions: '模型规模已跨越约 10B+ 涌现门槛，且任务具备可拆解的多步组合结构（k ≥ 2）。',
      boundaries:
        '在参数量 ≲ 10B 的小模型上，中间草稿本身易引入语义漂移导致准确率低于标准直接提示；在单步简单题（SingleOp）上加 CoT 亦无明显收益甚至略降。',
      citations: ['[Doc05-Wei2022, p.1-6, p.20-21, p.28]'],
    },
    {
      title: 'Self-Consistency（自洽多数表决）二项分布模型',
      kind: '数学定理/算法定义',
      formula:
        'P_SC(M) = Σ_{j = ⌊M/2⌋ + 1}^M C(M, j) p^j (1 − p)^{M − j}  (+ 0.5 · C(M, M/2) p^{M/2}(1−p)^{M/2} 若 M 为偶数)',
      summary:
        '在非零采样温度（如 T=0.7）下独立采样 M 条推理轨迹并对最终答案多数表决。当单路有效准确率 p > 0.5 且各路径误差具有独立性时，随 M 增大，多数表决正确率呈 S 型快速逼近 1；但当 T → 0 时多路采样坍缩为同一路径的重复克隆，有效样本数 M_eff 退化为 1。',
      assumptions: '各采样路径在答案空间上的出错模式近似独立，且单路期望准确率 p > 0.5；边际收益在 M > 11–21 后显著递减。',
      boundaries:
        '若模型对某类误导前提存在系统性共模偏误（即 p < 0.5），增加 M 反而会把错误答案投成更高置信度的“全票通过”；且成本随 M 线性放大。',
      citations: ['[Ext-CS-Standard]', '[Doc06-Yao2023, p.5 Table 1]'],
    },
    {
      title: '外挂计算器、Prompt 敏感性与不忠实推理实证边界',
      kind: '实证统计规律',
      summary:
        '接入外部 Python 计算器消除中间算术错位后，LaMDA GSM8K 从 14.3% 升至 17.8%；但同时实证表明 CoT 并非完全忠实（存在推理过程写错却蒙对结论的 Unfaithful CoT），且对示例顺序极度敏感（SST-2 上仅换序即从 54.3% 波动至 93.4%，Coin Flip 跨撰写者从 71.4% 波动至 99.6%）。',
      assumptions: '基于少样本提示工程（Few-shot CoT）及开放域/数学评测集的实证观察。',
      boundaries:
        '不可将模型生成的流畅推理文字视为经过形式逻辑验证的真值证明；高风险业务（如金融算账、代码执行）必须把精确计算与验证卸载给确定性外部工具。',
      citations: ['[Doc05-Wei2022, p.6, p.18, p.20, p.27-28]', '[Doc06-Yao2023, p.32]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-cot-ablation',
      prompt:
        '有人认为“思维链能提分只是因为让模型多吐了一些字，等于多算了几轮 Transformer 前向传播而已，跟写的文字内容没关系”。哪项实验直接驳倒了这种说法？',
      options: [
        '让模型在答案前输出等长度的省略号（Variable compute only），或者先给出答案再写解释，准确率均没有提升',
        '把模型参数量缩小到 1B，准确率依然翻倍',
        '把所有算式全部删掉，只留标点符号，准确率更高',
        '把温度调到 2.0，省略号就能变成正确答案',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '实证表明在约 10B 以下的小模型上，加 CoT 准确率普遍反而下降，而非翻倍。',
        2: '恰恰相反，消融证明必须用有意义的自然语言在答案前显式写清推理状态才有效。',
        3: '温度只控制采样随机性，不能把无意义的省略号变成有效逻辑草稿。',
      },
      intuitionExplanation:
        '真正起作用的不是“耗了多少字符”，而是在最终答案生成之前，模型把隐含的中间变量用自然语言显式写进了上下文，降低了下一步推导的跨度。',
    },
    {
      id: 'q2-small-model-emergence',
      prompt:
        '团队为了省钱，给本地部署的 7B 轻量级小模型也加上了长篇“请一步一步详细思考”的 CoT 提示词，结果发现数学正确率反而比直接回答还跌了 5%。这是为什么？',
      options: [
        'CoT 具有尺度涌现门槛（约 ≥ 10B–60B）：小模型写长推理链时极易语义跑偏并自洽圆谎，反而拉低了单步可靠率',
        '因为 7B 模型一次只能输出 5 个字，写不出思维链',
        '因为 7B 模型不支持标点符号',
        '只要把 7B 模型的 Self-Consistency 采样次数开到 100 次就一定能突破 95%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '7B 模型照样能写出几百字的流畅中文，问题在于写出来的长推理每步都带偏，导致后续步骤越推越歪。',
        2: '与标点符号无关，核心在于模型参数量跨越涌现门槛前无法稳定维持多步逻辑连贯性。',
        3: '如果小模型单路成功率本来就低于 50%，开 100 次多数投票只会把错误答案投成接近 100% 确定！',
      },
      intuitionExplanation:
        '草稿纸本身不会做题。只有具备一定基础推理能力（跨越 ~10B 涌现门槛）的模型，打草稿才帮忙；能力不够时越写草稿越把自己绕晕。',
    },
    {
      id: 'q3-self-consistency-t0',
      prompt:
        '一位工程师为追求稳定，将推理温度设为 T = 0（完全贪心），同时开启了 Self-Consistency M = 9 路多数表决，结果不仅账单涨了 9 倍，准确率却一分没涨。问题出在哪里？',
      options: [
        '在 T = 0 的确定性贪心解码下，9 次采样每次都会吐出完全一模一样的轨迹，有效投票数 M 坍缩成了 1',
        '因为多数表决在数学上只支持偶数（如 M = 8），不支持奇数',
        '因为 T = 0 时模型会拒绝生成思维链草稿',
        '因为 9 次投票需要 9 张不同的 GPU 卡才能算准',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '恰好相反，多数表决通常优先选奇数（如 5、7、9）以避免平票。',
        2: 'T = 0 时模型照样能输出一条完整 CoT 轨迹，只是 9 次输出一模一样，毫无多样性。',
        3: '硬件卡数不影响采样结果的数学等价性。',
      },
      intuitionExplanation:
        '如果 9 个评审员其实是从同一个模子印出来的克隆人，问 9 遍和问 1 遍结果毫无区别。Self-Consistency 必须配温和随机温度（如 T=0.6–0.7）才算真正多路径探索。',
    },
    {
      id: 'q4-unfaithful-and-tool',
      prompt:
        '大模型在写 CoT 解题时，经常出现“前半段文字逻辑全对，最后算 18.7 × 43.2 却算错”，或者“中间理由写反了却碰巧蒙对答案”。工程上该如何应对？',
      options: [
        '把精确四则运算与代码校验外包给确定性外部工具（如 Python 计算器/沙盒），且不可把流畅的 CoT 解释直接当作事实保证',
        '强迫模型用中文大写数字算乘法，就能 100% 消除算术误差',
        '禁止模型写任何推理过程，全部恢复直接盲猜',
        '只保留“看起来最顺眼”的解释文本，跳过最终答案核验',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '改变数字写法依然要靠神经网络近似预测下一个 token，无法根治大数乘除误差。',
        2: '退回直接盲猜会让多步复杂任务的准确率直接断崖下跌。',
        3: '论文已实证存在“不忠实思维链（Unfaithful CoT）”，顺眼流畅的推理文字不等于可靠真相。',
      },
      intuitionExplanation:
        '让语言模型擅长做的“题意拆解”归它自己，把最容易手滑的“精确算术”交给 Python 计算器——各司其职才是最省钱最稳的组合。',
    },
  ],
};
