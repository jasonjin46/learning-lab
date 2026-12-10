/**
 * Pure-Math Guided Discovery Challenge Registry & Evaluators for `llm-and-agents` (L01-L10).
 *
 * Bridges all 10 pure TypeScript math engines (`bpeTokenizer.ts` .. `contextEval.ts`)
 * into uniform `{ isSolved, checklist, progressLabel }` challenge evaluators and provides
 * canonical metadata + fresh default-state factories for `<ChallengeCard />` (`onResetChallenge`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  DEFAULT_L01_DILEMMA,
  evaluateL01BpeChallenge,
  type L01BpeInput,
  type L01Evaluation,
} from './bpeTokenizer';
import {
  DEFAULT_L02_DILEMMA,
  evaluateL02EmbeddingChallenge,
  type L02EmbeddingInput,
  type L02Evaluation,
} from './embeddingSpace';
import {
  DEFAULT_L03_DILEMMA,
  evaluateL03AttentionChallenge,
  type L03AttentionInput,
  type L03Evaluation,
} from './selfAttention';
import {
  DEFAULT_L04_DILEMMA,
  evaluateL04DecodingChallenge,
  type L04DecodingInput,
  type L04Evaluation,
} from './decodingSampling';
import {
  DEFAULT_L05_DILEMMA,
  evaluateL05ScalingChallenge,
  type L05Evaluation,
  type L05ScalingInput,
} from './scalingKvCache';
import {
  DEFAULT_L06_DILEMMA,
  evaluateL06LongContextChallenge,
  type L06Evaluation,
  type L06LongContextInput,
} from './longContextRecall';
import {
  DEFAULT_L07_DILEMMA,
  evaluateL07RagChallenge,
  type L07Evaluation,
  type L07RagInput,
} from './ragChunking';
import {
  DEFAULT_L08_DILEMMA,
  evaluateL08CotChallenge,
  type L08CotInput,
  type L08Evaluation,
} from './cotTestTimeCompute';
import {
  DEFAULT_L09_DILEMMA,
  evaluateL09ReactChallenge,
  type L09Evaluation,
  type L09ReactInput,
} from './reactStateMachine';
import {
  DEFAULT_L10_DILEMMA,
  evaluateL10ContextEvalChallenge,
  type L10ContextEvalInput,
  type L10Evaluation,
} from './contextEval';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export const LLM_CHALLENGE_IDS = [
  'ch-01-bpe-strawberry-trap',
  'ch-02-embedding-analogy-mips',
  'ch-03-attention-scale-mask',
  'ch-04-decoding-hallucination-tail',
  'ch-05-chinchilla-kv-oom',
  'ch-06-lost-in-middle-rescue',
  'ch-07-rag-split-sentence-repair',
  'ch-08-cot-self-consistency-budget',
  'ch-09-react-guardrails-loop',
  'ch-10-context-engineering-eval',
] as const;

export type LlmChallengeId = (typeof LLM_CHALLENGE_IDS)[number];

export interface LlmChallengeMeta {
  lessonNumber: number;
  lessonId: string;
  challengeId: LlmChallengeId;
  title: string;
  goal: string;
  hint: string;
  insightSummary: string;
}

export const LLM_CHALLENGES: readonly LlmChallengeMeta[] = [
  {
    lessonNumber: 1,
    lessonId: 'lesson-01-bpe-tokenization',
    challengeId: 'ch-01-bpe-strawberry-trap',
    title: '闯关任务：拆解“strawberry”子词盲区并消除中文字节膨胀',
    goal: '调节 BPE 合并步数与多语种字节展开模式，使 “strawberry” 中的 3 个字母 r 全部独立可见、中文每字 Token 数 ≤ 1.25，且英文序列长度 ≤ 28 tokens。',
    hint: '盲目降到 mergeSteps=0 虽能拆出单个 r，但在纯英文 byte-BPE 下会把中文切成 3 倍 UTF-8 字节；试试切换字符透视或关闭 CJK 字节拆分并把合并步数控在 st+r 之前（≤ 4）。',
    insightSummary:
      '大模型并非“眼神不好”才数不清 strawberry 里的 r，而是 BPE 词表把 str/ber/ry 压成了不可再分的整数 ID；同时英文主导词表也会让中文承担更高的 Token 账单。',
  },
  {
    lessonNumber: 2,
    lessonId: 'lesson-02-embedding-space',
    challengeId: 'ch-02-embedding-analogy-mips',
    title: '闯关任务：驯服模长偏差，用向量代数精准命中王后（queen）',
    goal: '构造 king − man + woman 语义偏移，开启 L2 向量单位化消去君主（monarch）的高模长劫持，使 queen 稳居第 1 名且余弦相似度 ≥ 0.95、领先第 2 名 ≥ 0.10。',
    hint: '未做 L2 单位化时，点积 MIPS 会被模长极高的 monarch 抢走第一名；同时把偏移权重 addScale 从 0.25 调至 1.0 才能真正跨过性别轴到达 queen。',
    insightSummary:
      '向量单位化后，最大内积（MIPS）在数学上严格等价于最小欧氏距离与最大余弦相似度；但高余弦只代表语境共现接近（如 love 与 hate），不能自动等同于事实或逻辑等价。',
  },
  {
    lessonNumber: 3,
    lessonId: 'lesson-03-self-attention',
    challengeId: 'ch-03-attention-scale-mask',
    title: '闯关任务：拯救 d_k=512 的 Softmax 梯度塌缩与未来信息泄漏',
    goal: '保持 d_k ≥ 64 高维规格，开启 1/√d_k 缩放与因果掩码（Causal Mask），使平均最大注意力权重 ≤ 0.85、Softmax 梯度峰值 ≥ 0.12 且零未来 Token 泄漏。',
    hint: '当 d_k=512 且未除以 √d_k 时，点积方差放大 512 倍，Softmax 极化为 one-hot 导致梯度几乎归零；同时未加掩码会让前面的词偷看后面的“老鼠”。',
    insightSummary:
      '除以 √d_k 并非拍脑袋的魔法常数，而是为了把独立同分布向量的点积方差精确拉回 1，防止训练期 Softmax 进入平坦饱和区而彻底学不动。',
  },
  {
    lessonNumber: 4,
    lessonId: 'lesson-04-decoding-sampling',
    challengeId: 'ch-04-decoding-hallucination-tail',
    title: '闯关任务：砍断高温长尾幻觉，同时保留合法表达弹性',
    goal: '协同调节 Temperature、Top-K 与 Top-P，使准确事实概率质量 ≥ 85.0%、长尾幻觉概率 ≤ 3.0%，同时保留词数 ≥ 2 且信息熵 ≥ 0.45 bits（避免死板贪心复读）。',
    hint: '先把 Temperature 从 1.75 降回温和区间（如 0.35–0.70），再用 Top-P（0.75–0.90）与 Top-K（2–4）截断右下角捏造数字的尾巴，别把 K 锁死成 1。',
    insightSummary:
      'Temperature 负责重塑陡峭程度，Top-K/Top-P 负责“物理断尾”；完全贪心（T≈0）虽然稳健，但在 Agent 多轮试错中会引发原地复读死循环。',
  },
  {
    lessonNumber: 5,
    lessonId: 'lesson-05-scaling-kv-cache',
    challengeId: 'ch-05-chinchilla-kv-oom',
    title: '闯关任务：破解 32K 长上下文推理爆显存与算力失衡',
    goal: '保持 32,768 上下文与 batch ≥ 8 硬指标，调整参数与训练 Token 至 Chinchilla 1:1 均衡（参数 ≥ 30B、每参数 15–35 tokens），并用 GQA（≤ 16 头）+ KV 量化把总显存压进 160 GB。',
    hint: 'Gopher 式 280B 参数光权重就超 500 GB 且严重欠训练；先按 Chinchilla 把模型缩到 30B–65B 并配足 ~20× tokens，再把 KV 头数从 64 降到 ≤ 8 并启用 FP8/INT4 KV 量化。',
    insightSummary:
      '更大参数不等于更强——算力最优必须让参数 N 与数据 D 等比例扩张；而在推理阶段，GQA 与 KV-Cache 量化才是决定长窗口能否落地并发的生命线。',
  },
  {
    lessonNumber: 6,
    lessonId: 'lesson-06-lost-in-middle-rescue',
    challengeId: 'ch-06-lost-in-middle-rescue',
    title: '闯关任务：把“沉没在中间”的核心证据打捞出闭卷水准',
    goal: '保持真实多文档推理任务（禁用合成 NIAH 测试），将干扰文档精简至 ≤ 8 篇并把核心证据重排至首/尾注意力优势区，使准确率从 46% 救回 ≥ 78.0%（远超闭卷 56.1%）。',
    hint: '堆满 30 篇文档并把答案埋在第 15 篇，准确率甚至低于一篇资料都不给的闭卷盲猜；先把无关文档剪到 8 篇以内，再开启首尾重排或挪到第 1 位。',
    insightSummary:
      '塞得越多未必越好：Context Rot 与 U 型位置衰减会同时拉低信噪比。真正有效的长上下文工程是“精排剪枝 + 高信号置顶”，而不是盲目喂满窗口。',
  },
  {
    lessonNumber: 7,
    lessonId: 'lesson-07-rag-split-sentence-repair',
    challengeId: 'ch-07-rag-split-sentence-repair',
    title: '闯关任务：修复“一刀切碎关键句子”的 RAG 检索翻车事故',
    goal: '保持精细切片（chunkSize ≤ 180 字），通过句子边界对齐、滑动重叠 Overlap、Hybrid 混合检索（α ∈ [0.20, 0.75]）与 Top-K ≤ 3，完整召回“星云芯片 X9-Pro + 34.8%”（Recall@K=100%，Prec@K ≥ 33%）。',
    hint: '55 字硬切会把“X9-Pro”和“34.8%”撕进两个切片，纯语义检索又容易漏掉精确型号代码；切到按句切分或增大到 110–160 字配 30+ 重叠，并把 Hybrid α 拉到 0.35–0.65。',
    insightSummary:
      'RAG 失败十有八九不是大模型太笨，而是切块边界撕裂了因果主谓，或纯稠密向量漏掉了专有名词字面匹配——句界对齐与 BM25+向量混合召回缺一不可。',
  },
  {
    lessonNumber: 8,
    lessonId: 'lesson-08-cot-self-consistency-budget',
    challengeId: 'ch-08-cot-self-consistency-budget',
    title: '闯关任务：用 CoT + 适度自洽投票在 4,500 Token 内攻克 6 步难题',
    goal: '保持 6 步难题与 ≤ 120B 模型约束，开启思维链与 Self-Consistency 有效多路径投票（T ∈ [0.40, 0.85]、有效样本 ≥ 5），使准确率 ≥ 85.0% 且总 Token ≤ 4,500。',
    hint: '如果开着多路采样却把 Temperature 设为 0，所有投票只是同一条路径的克隆（有效 M=1）；把 T 调到 0.6–0.7、样本数 M 选在 5–9 之间（必要时搭配计算器工具），即可优雅卡进预算线。',
    insightSummary:
      '把一步盲猜拆成中间步骤能大幅抬高单步正确率，再用温和采样生成多条独立路径做二项多数投票，就能用可控的推理期算力（Test-Time Compute）换取指数级可靠性提升。',
  },
  {
    lessonNumber: 9,
    lessonId: 'lesson-09-react-guardrails-loop',
    challengeId: 'ch-09-react-guardrails-loop',
    title: '闯关任务：给失控死循环的 ReAct Agent 装上状态机护栏',
    goal: '将步数上限压至 4 ≤ maxSteps ≤ 7，同时开启 Schema 校验、重复动作熔断与 Poka-yoke 防呆接口（配反思重试），在 ≤ 5 步且 0 报错内一次通关。',
    hint: '面对“Nothing happens.”的模糊反馈，无护栏 Agent 会把错误相对路径重复执行直到耗尽步数；开启三大护栏并允许反思切换路径，即可按 read_file -> replace_symbol -> run_tests -> Finish 干净收工。',
    insightSummary:
      '生产级 Agent 的可靠性一半来自模型推理，另一半来自工程侧的 ACI（智能体-计算机接口）防呆设计、严格 Schema 校验与重复动作熔断器。',
  },
  {
    lessonNumber: 10,
    lessonId: 'lesson-10-context-engineering-eval',
    challengeId: 'ch-10-context-engineering-eval',
    title: '闯关任务：重构过度工程化的多智能体与失真 Eval 体系',
    goal: '选用 Sub-agent 上下文隔离（回传浓缩摘要），开启 Compaction + JiT 按需加载把上下文占用压至 ≤ 55%，启用留出集与语义裁判，使留出集 pass@1 ≥ 82.0% 且泛化落差 ≤ 6.0 个百分点。',
    hint: '别用臃肿的“多人聊天角色扮演”硬扛深度探索；改用 Sub-agent 隔离脏日志，打开 Compaction 清理冗余工具定义，并用未参与调参的留出集和语义裁判破除开发集过拟合幻觉。',
    insightSummary:
      '最好的 Agent 架构往往最克制：可预测流程优先用简单 Workflow，确需深度探索才上 Sub-agent 做上下文隔离；而 Eval 的底线是留出集验证与语义评判，绝不拿开发集自嗨。',
  },
] as const;

// ===== Re-exports & Factory Helpers =====

export {
  DEFAULT_L01_DILEMMA,
  evaluateL01BpeChallenge as evaluateL01Challenge,
  type L01BpeInput as L01ChallengeInput,
  type L01Evaluation as L01ChallengeEvaluation,
};
export {
  DEFAULT_L02_DILEMMA,
  evaluateL02EmbeddingChallenge as evaluateL02Challenge,
  type L02EmbeddingInput as L02ChallengeInput,
  type L02Evaluation as L02ChallengeEvaluation,
};
export {
  DEFAULT_L03_DILEMMA,
  evaluateL03AttentionChallenge as evaluateL03Challenge,
  type L03AttentionInput as L03ChallengeInput,
  type L03Evaluation as L03ChallengeEvaluation,
};
export {
  DEFAULT_L04_DILEMMA,
  evaluateL04DecodingChallenge as evaluateL04Challenge,
  type L04DecodingInput as L04ChallengeInput,
  type L04Evaluation as L04ChallengeEvaluation,
};
export {
  DEFAULT_L05_DILEMMA,
  evaluateL05ScalingChallenge as evaluateL05Challenge,
  type L05ScalingInput as L05ChallengeInput,
  type L05Evaluation as L05ChallengeEvaluation,
};
export {
  DEFAULT_L06_DILEMMA,
  evaluateL06LongContextChallenge as evaluateL06Challenge,
  type L06LongContextInput as L06ChallengeInput,
  type L06Evaluation as L06ChallengeEvaluation,
};
export {
  DEFAULT_L07_DILEMMA,
  evaluateL07RagChallenge as evaluateL07Challenge,
  type L07RagInput as L07ChallengeInput,
  type L07Evaluation as L07ChallengeEvaluation,
};
export {
  DEFAULT_L08_DILEMMA,
  evaluateL08CotChallenge as evaluateL08Challenge,
  type L08CotInput as L08ChallengeInput,
  type L08Evaluation as L08ChallengeEvaluation,
};
export {
  DEFAULT_L09_DILEMMA,
  evaluateL09ReactChallenge as evaluateL09Challenge,
  type L09ReactInput as L09ChallengeInput,
  type L09Evaluation as L09ChallengeEvaluation,
};
export {
  DEFAULT_L10_DILEMMA,
  evaluateL10ContextEvalChallenge as evaluateL10Challenge,
  type L10ContextEvalInput as L10ChallengeInput,
  type L10Evaluation as L10ChallengeEvaluation,
};

export function createL01DefaultChallengeInput(): L01BpeInput {
  return { ...DEFAULT_L01_DILEMMA };
}
export function createL02DefaultChallengeInput(): L02EmbeddingInput {
  return { ...DEFAULT_L02_DILEMMA };
}
export function createL03DefaultChallengeInput(): L03AttentionInput {
  return { ...DEFAULT_L03_DILEMMA };
}
export function createL04DefaultChallengeInput(): L04DecodingInput {
  return { ...DEFAULT_L04_DILEMMA };
}
export function createL05DefaultChallengeInput(): L05ScalingInput {
  return { ...DEFAULT_L05_DILEMMA };
}
export function createL06DefaultChallengeInput(): L06LongContextInput {
  return { ...DEFAULT_L06_DILEMMA };
}
export function createL07DefaultChallengeInput(): L07RagInput {
  return { ...DEFAULT_L07_DILEMMA };
}
export function createL08DefaultChallengeInput(): L08CotInput {
  return { ...DEFAULT_L08_DILEMMA };
}
export function createL09DefaultChallengeInput(): L09ReactInput {
  return { ...DEFAULT_L09_DILEMMA };
}
export function createL10DefaultChallengeInput(): L10ContextEvalInput {
  return { ...DEFAULT_L10_DILEMMA };
}
