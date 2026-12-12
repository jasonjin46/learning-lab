import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig08CotTestTime } from '../components/Fig08CotTestTime';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-cot-self-consistency-budget',
  number: 8,
  shortTitle: '思维链与推理期算力',
  title: '第 8 课：推理期算力的数学——思维链涌现与 Self-Consistency',
  tagline:
    '为何要求模型先输出中间推导就能让准确率从 17.9% 跃升至 56.9%，而小模型却会反降？用概率连乘与二项分布核算 Test-Time Compute。',
  estimatedMinutes: 15,
  coreTakeaway:
    '直接跳答多步难题时准确率按 p^k 指数塌缩；跨越约 10B 涌现门槛后，Chain-of-Thought 通过显式外化中间状态提升单步可靠性，配合非零温度下的多路多数表决形成推理期算力杠杆。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 自回归误差连乘：为何单步直答撑不住多步难题？</h2>
        <p>
          自回归模型每输出一个 Token 仅执行一次前向传播。若要求模型读完 6 步算术题后立即吐出最终答案，所有中间逻辑都被迫压缩在单次前向计算内——假设每隐含一步的可靠率为 <code>75%</code>，连跨 6 步的联合成功率便衰减至 <code>0.75^6 ≈ 17.8%</code>。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              直接跳答（Standard Prompting）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              跳过中间状态直接预测结论，步骤数 <code>k</code> 越长，隐式状态跳变导致的错误率上升越剧烈。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              思维链（Chain-of-Thought, CoT）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              将中间推理以自然语言落盘到上下文中，把高难度的长跳拆解为高可靠性的局部状态转移。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              自洽投票（Self-Consistency）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              在适度温度下独立采样 <code>M</code> 条推理轨迹做多数表决——当单路准确率 <code>p &gt; 50%</code> 且误差近独立时，群体正确率呈 S 型攀升。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 范式与涌现图解：思维链推理结构与参数规模门槛</h2>
        <p>
          以下两张图对照直接跳答、思维链草稿本与自洽性多数表决三种推理结构，并呈现 Wei 等人（2022）跨过百亿参数门槛后的涌现跃升。
        </p>
        <Fig08CotTestTime />
      </section>

      <section className="lesson-section">
        <h2>3. 消融铁证、实证跃迁与不忠实推理边界</h2>
        <p>
          <strong>Test-Time Compute</strong> 指在推理阶段投入额外计算量换取更高精度。但 CoT 提分并非源于“多耗了几个 Token 算力”——2022 年 Google 团队的三组消融实验排除了这一假设：
        </p>
        <ul>
          <li>
            <strong>等长省略号无效（Variable compute only）：</strong>答案前输出等长点号 <code>......</code>，准确率原地踏步。
          </li>
          <li>
            <strong>先答后解释无效（Reasoning after answer）：</strong>自回归严格从左到右，先吐答案再补理由无法修正已生成的结论。
          </li>
          <li>
            <strong>纯算式不如自然语言（Equation only）：</strong>省略文字拆解只写算式时，复杂文字题的提分微乎其微。
          </li>
        </ul>

        <CalloutBox kind="case" title="实证案例：2022–2023 年 GSM8K 与 HotpotQA 的推理期算力跃迁">
          <p>
            <strong>少样本 CoT（2022 年 Wei 等人）：</strong>权重零修改，仅提供 8 条带自然语言步骤的示例，PaLM 540B 在 GSM8K 上即从 <strong>17.9%</strong> 跃至 <strong>56.9%</strong>（Codex 达 <strong>63.1%</strong>），在 MultiArith 上从 <strong>42.2%</strong> 升至 <strong>94.7%</strong>。将生成的算式交由外部 Python 计算器执行，LaMDA 在 GSM8K 上进一步从 14.3% 提至 <strong>17.8%</strong>。
          </p>
          <p>
            <strong>Self-Consistency 多路投票（2023 年）：</strong>在多跳问答 HotpotQA 上，采用 <code>T = 0.7</code> 独立采样 <code>M = 21</code> 条 CoT 轨迹并多数表决，将 PaLM 540B 从单路贪心的 <strong>29.4%</strong> 推升至 <strong>33.4%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="核心边界：涌现门槛、不忠实思维链与示例敏感性">
          <ul>
            <li>
              <strong>尺度门槛与简单题退化：</strong>约 <code>10B</code> 以下小模型展开长推理极易语义漂移，反而劣于直接作答；单步算术题（SingleOp）加 CoT 亦无收益。
            </li>
            <li>
              <strong>不忠实思维链（Unfaithful CoT）：</strong>约 54% 的 CoT 错题源于语义理解断裂，甚至存在过程写错却蒙对答案的现象——流畅的推导文本不等于严格证明。
            </li>
            <li>
              <strong>Prompt 脆弱性：</strong>仅调换少样本示例顺序，准确率即可在 54% 至 93% 间剧烈波动，高风险数值与逻辑检验必须外包给确定性工具。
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
        1: '实证表明在约 10B 以下小模型上，引入 CoT 后准确率普遍持平或下降。',
        2: '消融证明必须在答案前用有意义的自然语言显式写出中间状态才有效。',
        3: '采样温度无法将无意义的占位符转化为有效的逻辑状态。',
      },
      intuitionExplanation:
        '提分机制在于于最终结论生成之前，将隐含的中间变量显式写入上下文，降低了后续局部条件预测的跨度。',
    },
    {
      id: 'q2-small-model-emergence',
      prompt:
        '团队为本地部署的 7B 轻量级模型加上长篇“请一步一步详细思考”的 CoT 提示后，数学正确率反而比直接回答跌了 5%。原因是什么？',
      options: [
        'CoT 具有尺度涌现门槛（约 ≥ 10B–60B）：小模型写长推理链时极易语义跑偏并自洽圆谎，反而拉低了单步可靠率',
        '因为 7B 模型一次只能输出 5 个字，写不出思维链',
        '因为 7B 模型不支持标点符号',
        '只要把 7B 模型的 Self-Consistency 采样次数开到 100 次就一定能突破 95%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '7B 模型可以输出流畅长文，但中间步骤频繁漂移，使后续推导持续偏离正确答案。',
        2: '与标点无关，症结在于模型规模未跨过多步逻辑连贯的涌现门槛。',
        3: '若单路准确率本就低于 50%，扩大投票次数只会把错误答案以更高置信度投成多数。',
      },
      intuitionExplanation:
        '只有跨过约 10B+ 涌现门槛、具备足够单步逻辑可靠率的模型，显式展开中间步骤才能带来净收益；否则长链条只会放大误差累积。',
    },
    {
      id: 'q3-self-consistency-t0',
      prompt:
        '工程师将温度设为 T = 0（确定性贪心）并开启 Self-Consistency M = 9 路多数表决，账单增至 9 倍，准确率却毫无变化。问题出在哪里？',
      options: [
        '在 T = 0 的确定性贪心解码下，9 次采样每次都会吐出完全一模一样的轨迹，有效投票数 M 坍缩成了 1',
        '因为多数表决在数学上只支持偶数（如 M = 8），不支持奇数',
        '因为 T = 0 时模型会拒绝生成思维链草稿',
        '因为 9 次投票需要 9 张不同的 GPU 卡才能算准',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '多数表决恰恰偏好奇数次采样以避免平票。',
        2: 'T = 0 仍能完整生成思维链，只是 9 次采样轨迹完全相同，毫无多样性。',
        3: 'GPU 卡数不影响采样分布的数学结果。',
      },
      intuitionExplanation:
        '二项多数表决生效的前提是各条推理路径具备统计独立性。T = 0 使全部采样坍缩为同一路径的重复副本，必须配合温和温度（如 T = 0.6–0.7）。',
    },
    {
      id: 'q4-unfaithful-and-tool',
      prompt:
        '大模型写 CoT 解题时，常出现“文字拆解全对，最后算 18.7 × 43.2 却出错”或“中间理由写反却碰巧答对”。工程上应如何应对？',
      options: [
        '把精确四则运算与代码校验外包给确定性外部工具（如 Python 计算器/沙盒），且不可把流畅的 CoT 解释直接当作事实保证',
        '强迫模型用中文大写数字算乘法，就能 100% 消除算术误差',
        '禁止模型写任何推理过程，全部恢复直接盲猜',
        '只保留“看起来最顺眼”的解释文本，跳过最终答案核验',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '改变数字写法依然是概率预测下一个 Token，无法消除大数计算误差。',
        2: '退回直接作答会让多步推理准确率断崖下跌。',
        3: '实证表明存在不忠实思维链（Unfaithful CoT），语言流畅不等于推理可靠。',
      },
      intuitionExplanation:
        '由语言模型负责题意拆解与规划，由确定性计算器或代码沙盒负责精确算术与校验，才能兼顾推理灵活性与计算准确性。',
    },
  ],
};
