import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  ANTHROPIC_2025_CONSTANTS,
  computePassAtK,
} from '../math/contextEval';

const PASS_AT_1 = 0.6;
const PASS_AT_5 = computePassAtK(PASS_AT_1, 5); // 0.98976 -> 99.0%

export function Fig10ContextEval() {
  const rungs = [
    {
      lvl: 'L1 · 增强型单次 LLM',
      sub: '检索 + 工具调用 + 结构化输出',
      ctrl: '可控性最高 · 最低延迟',
      x: 34,
      y: 212,
      w: 156,
      h: 64,
      bg: 'var(--accent-positive-soft)',
      bd: 'var(--accent-positive)',
      fg: 'var(--accent-positive)',
    },
    {
      lvl: 'L2 · 确定性 Workflows',
      sub: 'Chaining / Routing / Parallel',
      ctrl: '步骤可预测时生产首选',
      x: 194,
      y: 152,
      w: 176,
      h: 64,
      bg: 'var(--accent-primary-soft)',
      bd: 'var(--accent-primary)',
      fg: 'var(--accent-primary)',
    },
    {
      lvl: 'L3 · 编排-执行 / Sub-agent',
      sub: '独立窗口消脏日志，回传 1–2K 摘要',
      ctrl: '高噪声深度探索防 Context Rot',
      x: 374,
      y: 92,
      w: 192,
      h: 64,
      bg: 'var(--accent-purple-soft)',
      bd: 'var(--accent-purple)',
      fg: 'var(--accent-purple)',
    },
    {
      lvl: 'L4 · 开放式自主 Agent',
      sub: 'ReAct 循环 + maxSteps + 沙盒审批',
      ctrl: '仅用于步骤不可预知探索',
      x: 518,
      y: 22,
      w: 186,
      h: 64,
      bg: 'var(--accent-warning-soft)',
      bd: 'var(--accent-warning)',
      fg: 'var(--accent-warning)',
    },
  ];

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Anthropic Agent Architectural Restraint Ladder ===== */}
      <FigureCard
        eyebrow="FIG 01 · ARCHITECTURAL RESTRAINT LADDER (ANTHROPIC 2024–2025)"
        title="Anthropic Agent 架构克制阶梯：从增强 LLM 到 Workflows、Sub-agent 与自主 Agent"
        caption="架构升级的原则是“够用即止”：步骤可预先编排的任务首选 L1/L2 确定性流水线；只有面临海量探索脏日志才引入 L3 Sub-agent 做上下文隔离（回传 1,000–2,000 tokens 浓缩结论）；仅当路径不可预测时再升级 L4 有界自主 Agent，坚决避开无隔离需求的多角色群聊反模式。"
        footnote="出处：Anthropic Engineering (2024) Building Effective Agents & (2025) Effective Context Engineering for AI Agents。"
      >
        <svg
          viewBox="0 0 720 330"
          role="img"
          aria-label="Anthropic Agent 架构克制阶梯图：按可控性与复杂度对比增强 LLM、确定性 Workflows、编排器与 Sub-agent、以及开放式自主 Agent"
        >
          <defs>
            <marker
              id="llm-f10a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Subtle axes */}
          <line x1={26} y1={292} x2={698} y2={292} stroke="var(--chart-axis)" strokeWidth={1.4} markerEnd="url(#llm-f10a-arrow)" />
          <line x1={26} y1={292} x2={26} y2={22} stroke="var(--chart-axis)" strokeWidth={1.4} markerEnd="url(#llm-f10a-arrow)" />
          <text x={360} y={314} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink-secondary)">
            系统自主度、Token 费用与排错复杂度（低 → 高）
          </text>
          <text
            x={14}
            y={156}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform="rotate(-90, 14, 156)"
          >
            任务开放程度
          </text>

          {/* Top-left Controllability Tradeoff Callout */}
          <rect x={42} y={24} width={262} height={74} rx={8} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={54} y={44} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            核心权衡：确定可控性 vs 动态灵活性
          </text>
          <text x={54} y={63} fontSize={10.5} fill="var(--accent-positive)">
            ← 越往左：延迟低、确定可观测、易回归评测
          </text>
          <text x={54} y={81} fontSize={10.5} fill="var(--accent-warning)">
            → 越往右：成本倍增、须配护栏与沙盒审批
          </text>

          {/* Step connectors */}
          <path d="M 190 232 L 194 184" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} strokeDasharray="4,3" />
          <path d="M 370 172 L 374 124" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} strokeDasharray="4,3" />
          <path d="M 556 92 L 568 86" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} strokeDasharray="4,3" />

          {/* Four Rungs */}
          {rungs.map((r) => (
            <g key={r.lvl}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={9} fill={r.bg} stroke={r.bd} strokeWidth={1.5} />
              <text x={r.x + 9} y={r.y + 20} fontSize={11} fontWeight={700} fill={r.fg}>
                {r.lvl}
              </text>
              <text x={r.x + 9} y={r.y + 38} fontSize={9.5} fill="var(--ink-primary)">
                {r.sub}
              </text>
              <text x={r.x + 9} y={r.y + 54} fontSize={9.5} fontWeight={600} fill="var(--ink-secondary)">
                {r.ctrl}
              </text>
            </g>
          ))}

          {/* Anti-pattern Warning Box in Bottom-Right */}
          <rect x={434} y={186} width={270} height={90} rx={9} fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" strokeWidth={1.4} strokeDasharray="5,3" />
          <text x={446} y={207} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            ✗ 反模式：无隔离需求的多角色群聊
          </text>
          <text x={446} y={227} fontSize={10} fill="var(--ink-primary)">
            把可由 L2 Workflow 解决的流程拆成多角色传话，
          </text>
          <text x={446} y={244} fontSize={10} fill="var(--ink-primary)">
            不提升精度，只成倍放大延迟、费用与级联错误；
          </text>
          <text x={446} y={261} fontSize={10} fill="var(--ink-secondary)">
            避免黑盒框架遮蔽真实上下文，坚持透明直调
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Long-Horizon Context Hygiene & Eval Closed Loop ===== */}
      <FigureCard
        eyebrow="FIG 02 · CONTEXT HYGIENE & OFFLINE EVAL GATE LOOP"
        title="长程上下文工程四重卫生闭环：压缩、外置笔记、子代理隔离与离线 Eval 门禁"
        caption={`围绕有限注意力预算，系统以四重机制持续清洗主窗口噪声并守住泛化底线：清空过期工具输出与保 Recall 压缩、外置 NOTES.md 按需检索、Sub-agent 仅回传 ${ANTHROPIC_2025_CONSTANTS.subagentReturnTokensMin}–${ANTHROPIC_2025_CONSTANTS.subagentReturnTokensMax} tokens 结论，以及独立留出集 Eval 回归门禁（单次 pass@1 = 60% 时 pass@5 高达 ${(PASS_AT_5 * 100).toFixed(1)}%，绝不可混为一谈）。`}
        footnote="出处：Anthropic Context Engineering (2025) & Yao et al. (2023) HotpotQA 人工审计（Exact Match 字面误杀约 28%–29%）。"
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="长程上下文工程四重卫生闭环图：压缩摘要、结构化外置笔记、子 Agent 隔离与离线 Eval 回归门禁"
        >
          <defs>
            <marker
              id="llm-f10b-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-primary)" />
            </marker>
          </defs>

          {/* Center Hub: Finite Attention Budget */}
          <rect x={264} y={120} width={192} height={92} rx={14} fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth={1.8} />
          <text x={360} y={147} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-primary)">
            主窗口有限注意力预算
          </text>
          <text x={360} y={168} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-primary)">
            最小高信噪比 Token 集
          </text>
          <text x={360} y={188} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            目标：抑制 Context Rot
          </text>
          <text x={360} y={203} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            System Prompt 守住 Goldilocks 区
          </text>

          {/* Pillar 1 (Top-Left): Compaction */}
          <rect x={16} y={16} width={226} height={130} rx={10} fill="var(--bg-surface)" stroke="var(--accent-positive-border)" strokeWidth={1.5} />
          <rect x={28} y={26} width={118} height={20} rx={4} fill="var(--accent-positive-soft)" />
          <text x={87} y={40} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            ① Compaction 压缩
          </text>
          <text x={28} y={66} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            清工具旧日志 + 保 Recall 摘要
          </text>
          <text x={28} y={86} fontSize={10.5} fill="var(--ink-secondary)">
            • 优先清除过期巨型工具原始返回
          </text>
          <text x={28} y={104} fontSize={10.5} fill="var(--ink-secondary)">
            • 摘要压缩先保 Recall（不漏边界）
          </text>
          <text x={28} y={122} fontSize={10.5} fill="var(--ink-secondary)">
            • 再提 Precision，防早期约束丢失
          </text>

          {/* Pillar 2 (Top-Right): Structured Notes + Just-in-Time */}
          <rect x={478} y={16} width={226} height={130} rx={10} fill="var(--bg-surface)" stroke="var(--accent-primary-border)" strokeWidth={1.5} />
          <rect x={490} y={26} width={144} height={20} rx={4} fill="var(--accent-primary-soft)" />
          <text x={562} y={40} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            ② 外置笔记 + 按需拉取
          </text>
          <text x={490} y={66} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            NOTES.md 与 Just-in-Time 检索
          </text>
          <text x={490} y={86} fontSize={10.5} fill="var(--ink-secondary)">
            • 阶段目标与待办持久化至外部文件
          </text>
          <text x={490} y={104} fontSize={10.5} fill="var(--ink-secondary)">
            • 窗口仅存轻量路径，用 glob/grep 拉取
          </text>
          <text x={490} y={122} fontSize={10.5} fill="var(--ink-secondary)">
            • 避开离线静态向量索引陈旧过期
          </text>

          {/* Pillar 3 (Bottom-Left): Sub-agent Isolation */}
          <rect x={16} y={186} width={226} height={130} rx={10} fill="var(--bg-surface)" stroke="var(--accent-purple)" strokeWidth={1.5} />
          <rect x={28} y={196} width={132} height={20} rx={4} fill="var(--accent-purple-soft)" />
          <text x={94} y={210} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-purple)">
            ③ Sub-agent 窗口隔离
          </text>
          <text x={28} y={236} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            隔离海量脏探索，仅回传摘要
          </text>
          <text x={28} y={256} fontSize={10.5} fill="var(--ink-secondary)">
            • 独立子窗口消化 40K+ 原始搜索日志
          </text>
          <text x={28} y={274} fontSize={10.5} fill="var(--ink-secondary)">
            • 仅向主代理交付 1,000–2,000 tokens
          </text>
          <text x={28} y={292} fontSize={10.5} fill="var(--ink-secondary)">
            • 换取主任务持续高信噪比决策
          </text>

          {/* Pillar 4 (Bottom-Right): Offline Eval Regression Gate */}
          <rect x={478} y={186} width={226} height={130} rx={10} fill="var(--bg-surface)" stroke="var(--accent-warning)" strokeWidth={1.5} />
          <rect x={490} y={196} width={142} height={20} rx={4} fill="var(--accent-warning-soft)" />
          <text x={561} y={210} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            ④ 离线 Eval 回归门禁
          </text>
          <text x={490} y={236} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            独立留出集防 Prompt 过拟合
          </text>
          <text x={490} y={256} fontSize={10.5} fill="var(--ink-secondary)">
            • 语义裁判/单测修正 EM 误杀 (~28.5%)
          </text>
          <text x={490} y={274} fontSize={10.5} fill="var(--ink-secondary)">
            • 无人值守看 pass@1，禁混用 pass@k
          </text>
          <text x={490} y={292} fontSize={10.5} fontWeight={600} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
            p=0.6 → pass@5={(PASS_AT_5 * 100).toFixed(1)}%（需验对器）
          </text>

          {/* Connecting arrows between 4 pillars and center hub */}
          <line x1={242} y1={108} x2={266} y2={132} stroke="var(--accent-primary)" strokeWidth={1.5} markerEnd="url(#llm-f10b-arrow)" />
          <line x1={478} y1={108} x2={454} y2={132} stroke="var(--accent-primary)" strokeWidth={1.5} markerEnd="url(#llm-f10b-arrow)" />
          <line x1={242} y1={222} x2={266} y2={198} stroke="var(--accent-primary)" strokeWidth={1.5} markerEnd="url(#llm-f10b-arrow)" />
          <line x1={456} y1={198} x2={476} y2={220} stroke="var(--accent-primary)" strokeWidth={1.5} markerEnd="url(#llm-f10b-arrow)" />

          {/* Outer loop arrows connecting stages */}
          <path d="M 244 52 L 472 52" fill="none" stroke="var(--border-strong)" strokeWidth={1.3} strokeDasharray="4,3" />
          <text x={360} y={45} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-muted)">
            长程运行上下文防污染循环
          </text>
          <path d="M 472 280 L 246 280" fill="none" stroke="var(--border-strong)" strokeWidth={1.3} strokeDasharray="4,3" />
          <text x={360} y={296} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-muted)">
            留出集回归检验后方可迭代上线
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
