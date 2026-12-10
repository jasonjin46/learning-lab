import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10ContextEval } from '../components/Sim10ContextEval';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-context-engineering-eval',
  number: 10,
  shortTitle: '上下文工程与 Eval',
  title: '第 10 课：毕业大考——Context Engineering、架构克制与 Eval 防自嗨体系',
  tagline:
    '别一上来就搭“产品经理+架构师+测试员群聊的多智能体”：先学会选最简 Workflow、管住注意力预算，再用留出集 Eval 戳破过拟合幻觉。',
  estimatedMinutes: 16,
  coreTakeaway:
    '生产级 AI 系统的成败不在于堆叠多花哨的多智能体框架，而在于两件事：一是克制的架构选型（可预测流程优先用确定性 Workflow，仅在长视距开放探索时才用 Sub-agent 做上下文隔离）；二是严格的上下文工程与 Eval 纪律——用最小高信噪比 Token 填满有限注意力预算，并通过独立留出集（Held-out）与语义裁判防止开发集 Prompt 过拟合。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从 Prompt 工程到 Context Engineering：管理有限的“工作记忆”</h2>
        <p>
          早期做 AI 应用大家只关心怎么写好一句话的 Prompt。但一旦系统接上工具调用、知识库检索和多轮对话历史，真正决定智商上限的变成了<strong>Context Engineering（上下文工程）</strong>——在每一步推理前，把最精炼、最高信噪比的 Token 放进模型有限的“注意力预算”里。
        </p>
        <p>
          同时，面对“要不要上 Multi-Agent（多智能体）”的灵魂拷问，Anthropic 的工程复盘给出了非常清醒的阶梯准则：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              1. 预定义 Workflows（首选）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              只要任务步骤可提前画成流程图，就用 <strong>Prompt Chaining（链式关卡）、Routing（分级路由）、Parallelization（并行投票）</strong> 等固定流水线——便宜、可控、极好排错。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              2. Sub-agent 上下文隔离（进阶）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              需要海量探索（如读几十个代码文件）但不想污染主窗口时，派子代理在干净独立窗口里探索，只回传 <strong>1,000–2,000 tokens</strong> 浓缩摘要。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              3. 群聊角色扮演陷阱（避坑）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              让 5 个拟人化 Agent 来回开会互聊往往没有任何架构收益，只会让延迟、Token 成本和隐蔽报错率呈倍数爆炸。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：重构“过度工程化”系统与 Eval 防自嗨沙盒</h2>
        <p>
          这台毕业实验室把全课程的核心矛盾浓缩在一起：<strong>架构选型</strong>、<strong>32K 主动注意力预算分配</strong>，以及 <strong>Eval（系统自动化评测）过拟合检测</strong>。请按顺序切两个标签页完成重构通关：
        </p>
        <ol>
          <li>
            <strong>在「架构与上下文预算」页瘦身：</strong>默认用群聊多智能体塞爆了 <code>110.9%</code> 上下文。切到「Sub-agent 上下文隔离」、打开「开启 Compaction + JiT 按需加载」与「Sub-agent 仅回传 1.5K 浓缩摘要」，并修剪冗余占用至 <code>≤ 55%</code>。
          </li>
          <li>
            <strong>在「Eval 过拟合与 pass@k」页破除幻觉：</strong>默认在训练集反复调了 <code>28 轮</code> 看似拿高分，真实留出集（Held-out）却暴跌！打开「启用独立留出集 Held-out（不参与调参）」和「启用语义裁判（解决 EM 字面误杀）」，观察泛化落差收窄与 <code>pass@k</code>（尝试 k 次至少对一次）的曲线规律。
          </li>
        </ol>

        <Sim10ContextEval />
      </section>

      <section className="lesson-section">
        <h2>3. 长周期运行三板斧 &amp; 四大 Eval 评测失真陷阱</h2>
        <p>
          当 Agent 必须跑几十分钟甚至跨数千步交互时，上下文早晚会装满。Anthropic 总结了三种经过实战检验的抗污染手法：
        </p>
        <ul>
          <li>
            <strong>Compaction（无痛压缩）：</strong>先清理掉历史里过时的巨型工具原始返回（Tool Result Clearing），压缩总结时务必<strong>先保关键细节不漏（Recall），再精简措辞（Precision）</strong>。
          </li>
          <li>
            <strong>Structured Note-taking（外部持久化笔记）：</strong>让 Agent 把进度、目标和待办写进外部文件（如 <code>NOTES.md</code>），需要时再翻阅，把上下文窗口腾空。
          </li>
          <li>
            <strong>Just-in-Time 按需加载：</strong>就像程序员用 <code>glob / grep</code> 临时翻源码一样，只保留轻量目录索引在窗口里，读哪行再拉哪行，避免离线向量库过期。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实工程案例：2024–2025 年 Anthropic 生产复盘 &amp; Eval 误杀实证">
          <p>
            <strong>极简主义碾压重型框架（2024 年 Anthropic）：</strong>在调研数十家企业级 AI 团队后，Anthropic 指出<strong>最成功的生产级实现几乎都不使用复杂重型 Agent 框架</strong>——因为过度封装掩盖了真实传给模型的上下文，反而阻碍团队排查问题与削减成本。
          </p>
          <p>
            <strong>长周期笔记（2025 年）：</strong>让 Claude 玩长周期宝可梦（Pokémon）游戏时，借助外部 <code>NOTES.md</code> 持久化记忆，模型跨越数千步依然精准追踪战略目标。
          </p>
          <p>
            <strong>Sub-agent 上下文隔离：</strong>在深度研究系统里，Sub-agent 内部消耗数万 Token 探索，只向主协调器回传 <strong>1,000–2,000 tokens</strong> 摘要，彻底根治单窗口 Context Rot。
          </p>
          <p>
            <strong>死板 EM 指标误杀近三成正确答案（2023 年 Yao 等人）：</strong>在 HotpotQA 评测复核中，近 <strong>28%–29%</strong> 被 Exact Match（逐字精确匹配）判错的回答其实语义完全正确。
          </p>
          <p>
            它们往往只是格式或别名不同（如 <code>"1990s"</code> vs <code>"the 1990s"</code>），因此生产 Eval 必须引入语义裁判或结构化校验。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="毕业反洗脑清单：四大 Eval 幻觉千万别信">
          <ul>
            <li>
              <strong>困惑度（PPL）≠ 真实能力：</strong>研究早就证明，Label Smoothing 故意抬高交叉熵损失（恶化 PPL）却能提升真实翻译质量，绝不能单凭低 PPL 宣布上线成功。
            </li>
            <li>
              <strong>合成提取满分 ≠ 长程推理过关：</strong>大海捞针（NIAH）100% 满分会掩盖多文档逻辑推理的 U 型坍塌。
            </li>
            <li>
              <strong>开发集刷榜过拟合（Prompt Overfitting）：</strong>盯着 20 道开发集错题反复打 <code>if-else</code> 硬编码补丁，能把开发集刷到 98%，一上真实留出集（Held-out）立刻崩盘。
            </li>
            <li>
              <strong>混淆 pass@1 与 pass@k：</strong>允许重试 10 次至少对 1 次（<code>pass@10</code>）看起来很高，但无人看管的生产单次请求看的是严酷的 <code>pass@1</code>。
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
        '能用清晰流水线（Workflow）解决的确定性问题，绝不上自由度高、成本贵且难排错的自主 Agent——克制才是高阶工程美学。',
    },
    {
      id: 'q2-subagent-isolation',
      prompt:
        '当一个深度代码审计任务必须翻阅上百个文件、产生超过 4 万 tokens 的中间搜索日志时，为什么生产级方案往往采用 Sub-agent（子智能体）架构？',
      options: [
        '为了让子智能体在独立干净的上下文窗口里消化几万 token 探索脏日志，只向主代理回传 1,000–2,000 tokens 浓缩结论，避免主窗口发生 Context Rot',
        '因为主代理模型规定了每次只能读取 1 个字符',
        '为了凑够多个角色在日志里互相客套寒暄，让界面看起来更高级',
        '因为子智能体不需要消耗任何算力和 Token 就能免费运行',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '主代理完全能读大量字符，问题是脏日志一旦挤满主窗口就会稀释主任务的注意力预算。',
        2: '多智能体真正有价值的架构收益是“上下文窗口隔离”，绝非拟人化角色扮演。',
        3: 'Sub-agent 依然消耗独立算力与 Token，它是用隔离换取主窗口的推理精度与清晰度。',
      },
      intuitionExplanation:
        'Sub-agent 就像派调研员去档案室翻完一整箱旧账本，只带回一页纸的精准简报给总设计师——防止总设计师被杂乱草稿淹没。',
    },
    {
      id: 'q3-eval-overfitting',
      prompt:
        '团队手头有 30 道测试题作为开发集，过去两周对着这 30 道题改了 30 版 Prompt 并写死了很多针对性规则，开发集分数冲到了 97%，结果上线第一天真实用户满意度暴跌。这犯了什么错？',
      options: [
        '开发集 Prompt 过拟合：把针对少数样本的脆弱硬编码规则当成了通用能力，且缺少独立不参与调参的留出集（Held-out）盲测',
        '因为开发集 97% 还是太低了，必须对着这 30 题继续改到 100%',
        '因为线上用户应该按照那 30 道测试题的固定句式来提问',
        '因为大模型在上线当天自动忘记了 System Prompt',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '继续针对同一批题硬打补丁只会把泛化能力越改越差，在真实分布上摔得更惨。',
        2: '真实用户千奇百怪，工程系统必须适应真实分布，而不是要求用户背诵测试题格式。',
        3: 'System Prompt 照常生效，恰恰是写死在 Prompt 里的过拟合规则在新场景下帮了倒忙。',
      },
      intuitionExplanation:
        '考前把 30 道模拟题背得滚瓜烂熟考了 97 分，不代表掌握了学科规律。永远保留一份“从不参与调参”的独立留出集作为最终照妖镜。',
    },
    {
      id: 'q4-em-vs-semantic-and-passk',
      prompt:
        '评测一个代码/问答 Agent 时，工程师发现两点奇怪现象：(a) 很多明明答对的题被 Exact Match 判了 0 分；(b) 线上单次成功率 p = 0.6，但评测报告宣传 pass@5 = 99%。以下哪项解读最清醒？',
      options: [
        'Exact Match 容易误杀合理别名（HotpotQA 达 28%–29%），应配合语义裁判或单测验证；而 pass@5 = 1−(1−0.6)^5 ≈ 99% 依赖“多次重试且能自动验对”，不可当成单次 pass@1 使用',
        'Exact Match 永远比语义裁判更准确，答错是因为用户不懂标准格式；且 pass@5=99% 说明每次都能稳过',
        'pass@5 = 99% 说明单次成功概率 p 其实也是 99%',
        '只要把 k 调到 10，原本 0% 成功率的模型也能变成 90%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'Yao 等人复核证实近三成 EM 判错属字面格式差异误杀；且无自动验证器时用户拿不到 5 次里的最好那次。',
        2: 'p=0.6 时 pass@1 只有 60%，pass@5≈99% 只是因为连猜 5 次全错的概率降到了 0.4^5≈1%。',
        3: '如果 p = 0，那么 1 − (1 − 0)^k 依然严格等于 0。',
      },
      intuitionExplanation:
        '看清评测指标的两个底线：别拿“格式死板卡死语义正确”的尺子自残，也别拿“允许连投 5 次命中一次”的成绩单冒充“首枪必中”。',
    },
  ],
};
