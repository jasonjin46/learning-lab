import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10ContextEval } from '../components/Fig10ContextEval';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-context-engineering-eval',
  number: 10,
  shortTitle: '上下文工程与 Eval',
  title: '第 10 课：Context Engineering、架构克制与 Eval 评测纪律',
  tagline:
    '放弃无意义的“多角色群聊智能体”：按复杂度阶梯选定最简 Workflow，管住有限注意力预算，并用独立留出集检验真实泛化。',
  estimatedMinutes: 16,
  coreTakeaway:
    '生产级 AI 系统的成败取决于两项纪律：一是克制选型（可预测流程优先用 Workflow，仅在脏探索隔离时引入 Sub-agent）；二是最小高信噪比上下文工程与防过拟合的留出集 Eval。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. Context Engineering 与架构复杂度阶梯</h2>
        <p>
          一旦系统接入检索、工具与多轮历史，决定能力上限的不再是单句提示词措辞，而是 <strong>Context Engineering（上下文工程）</strong>——在每步推理前，用最小的高信噪比 Token 集合填满有限注意力预算。面向架构选型，Anthropic 生产复盘确立了清晰阶梯：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              1. 预定义 Workflows（首选）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              步骤可预先编排的任务，优先使用 <strong>Prompt Chaining（链式关卡）、Routing（分级路由）、Parallelization（并行汇总）</strong>——低成本、可观测、易排错。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              2. Sub-agent 上下文隔离（进阶）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              深度探索会产生数万 Token 原始日志时，派子代理在独立窗口内消化噪声，仅向主代理回传 <strong>1,000–2,000 tokens</strong> 浓缩结论。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              3. 多角色群聊陷阱（慎用）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              无隔离需求却让多个拟人角色互相传话，往往不带来任何精度增益，只会成倍放大延迟、Token 费用与级联错误。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 架构与闭环图解：克制选型阶梯与长程上下文卫生机制</h2>
        <p>
          以下两张图依次展开 Anthropic 推荐的四级架构克制阶梯，以及围绕有限注意力预算构建的压缩、外置笔记、子代理隔离与 Eval 门禁闭环。
        </p>
        <Fig10ContextEval />
      </section>

      <section className="lesson-section">
        <h2>3. 长周期抗污染策略与 Eval 四大失真边界</h2>
        <p>
          长周期 Agent 跨数百步运行必然触及窗口上限，生产中主要依靠三种抗污染机制保持信噪比：
        </p>
        <ul>
          <li>
            <strong>Compaction（无痛压缩）：</strong>优先清除过时的巨型工具原始返回（Tool Result Clearing），摘要压缩遵循<strong>先保 Recall（不漏关键边界），再提 Precision（精炼措辞）</strong>。
          </li>
          <li>
            <strong>Structured Note-taking（外部持久化笔记）：</strong>将阶段目标与待办落盘至外部文件（如 <code>NOTES.md</code>），按需读回以释放主窗口。
          </li>
          <li>
            <strong>Just-in-Time 按需加载：</strong>窗口内仅保留轻量路径索引，需要时通过 <code>glob / grep</code> 实时拉取代码片段，避开离线索引过期。
          </li>
        </ul>

        <CalloutBox kind="case" title="实证案例：2024–2025 年 Anthropic 生产复盘与 2023 年 EM 误杀审计">
          <p>
            <strong>极简架构胜出（2024–2025 年 Anthropic）：</strong>调研数十家企业级团队后，Anthropic 发现最成功的生产系统几乎都避免重型黑盒 Agent 框架——过度封装会遮蔽真实上下文，阻碍排错。在深度研究与长周期游戏任务中，团队仅借助外部 <code>NOTES.md</code> 与仅回传 <strong>1,000–2,000 tokens</strong> 摘要的 Sub-agent，便能跨数千步稳定追踪目标。
          </p>
          <p>
            <strong>Exact Match 误杀近三成（2023 年 Yao 等人）：</strong>HotpotQA 人工复核显示，近 <strong>28%–29%</strong> 被死板字面匹配判错的回答其实语义完全正确（如 <code>&quot;1990s&quot;</code> 与 <code>&quot;the 1990s&quot;</code>），因此生产 Eval 必须引入语义裁判或结构化单测。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="Eval 纪律：必须警惕的四类评测失真">
          <ul>
            <li>
              <strong>代理指标脱节：</strong>Label Smoothing 恶化困惑度（PPL）却提升翻译 BLEU，不可仅凭低 PPL 判定上线合格。
            </li>
            <li>
              <strong>合成满分幻觉：</strong>NIAH 100% 满分会掩盖多文档逻辑推理的 U 型退化。
            </li>
            <li>
              <strong>开发集 Prompt 过拟合：</strong>针对少量开发题反复堆砌硬编码补丁，开发集可达 98%，但独立留出集（Held-out）往往大幅下跌。
            </li>
            <li>
              <strong>混淆 pass@1 与 pass@k：</strong><code>pass@k = 1 − (1 − p)^k</code> 依赖多次采样与自动验对器；无人值守的单次生产请求只能以 <code>pass@1</code> 为准。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Anthropic Workflows vs Agents 复杂度阶梯准则',
      kind: '工程调参经验法则',
      summary:
        '优先用单次增强调用（检索/示例/工具）解决任务；当步骤路径可预先确定时，采用五类确定性 Workflows（Prompt Chaining、Routing、Parallelization、Orchestrator-Workers、Evaluator-Optimizer）；仅当步骤数无法预测、需要开放式动态试错时才升级为自主 Agent，并在面对数万 Token 脏探索日志时引入 Sub-agent 上下文隔离（仅回传 1,000–2,000 tokens 浓缩结论）。',
      assumptions: '生产系统受延迟 SLO、API Token 成本、可观测性及排错复杂度约束。',
      boundaries:
        '不可把 Sub-agent 的“上下文隔离”曲解为“模拟人类组织架构多角色群聊”；无隔离需求却强行堆砌多智能体通信，只会成倍放大延迟与级联失误率。',
      citations: ['[Doc08-AnthropicAgents2024, L51-L180]', '[Doc09-AnthropicContext2025, L163-L171]'],
    },
    {
      title: 'Attention Budget 约束下的上下文抗污染三策略',
      kind: '工程调参经验法则',
      summary:
        '围绕有限注意力预算，使用最小高信噪比 Token 集合：System Prompt 守住清晰简洁的 Goldilocks 区间，结合 Just-in-Time 按需检索（如 glob/grep/head/tail）避免离线索引陈旧；跨长周期交互采用 Compaction（先清空过期工具输出，压缩时先保 Recall 再提 Precision）、Structured Note-taking 外部笔记持久化与 Sub-agent 窗口隔离。',
      assumptions: '即使窗口物理上限达 100K–1M，有效注意力精度仍随噪声与已占比例升高而渐进衰减（Context Rot）。',
      boundaries:
        'Compaction 过度追求简短极易误删早期关键边界条件（Recall 丢失）；在法律或医疗审计等零容错领域需保留可溯源原始记录。',
      citations: ['[Doc09-AnthropicContext2025, L83-L175]'],
    },
    {
      title: 'pass@k 概率公式与 Eval 四大评估失真边界',
      kind: '数学定理/算法定义',
      formula: 'pass@k = 1 − (1 − p)^k （p 为单次独立尝试在留出分布上的真实成功概率）',
      summary:
        '若单次独立尝试成功率为 p，允许尝试 k 次且能由外部单测/验证器识别出正确解时，至少成功一次的概率呈几何级增长。但生产评测必须防范四大失真：代理指标（PPL）与任务脱节、Exact Match 字面误杀（HotpotQA 占比 28%–29%）、合成 NIAH 虚假安全感，以及反复针对少量开发集打补丁引发的 Prompt 过拟合。',
      assumptions: 'pass@k 成立要求多次采样近似独立，且存在可靠的自动验证器（Verifier/单元测试）能从 k 个候选中挑出正确答案。',
      boundaries:
        '若缺乏自动验证器（例如开放式主观写作），生成 k 个答案并无简单手段挑选最优解，此时只能依赖 pass@1 与结构化语义裁判（LLM-as-a-Judge 校准抽检）。',
      citations: [
        '[Ext-CS-Standard]',
        '[Doc01-Vaswani2017, p.8-9]',
        '[Doc06-Yao2023, p.6, p.14, p.33]',
        '[Doc07-Liu2023, p.6-8]',
        '[Doc09-AnthropicContext2025, L92-L93]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-workflow-vs-agent',
      prompt:
        '某银行需要把每天收到的客户投诉邮件先分类为“账单/盗刷/建议”，再分别交给对应模板草拟回复、最后过一道敏感词格式检查。根据 Anthropic 的架构指南，最合理的方案是什么？',
      options: [
        '使用预定义的 Workflow（Routing 分级路由 + Prompt Chaining 关卡校验），步骤确定、成本低且极易排错',
        '组建一个“投诉分析员 + 法务总监 + 客服经理 + 质检员”四角色自由群聊的多智能体系统',
        '让一个完全无约束的自主 ReAct Agent 每次花 20 步自由发挥决定怎么处理邮件',
        '把公司过去 10 年的全部邮件全部塞进上下文窗口，不写任何流程代码',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '步骤完全可预先确定的分类与模板回复流程，用多角色群聊纯属过度工程，成本与延迟暴增。',
        2: '在步骤可控的流水线上强行使用开放式 Agent 会降低确定性并引入不必要的循环失败风险。',
        3: '塞满 10 年无关历史会瞬间触发严重的 Context Rot 与 Lost in the Middle。',
      },
      intuitionExplanation:
        '步骤确定的业务优先用可控的确定性流水线（Workflow）；自主 Agent 仅保留给路径无法预知的开放探索场景。',
    },
    {
      id: 'q2-subagent-isolation',
      prompt:
        '深度代码审计须翻阅上百个文件并产生逾 4 万 tokens 原始日志，为何生产系统往往采用 Sub-agent 架构？',
      options: [
        '为了让子智能体在独立干净的上下文窗口里消化几万 token 探索脏日志，只向主代理回传 1,000–2,000 tokens 浓缩结论，避免主窗口发生 Context Rot',
        '因为主代理模型规定了每次只能读取 1 个字符',
        '为了凑够多个角色在日志里互相客套寒暄，让界面看起来更高级',
        '因为子智能体不需要消耗任何算力和 Token 就能免费运行',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '主代理技术上可以读取大量内容，但海量探索日志会迅速稀释主任务的注意力预算。',
        2: 'Sub-agent 的核心架构价值在于上下文窗口隔离，而非拟人化多角色分工。',
        3: 'Sub-agent 仍消耗独立 Token 与算力，本质是用额外调用换取主窗口的高信噪比。',
      },
      intuitionExplanation:
        'Sub-agent 将高噪声的原始检索过程隔离在独立子窗口中，只向主协调器交付高密度结论，从而避免主窗口触发 Context Rot。',
    },
    {
      id: 'q3-eval-overfitting',
      prompt:
        '团队对着 30 道开发集测试题连续改了 30 版 Prompt 并加入大量特例规则，开发集分数冲至 97%，上线首日真实满意度却大幅下滑。原因是什么？',
      options: [
        '开发集 Prompt 过拟合：把针对少数样本的脆弱硬编码规则当成了通用能力，且缺少独立不参与调参的留出集（Held-out）盲测',
        '因为开发集 97% 还是太低了，必须对着这 30 题继续改到 100%',
        '因为线上用户应该按照那 30 道测试题的固定句式来提问',
        '因为大模型在上线当天自动忘记了 System Prompt',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '继续针对同一小样本集打补丁只会进一步恶化线上泛化。',
        2: '生产系统必须泛化到真实用户分布，而非要求用户迁就测试样本格式。',
        3: 'System Prompt 正常生效，恰恰是过拟合的硬编码规则在新分布上失效。',
      },
      intuitionExplanation:
        '针对固定小开发集反复微调极易拟合样本噪声，必须保留一份严禁参与调参的独立留出集（Held-out）作为真实泛化基准。',
    },
    {
      id: 'q4-em-vs-semantic-and-passk',
      prompt:
        '评测 Agent 时发现：(a) 许多语义正确的回答被 Exact Match 判 0 分；(b) 单次成功率 p = 0.6，但报告宣传 pass@5 = 99%。最严谨的解读是？',
      options: [
        'Exact Match 容易误杀合理别名（HotpotQA 达 28%–29%），应配合语义裁判或单测验证；而 pass@5 = 1−(1−0.6)^5 ≈ 99% 依赖“多次重试且能自动验对”，不可当成单次 pass@1 使用',
        'Exact Match 永远比语义裁判更准确，答错是因为用户不懂标准格式；且 pass@5=99% 说明每次都能稳过',
        'pass@5 = 99% 说明单次成功概率 p 其实也是 99%',
        '只要把 k 调到 10，原本 0% 成功率的模型也能变成 90%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'Yao 等人复核证实近三成 EM 判错属于格式别名差异误杀；且无自动验证器时无法从 5 次结果中挑出正确项。',
        2: 'p = 0.6 时 pass@1 仅为 60%，pass@5 ≈ 99% 源于 5 次独立尝试全错的概率降至 0.4^5 ≈ 1%。',
        3: '当 p = 0 时，1 − (1 − 0)^k 仍严格为 0。',
      },
      intuitionExplanation:
        '可靠评测需兼顾两项底线：以语义裁判或自动单测修正 EM 误杀，并严格区分单次 pass@1 与依赖验证器的多试 pass@k。',
    },
  ],
};
