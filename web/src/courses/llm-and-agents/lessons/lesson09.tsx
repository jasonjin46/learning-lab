import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09ReactStateMachine } from '../components/Sim09ReactStateMachine';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-react-guardrails-loop',
  number: 9,
  shortTitle: 'ReAct 与 Agent 状态机',
  title: '第 9 课：ReAct 状态机与 ACI 防呆工程——如何管住自主 Agent',
  tagline:
    '纯推理容易闭门编造，纯行动容易陷入死循环——把语言思考与环境观察编织进有界状态机，才能让自主 Agent 可控落地。',
  estimatedMinutes: 15,
  coreTakeaway:
    'ReAct 将内部语言思考与外部工具观察交错编织，把多跳问答幻觉压至近零；生产级 Agent 必须配备 Schema 校验、重复动作熔断、有界 maxSteps 与 Poka-yoke 防呆接口。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 扩展行动空间：ReAct 闭环的运行机制</h2>
        <p>
          纯思维链（CoT）无法感知外部世界，前提一旦缺失便只能靠参数记忆自圆其说。<strong>ReAct</strong> 将推理与行动合为同一条交错轨迹：内部以 <code>Thought</code> 推演计划而不产生环境副作用，外部经 <code>Action → Observation</code> 调用工具并接收客观反馈，使每一步推理都能被真实环境校准。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              纯 CoT（闭门推演）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              逻辑连贯但无法核实实时事实；在多跳问答 HotpotQA 的失败归因中，<strong>56% 源于幻觉编造</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              纯 Act（无反思执行）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              只输出指令而不显式维护子目标与异常诊断，遇阻时极易机械重复同一无效调用。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              ReAct（思考 + 查证）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              借助外部 Observation 锚定事实，将 HotpotQA 幻觉压至 <strong>0%</strong>，同时用 Thought 动态调整下一步策略。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：ReAct 轨迹回放与死循环熔断</h2>
        <p>
          工具只返回模糊报错时，贪心解码的 Agent 为何会锁死循环？哪些接口与状态机护栏能真正止损？
        </p>
        <Sim09ReactStateMachine />
      </section>

      <section className="lesson-section">
        <h2>3. 生产级护栏：ACI 防呆接口与有界状态机</h2>
        <p>
          调试 Agent 时，投入在工具接口 <strong>ACI（Agent-Computer Interface）</strong> 上的回报往往远高于反复微调 System Prompt。Anthropic 工程实践总结了两条核心原则：
        </p>
        <ul>
          <li>
            <strong>消除格式税：</strong>自回归模型逐词从左向右生成、无法回改已输出数字，要求它提前心算 <code>diff</code> 行号或在 JSON 字符串中转义多层引号会显著拉高出错率。
          </li>
          <li>
            <strong>Poka-yoke（防呆设计）：</strong>Anthropic 在 2024 年 SWE-bench 中将工具参数改为<strong>强制绝对路径</strong>后，因 <code>cd</code> 切换目录引发的相对路径错误直接归零；同时应在校验失败时返回清晰修复建议，取代模糊的 <code>&quot;Nothing happens.&quot;</code>。
          </li>
        </ul>

        <CalloutBox kind="case" title="实证案例：2023 年 Yao 等人 ReAct 步数长尾断崖">
          <p>
            在虚拟环境 ALFWorld 上，ReAct 仅凭 1–2 个文本示例便取得 <strong>71%</strong> 成功率，击败用 10 万条轨迹训练的强化学习模型 BUTLER（37%）。
          </p>
          <p>
            但轨迹长度统计揭示了陡峭的长尾断崖：HotpotQA 超过 7 步才成功的仅占 <strong>0.84%</strong>，FEVER 超过 5 步的仅占 <strong>1.33%</strong>。一旦陷入长步重试，绝大多数轨迹已锁死循环，必须设硬性 <code>maxSteps</code> 上限与重复动作熔断器。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="落地边界：检索僵化与最小权限隔离">
          <ul>
            <li>
              <strong>检索卡壳代价：</strong>若工具返回噪声过多或未命中关键词，ReAct 易在检索环节反复打转，占 HotpotQA 失败案例的 23%；与自一致性思维链 <code>CoT-SC</code> 混合回退可将精确匹配率推至 <code>35.1</code>。
            </li>
            <li>
              <strong>沙盒与人工审批：</strong>任何有界状态机都不可替代沙盒隔离；对删库、发邮件、资金划转等不可逆副作用，必须强制引入人工审批检查点。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'ReAct 扩展行动空间状态机定义',
      kind: '数学定理/算法定义',
      formula: 'A_hat = A ∪ L （A 为外部可执行动作空间，L 为内部自然语言推理思考空间）；上下文轨迹 c_t = (o_1, a_1, ..., o_t)',
      summary:
        'ReAct 将智能体的行动空间扩展为外部物理/工具动作与内部语言思考的并集：当 a_t ∈ L（Thought）时，不改变外部环境状态，仅更新内部上下文推演计划与异常诊断；当 a_t ∈ A（Action）时，向外部环境发起调用并接收客观 Observation，将幻觉率从纯 CoT 的 56% 降至 0%（HotpotQA 失败归因分析）。',
      assumptions: '外部工具环境能返回确定性的 Observation（或可解析报错），且底座模型具备按格式交错生成 Thought 与 Action 的指令遵循能力。',
      boundaries:
        '在 ALFWorld 等需要连续试错的环境中，一旦出现模糊返回值（如 "Nothing happens."）叠加确定性贪心解码，条件概率分布会高度锁定同一错误动作并诱发无限重复死循环。',
      citations: ['[Doc06-Yao2023, p.2-8, p.28-30]'],
    },
    {
      title: '步数长尾衰减律与有界状态机熔断依据',
      kind: '实证统计规律',
      formula: 'HotpotQA (> 7 步成功占比) = 0.84%；FEVER (> 5 步成功占比) = 1.33%',
      summary:
        'Yao 等人在多跳问答与事实验证任务中的轨迹长度统计证明，有效求解几乎全部集中在 5–7 步以内；超过阈值的长轨迹极少能靠“继续瞎试”成功，因此工程上应强制设置 maxSteps 上限与连续重复动作熔断器（Circuit Breaker）。',
      assumptions: '单步工具延迟较高且推理 Token 预算有限的多步检索/代码修复任务。',
      boundaries:
        '对于开放式长周期研究或大型仓库全量重构等正当多步场景，需要改用第 10 课介绍的“外部持久化笔记 / Sub-agent 分治”而非把单一循环硬拖到上百步。',
      citations: ['[Doc06-Yao2023, p.5 Fn.3, p.6 Fn.4]'],
    },
    {
      title: 'ACI（Agent-Computer Interface）防呆与零格式税准则',
      kind: '工程调参经验法则',
      summary:
        '比照人机交互（HCI），面向大模型设计的工具接口必须遵循 Poka-yoke（防呆）原则：强制绝对路径消灭工作目录漂移，避免要求从左到右自回归生成的模型手算 diff 行号或转义复杂 JSON 内嵌代码，并用清晰的错误修正提示替代静默或模糊报错。',
      assumptions: '调用工具的主体为自回归 Token 生成器，对位置计数与深层嵌套转义天然脆弱。',
      boundaries:
        'Poka-yoke 无法替代生产沙盒隔离与权限最小化原则；对具有不可逆副作用的动作（如删库、发邮件、资金划转）仍须保留显式人工审批检查点。',
      citations: ['[Doc08-AnthropicAgents2024, L147-L222]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-react-vs-cot-hallucination',
      prompt:
        '在需要实时核查多条事实的复杂问答（如 HotpotQA）中，为什么纯 CoT 容易自信地编造不存在的事实（失败案例中 56% 是幻觉），而 ReAct 能把幻觉几乎压到 0%？',
      options: [
        'ReAct 通过 Action 调用真实检索/环境工具，把每步推理锚定在客观返回的 Observation 事实上，阻止了闭门空想的误差滚雪球',
        '因为 ReAct 会自动把大模型参数量放大 10 倍',
        '因为 ReAct 禁止模型输出任何汉字和英文推理过程',
        '因为 ReAct 在运行前把互联网所有网页都硬编码进了模型权重里',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'ReAct 使用完全相同底座参数的模型，差异在于扩展了“思考 + 行动 + 观察”闭环。',
        2: 'ReAct 保留并利用了 Thought（自然语言思考）来规划与反思，只是不让它脱离现实独立编造。',
        3: '模型权重是冻结的，外部世界信息是在运行时通过工具动态查询带入 Observation 的。',
      },
      intuitionExplanation:
        '纯 CoT 缺乏外部事实校准，单步前提偏差会在后续推理中持续滚雪球；ReAct 借助实时 Observation 将推理重新锚定在客观结果上。',
    },
    {
      id: 'q2-react-infinite-loop',
      prompt:
        '某编码 Agent 运行在 T = 0（贪心解码）下，传入错误相对路径后工具只返回 "Nothing happens."。接下来最可能发生什么？',
      options: [
        '由于输入上下文几乎没提供纠错线索，贪心解码会连续十几次吐出完全一模一样的错误调用，陷入死循环直到耗尽步数与预算',
        '模型在第 2 步会自动重新训练自己的神经网络并改正路径',
        '因为温度是 0，模型会在第 2 步随机猜一个全新的路径',
        '工具返回 "Nothing happens." 会让模型自动停止扣费并保存完美代码',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '推理期模型权重冻结，不会自我重训。',
        2: 'T = 0 为确定性 argmax 解码，缺乏明确纠错反馈时，下一步仍会输出同一最高概率错误动作。',
        3: '缺少熔断器时，Agent 会持续重试直至触发超时或预算耗尽。',
      },
      intuitionExplanation:
        '模糊反馈叠加确定性贪心解码会锁定同一错误动作的条件概率。唯有引入明确报错提示与重复动作熔断器，才能打破死循环。',
    },
    {
      id: 'q3-aci-poka-yoke',
      prompt:
        'Anthropic 在打造 SWE-bench 编程 Agent 时指出工具接口设计至关重要。以下哪项符合 Poka-yoke（防呆）ACI 设计原则？',
      options: [
        '将文件路径参数强制设为绝对路径、允许整块函数替换（避免提前手算 diff 行号），并在参数校验失败时返回清晰修改建议',
        '要求模型在提交代码前自己心算 diff 补丁的精确起始/结束行号，并手动转义 JSON 字符串里的所有引号',
        '给模型提供 40 个功能高度重叠的相似命令，让模型自己猜用哪个',
        '所有工具出错时统一只返回空字符串 "" 或 "Error"，节省 Token',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '要求自回归模型提前计算行号与多层引号转义，会带来极高的格式错误率。',
        2: '功能重叠的冗余工具会挤占注意力预算并造成调用混乱，工具集应遵循最小正交原则。',
        3: '省去清晰报错信息却诱发十余步死循环，得不偿失。',
      },
      intuitionExplanation:
        '防呆接口从协议层消灭工作目录漂移与繁琐转义等低级失误，让模型的注意力预算集中在核心业务逻辑上。',
    },
    {
      id: 'q4-max-steps-cutoff',
      prompt:
        '上线知识库多跳问答 Agent 时，有人提议将 maxSteps 设为 100 步以便“多试几次”。结合 Yao 等人的实证统计，为何这是糟糕的设计？',
      options: [
        '实证显示多跳问答超过 7 步才成功的比例不足 1%（仅 ~0.84%）；把上限放到 100 步几乎救不回失败任务，只会把偶尔跑飞变成百倍 Token 账单',
        '因为大模型绝对不可能连续思考超过 7 句话',
        '因为把 maxSteps 设成 100 会导致第 1 步成功率立刻降为 0%',
        '因为超过 7 步后系统会自动把模型切换到纯文本模式',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '模型技术上可跑满 100 步，但卡住后的绝大部分轨迹都在原地兜圈，成功概率极低。',
        2: 'maxSteps 不影响初始推理质量，它约束的是异常路径的最大预算损失。',
        3: '步数上限仅控制循环中止条件，不会自动切换模型模式。',
      },
      intuitionExplanation:
        '有效求解高度集中在前 5–7 步；设定严格的步数上限与熔断阈值，能在几乎不损失成功率的前提下封住异常成本敞口。',
    },
  ],
};
