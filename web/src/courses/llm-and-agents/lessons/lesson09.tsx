import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09ReactStateMachine } from '../components/Sim09ReactStateMachine';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-react-guardrails-loop',
  number: 9,
  shortTitle: 'ReAct 与 Agent 状态机',
  title: '第 9 课：给 AI 装上“手脚”与“刹车片”——ReAct 循环与 ACI 防呆工程',
  tagline:
    '只有推理（CoT）会关在屋里编故事；只有行动（Act）会撞南墙死循环。看懂 Thought-Action-Observation 状态机与 Anthropic 防呆工具设计。',
  estimatedMinutes: 15,
  coreTakeaway:
    'ReAct 把语言空间“思考（Thought）”和外部环境“行动-观察（Action-Observation）”交错编织，将幻觉率压低至近乎为零；但裸奔的 ReAct 在模糊工具返回值（如 "Nothing happens."）与贪心解码下极易陷入重复死循环烧光预算。生产级 Agent 必须配备四重护栏：严格 Schema 校验、重复动作熔断器、有界 maxSteps 上限，以及 Poka-yoke（防呆）ACI 工具接口。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从“空想家”到“做中学”：ReAct 闭环的本质</h2>
        <p>
          上一课的思维链（CoT）像一位坐在闭门考场里的思考者：没有联网、没有代码运行器，一旦碰上没背过的实时事实或写错一个前提，只能靠脑补自圆其说，产生高置信度幻觉。
        </p>
        <p>
          <strong>ReAct（Reasoning + Acting）</strong>做了一件极简洁又极强大的事：把<strong>内部思考（Thought，无环境副作用）</strong>和<strong>外部行动与真实反馈（Action → Observation）</strong>交替编织进同一个上下文轨迹里。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              纯 CoT（闭门空想）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              逻辑连贯，但无法感知外部实时变化。在需要多跳查证的 HotpotQA 失败案例中，<strong>56% 源于幻觉编造</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              纯 Act（无脑乱撞）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              只吐工具指令不写思考，缺少子目标分解与异常处理意识，卡住时只能机械重复同一个无效动作。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              ReAct（思考 + 查证）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              每步靠真实 Observation 锚定现实（HotpotQA 幻觉降至 <strong>0%</strong>），同时用 Thought 实时修正下一步检索方向。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：单步回放 ReAct 轨迹，拆解“死循环惨案”</h2>
        <p>
          下面的沙盒完整模拟了一位编码 Agent 修复 <code>/repo/src/billing/tax.ts</code> 税率 Bug 的全过程。你可以点击「从第 1 步播放」或「单步前进」，亲眼对比两种结局：
        </p>
        <ol>
          <li>
            <strong>默认裸奔态（鬼打墙）：</strong>没有护栏时，工具对错误相对路径只返回一句模糊的 <code>"Nothing happens."</code>，贪心解码下 Agent 原地重复同一句指令 15 次直到烧光预算。
          </li>
          <li>
            <strong>只加熔断器（及时止损）：</strong>点预设「只加熔断器（及时止损）」（或同时打开「Schema 严格参数校验」与「重复动作熔断器」），系统能在第 2~3 步揪出重复错误安全中止，防止账单失控。
          </li>
          <li>
            <strong>装齐防呆接口 + 反思通关：</strong>启用 <strong>Poka-yoke ACI</strong>（日本工业管理术语“防呆设计”，点击「Poka-yoke 防呆接口 (强制绝对路径)」并打开「报错后反思切换路径」），同时将 <code>maxSteps</code> 压到 <code>4–7</code>，4 步零报错通关！
          </li>
        </ol>

        <Sim09ReactStateMachine />
      </section>

      <section className="lesson-section">
        <h2>3. 决定 Agent 能不能上生产线的秘密：ACI 防呆与状态机护栏</h2>
        <p>
          很多团队调试 Agent 时，把 90% 的时间花在反复改写 System Prompt 里“请你一定要仔细思考”，却忽略了大模型真正交互的对象是<strong>工具接口本身（ACI，Agent-Computer Interface）</strong>。
        </p>
        <p>
          Anthropic 工程团队总结了一句反直觉经验：优化工具的定义、参数校验和报错提示所花的精力，比微调总 Prompt 回报高得多。记住两条铁律：
        </p>
        <ul>
          <li>
            <strong>消除“格式税”：</strong>自回归模型是从左到右吐字的，让它提前数出代码 <code>diff</code> 的精确行号，或者把几百行代码塞进需要层层转义双引号的 JSON 字符串里，等于故意逼它出错。
          </li>
          <li>
            <strong>用结构化参数做 Poka-yoke（物理防呆）：</strong>把容易踩坑的相对路径直接改成强制绝对路径，并在出错时返回明确可执行的修复提示（而非冷冰冰的 <code>"Nothing happens."</code>）。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史与工程案例：2022–2024 年 ReAct 死循环 vs Anthropic ACI 实战">
          <p>
            <strong>以少胜多（2022–2023 年 Yao 等人）：</strong>在虚拟家居环境 ALFWorld 上，ReAct 仅凭 1–2 个文本示例就取得 <strong>71%</strong> 成功率，击败用 10 万条专家轨迹训练的强化学习模型 BUTLER（37%）。
          </p>
          <p>
            <strong>幻觉清零：</strong>在多跳问答 HotpotQA 的失败案例归因中，ReAct 把幻觉占比从纯 CoT 的 56% 压到 <strong>0%</strong>。
          </p>
          <p>
            <strong>长步数收益断崖（为何 maxSteps 必须封顶）：</strong>Yao 等人统计显示，HotpotQA 超过 7 步才成功的比例仅有 <strong>0.84%</strong>，FEVER 超过 5 步才成功的仅有 <strong>1.33%</strong>——一旦跑飞超过 7 步还在重试，99% 已经陷入死循环，不如立刻熔断！
          </p>
          <p>
            <strong>Anthropic SWE-bench 防呆改造（2024 年）：</strong>在真实 GitHub 代码修复评测集 SWE-bench 上，早期编程 Agent 总是在 <code>cd</code> 切换目录后弄混相对路径导致修改失败。工程团队把工具文件路径参数改为<strong>强制绝对路径</strong>后，该类路径错误直接<strong>彻底清零</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反直觉避坑：为什么 ReAct 的强事实锚定也有代价？">
          <ul>
            <li>
              <strong>死板依赖搜索词：</strong>如果环境或搜索引擎返回的 Observation 质量差、或没有命中正确关键词，ReAct 容易在检索环节原地兜圈（占失败率的 23%），此时不如结合混合模式（先 ReAct 查证，卡住时回退到 CoT-SC 推理，HotpotQA 可达 <code>35.1 EM 精确匹配分</code>）。
            </li>
            <li>
              <strong>绝不能让 Agent 无上限自主运行：</strong>生产环境中必须给每类任务设定硬性步数上限（Max Steps）、单次工具超时和重复动作熔断器，不可在没有沙盒隔离的机器上赋予不可逆删除/转账权限。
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
        '在需要实时核查多条事实的复杂问答（如 HotpotQA）中，为什么纯 CoT 容易一本正经地胡说八道（失败案例中 56% 是幻觉），而 ReAct 能把幻觉几乎压到 0%？',
      options: [
        'ReAct 通过 Action 调用真实检索/环境工具，把每步推理锚定在客观返回的 Observation 事实上，阻止了闭门空想的误差滚雪球',
        '因为 ReAct 会自动把大模型参数量放大 10 倍',
        '因为 ReAct 禁止模型输出任何汉字和英文推理过程',
        '因为 ReAct 在运行前把互联网所有网页都硬编码进了模型权重里',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'ReAct 使用完全相同底座参数的模型，差异在于扩展了“思考 + 行动 + 观察”闭环。',
        2: 'ReAct 恰恰保留并利用了 Thought（自然语言思考）来规划与反思，只是不让它脱离现实独立编造。',
        3: '模型权重是冻结的，外部世界信息是在运行时通过工具动态查询带入 Observation 的。',
      },
      intuitionExplanation:
        '纯 CoT 像在没有参考书的房间里闭眼默写；ReAct 则允许你一边列提纲（Thought）、一边翻档案柜核对数据（Action → Observation），随时纠正脑补偏差。',
    },
    {
      id: 'q2-react-infinite-loop',
      prompt:
        '某编码 Agent 跑在 T = 0（贪心解码）下，试图修改文件却传错了相对路径，工具只冷冰冰返回 "Nothing happens."。接下来最可能发生什么现象？',
      options: [
        '由于输入上下文几乎没提供纠错线索，贪心解码会连续十几次吐出完全一模一样的错误调用，陷入死循环直到耗尽步数与预算',
        '模型在第 2 步会自动重新训练自己的神经网络并改正路径',
        '因为温度是 0，模型会在第 2 步随机猜一个全新的路径',
        '工具返回 "Nothing happens." 会让模型自动停止扣费并保存完美代码',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '推理期模型权重冻结，不会自我重训。',
        2: 'T = 0 是完全确定性的 argmax 解码，只要前缀几乎相同、没有明确错误提示，下一步依然选概率最高的同一个错误动作。',
        3: '没有熔断器时，Agent 会继续发起下一轮请求直到达到系统超时或预算枯竭。',
      },
      intuitionExplanation:
        '如果导航软件只说“没动静”，蒙着眼的司机只会一遍遍按同一个方向盘。必须配合重复动作熔断器和明确报错信息，才能打破条件概率锁定。',
    },
    {
      id: 'q3-aci-poka-yoke',
      prompt:
        'Anthropic 在打造 SWE-bench 编程 Agent 时发现，给模型设计工具比反复修改整体 Prompt 更重要。以下哪项属于合格的 Poka-yoke（防呆）ACI 工具设计？',
      options: [
        '将文件路径参数强制设为绝对路径、允许整块函数替换（避免提前手算 diff 行号），并在参数校验失败时返回清晰修改建议',
        '要求模型在提交代码前自己心算 diff 补丁的精确起始/结束行号，并手动转义 JSON 字符串里的所有引号',
        '给模型提供 40 个功能高度重叠的相似命令，让模型自己猜用哪个',
        '所有工具出错时统一只返回空字符串 "" 或 "Error"，节省 Token',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '让从左到右自回归吐字的模型提前数行号和多层转义引号，是最典型的“高格式税”反面教材。',
        2: '工具过多过杂会挤占注意力预算并引发选择混乱，工具集应遵循最小正交原则。',
        3: '省几个报错 Token 却把 Agent 逼进 15 步死循环，是捡了芝麻丢了西瓜。',
      },
      intuitionExplanation:
        '好工具就像防呆 USB-C 接口——怎么插都不会插反。用绝对路径和清晰报错替模型挡掉低级机械失误，它才能把注意力留给真正的业务逻辑。',
    },
    {
      id: 'q4-max-steps-cutoff',
      prompt:
        '上线一个知识库多跳问答 Agent 时，产品经理提议“把 maxSteps 设成 100 步，反正多试几次总会撞对”。根据 Yao 等人的实证统计，为什么这往往是个糟糕的主意？',
      options: [
        '实证显示多跳问答超过 7 步才成功的比例不足 1%（仅 ~0.84%）；把上限放到 100 步几乎救不回失败任务，只会把偶尔跑飞变成百倍 Token 账单',
        '因为大模型绝对不可能连续思考超过 7 句话',
        '因为把 maxSteps 设成 100 会导致第 1 步成功率立刻降为 0%',
        '因为超过 7 步后系统会自动把模型切换到纯文本模式',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '模型技术上能跑完 100 步，但卡住之后的绝大多数步数都在原地打转或越走越偏，成功概率微乎其微。',
        2: 'maxSteps 不会影响第 1 步的推理质量，它决定的是失败路径能烧掉多少冤枉钱。',
        3: '这是平台配置的预算上限问题，并不会自动关闭工具调用权限。',
      },
      intuitionExplanation:
        '给 Agent 设步数上限就像给股票设止损线：绝大多数好解法在前几步就走通了，留着无限步数只会放任异常单边烧光预算。',
    },
  ],
};
