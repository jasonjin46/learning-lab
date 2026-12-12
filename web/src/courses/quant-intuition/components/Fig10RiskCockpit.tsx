import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  computeGevMargin,
  computeNormalMargin,
  DOC09_GEV_PRESETS,
} from '../math/riskGuardrails';

/**
 * Lesson 10 Static Figures:
 * 1) Three-layer production risk control engineering architecture (Pre-Trade -> In-Flight Exchange -> Post-Trade EVT)
 * 2) Normal VaR underestimation vs Extreme Value Theory (GEV Fréchet / POT-GPD) heavy-tail survival gap
 */
export function Fig10RiskCockpit() {
  // === Figure 1: Three-layer production risk architecture (viewBox 720x340) ===
  const w1 = 720;
  const h1 = 340;

  // === Figure 2: Normal VaR vs EVT heavy-tail survival gap (viewBox 720x345) ===
  const w2 = 720;
  const h2 = 345;
  const pad2 = { l: 64, r: 186, t: 36, b: 56 };
  const plotW2 = w2 - pad2.l - pad2.r;
  const plotH2 = h2 - pad2.t - pad2.b;

  const longPreset = DOC09_GEV_PRESETS['1d_inverse_long'];
  const shortPreset = DOC09_GEV_PRESETS['1d_inverse_short'];

  // X-axis: log10(1/p) from p=0.10 (log10=1) to p=0.001 (log10=3)
  const logMin = 1.0; // p = 10%
  const logMax = 3.0; // p = 0.1%
  const yMax2 = 80; // 80% margin
  const x2 = (p: number) =>
    pad2.l + ((Math.log10(1 / p) - logMin) / (logMax - logMin)) * plotW2;
  const y2 = (mPct: number) => pad2.t + plotH2 - (Math.min(mPct, yMax2) / yMax2) * plotH2;

  const gevLongPts: string[] = [];
  const gevShortPts: string[] = [];
  const normBlock10Pts: string[] = [];
  const norm1dPts: string[] = [];
  const gapPolyTop: string[] = [];
  const gapPolyBot: string[] = [];

  for (let i = 0; i <= 80; i++) {
    const logInvP = logMin + (i / 80) * (logMax - logMin);
    const p = Math.pow(10, -logInvP);
    const gl = computeGevMargin({
      mu: longPreset.mu,
      sigma: longPreset.sigma,
      tau: longPreset.tau,
      exceedanceProb: p,
    }).marginPct;
    const gs = computeGevMargin({
      mu: shortPreset.mu,
      sigma: shortPreset.sigma,
      tau: shortPreset.tau,
      exceedanceProb: p,
    }).marginPct;
    const nb = computeNormalMargin({
      meanPct: longPreset.normalMeanPct,
      stdPct: longPreset.normalStdPct,
      exceedanceProb: p,
      blockPeriods: 10,
      side: 'long',
    }).marginPct;
    const n1 = computeNormalMargin({
      meanPct: longPreset.normalMeanPct,
      stdPct: longPreset.normalStdPct,
      exceedanceProb: p,
      blockPeriods: 1,
      side: 'long',
    }).marginPct;

    const px = x2(p).toFixed(1);
    gevLongPts.push(`${px},${y2(gl).toFixed(1)}`);
    gevShortPts.push(`${px},${y2(gs).toFixed(1)}`);
    normBlock10Pts.push(`${px},${y2(nb).toFixed(1)}`);
    norm1dPts.push(`${px},${y2(n1).toFixed(1)}`);

    gapPolyTop.push(`${px},${y2(gl).toFixed(1)}`);
    gapPolyBot.unshift(`${px},${y2(nb).toFixed(1)}`);
  }

  // Exact benchmarks at p = 1% and p = 0.1%
  const gl01 = computeGevMargin({
    mu: longPreset.mu,
    sigma: longPreset.sigma,
    tau: longPreset.tau,
    exceedanceProb: 0.01,
  });
  const gl001 = computeGevMargin({
    mu: longPreset.mu,
    sigma: longPreset.sigma,
    tau: longPreset.tau,
    exceedanceProb: 0.001,
  });
  const gs01 = computeGevMargin({
    mu: shortPreset.mu,
    sigma: shortPreset.sigma,
    tau: shortPreset.tau,
    exceedanceProb: 0.01,
  });
  const nb01 = computeNormalMargin({
    meanPct: longPreset.normalMeanPct,
    stdPct: longPreset.normalStdPct,
    exceedanceProb: 0.01,
    blockPeriods: 10,
    side: 'long',
  });
  const n1_001 = computeNormalMargin({
    meanPct: longPreset.normalMeanPct,
    stdPct: longPreset.normalStdPct,
    exceedanceProb: 0.001,
    blockPeriods: 1,
    side: 'long',
  });

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 10-A · THREE-LAYER PRODUCTION RISK ARCHITECTURE"
        title="生产级三层风控工程架构：事前硬限额 → 事中交易所护栏 → 事后 EVT 审计"
        caption="实盘风控不是孤立的一条止损线，而是跨事前、事中、事后的闭环纵深体系：事前锁死杠杆与半凯利上限，事中把保命止损与 Reduce-Only 托管至交易所撮合层抵御断网，事后用极值理论与微结构审计持续校准杠杆天花板。"
        footnote="工程依据：Hyperliquid 链上条件单 / ADL / 30s 冷却规则 [Doc10-HL]、Bybit 10 天只减仓缓冲 [Doc11-Bybit] 与 Cheng & Deng GEV 实证 [Doc09-BTCLiq]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="生产级三层风控工程架构图">
          <defs>
            <marker
              id="qi-f10a-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink-secondary)" />
            </marker>
            <marker
              id="qi-f10a-arrow-fb"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-positive)" />
            </marker>
          </defs>

          {/* === LAYER 1: Pre-Trade === */}
          <rect
            x={16}
            y={18}
            width={206}
            height={252}
            rx={11}
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth={1.6}
          />
          <rect x={16} y={18} width={206} height={42} rx={11} fill="var(--accent-primary-soft)" />
          <text x={119} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-primary)">
            第一层 · 事前拦截
          </text>
          <text x={119} y={52} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            Pre-Trade 硬限额闸门
          </text>

          <rect x={28} y={74} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={38} y={92} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ① 硬杠杆上限 ≤ 3×
          </text>
          <text x={38} y={108} fontSize={10} fill="var(--ink-secondary)">
            锚定 GEV 1% 反向多头 32.56%
          </text>
          <text x={38} y={121} fontSize={10} fill="var(--ink-muted)">
            切断跳空瞬间穿仓路径
          </text>

          <rect x={28} y={138} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={38} y={156} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ② 半凯利与敞口集中限额
          </text>
          <text x={38} y={172} fontSize={10} fill="var(--ink-secondary)">
            ≤ 0.5 f* 防参数高估转负复利
          </text>
          <text x={38} y={185} fontSize={10} fill="var(--ink-muted)">
            限制同源币种危机相关性趋 1
          </text>

          <rect x={28} y={202} width={182} height={54} rx={7} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={38} y={220} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            设计原则：独立最高否决权
          </text>
          <text x={38} y={236} fontSize={10} fill="var(--ink-secondary)">
            策略模块无权绕过限额下单
          </text>
          <text x={38} y={249} fontSize={10} fill="var(--ink-muted)">
            拒绝 20×–100× 极端杠杆区
          </text>

          {/* Arrow 1 -> 2 */}
          <line
            x1={224}
            y1={144}
            x2={252}
            y2={144}
            stroke="var(--ink-secondary)"
            strokeWidth={2}
            markerEnd="url(#qi-f10a-arrow)"
          />

          {/* === LAYER 2: In-Flight Exchange Guardrails === */}
          <rect
            x={257}
            y={18}
            width={206}
            height={252}
            rx={11}
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
            strokeWidth={1.6}
          />
          <rect x={257} y={18} width={206} height={42} rx={11} fill="var(--accent-warning-soft)" />
          <text x={360} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-warning)">
            第二层 · 事中硬护栏
          </text>
          <text x={360} y={52} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            交易所撮合层防断网托管
          </text>

          <rect x={269} y={74} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={279} y={92} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ③ 原生止损 + Reduce-Only
          </text>
          <text x={279} y={108} fontSize={10} fill="var(--ink-secondary)">
            开仓即挂撮合层，断网独立触发
          </text>
          <text x={279} y={121} fontSize={10} fill="var(--ink-muted)">
            只减不加，杜绝撞车反手开裸仓
          </text>

          <rect x={269} y={138} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={279} y={156} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ④ 单日熔断与阶梯降仓
          </text>
          <text x={279} y={172} fontSize={10} fill="var(--ink-secondary)">
            24h 亏 −5% 停机；回撤 −10% 减半
          </text>
          <text x={279} y={185} fontSize={10} fill="var(--ink-muted)">
            −18% 降至 25%，严禁逆势补仓
          </text>

          <rect x={269} y={202} width={182} height={54} rx={7} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={279} y={220} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            断网暗坑警示
          </text>
          <text x={279} y={236} fontSize={10} fill="var(--ink-secondary)">
            本地脚本 / 浏览器 Chase 单在
          </text>
          <text x={279} y={249} fontSize={10} fill="var(--ink-secondary)">
            API 限流与关页时立刻失联
          </text>

          {/* Arrow 2 -> 3 */}
          <line
            x1={465}
            y1={144}
            x2={493}
            y2={144}
            stroke="var(--ink-secondary)"
            strokeWidth={2}
            markerEnd="url(#qi-f10a-arrow)"
          />

          {/* === LAYER 3: Post-Trade EVT Audit === */}
          <rect
            x={498}
            y={18}
            width={206}
            height={252}
            rx={11}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth={1.6}
          />
          <rect x={498} y={18} width={206} height={42} rx={11} fill="var(--accent-positive-soft)" />
          <text x={601} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-positive)">
            第三层 · 事后与尾部审计
          </text>
          <text x={601} y={52} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            极值理论 EVT 与微结构巡检
          </text>

          <rect x={510} y={74} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={520} y={92} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ⑤ EVT 保证金压力校准
          </text>
          <text x={520} y={108} fontSize={10} fill="var(--ink-secondary)">
            拟合 Fréchet GEV / POT 肥尾
          </text>
          <text x={520} y={121} fontSize={10} fill="var(--ink-muted)">
            替换失效的正态 3σ VaR 模型
          </text>

          <rect x={510} y={138} width={182} height={54} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={520} y={156} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            ⑥ 交易所微结构暗礁监控
          </text>
          <text x={520} y={172} fontSize={10} fill="var(--ink-secondary)">
            ADL 赢家排队 · 30s 冷却悬崖
          </text>
          <text x={520} y={185} fontSize={10} fill="var(--ink-muted)">
            Mark 退化 LTP · 资金费切 1h
          </text>

          <rect x={510} y={202} width={182} height={54} rx={7} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={520} y={220} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            ⑦ 止损滑点与噪音复盘
          </text>
          <text x={520} y={236} fontSize={10} fill="var(--ink-secondary)">
            阈值匹配日波，防过窄反复洗出
          </text>
          <text x={520} y={249} fontSize={10} fill="var(--ink-muted)">
            兼顾跳空市价滑点 vs 限价踏空
          </text>

          {/* Bottom closed feedback loop from Layer 3 -> Layer 1 */}
          <path
            d="M 601 272 L 601 306 L 119 306 L 119 276"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            markerEnd="url(#qi-f10a-arrow-fb)"
          />
          <rect
            x={226}
            y={293}
            width={268}
            height={24}
            rx={12}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
          />
          <text x={360} y={309} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            闭环校准：EVT 尾部压力结果回灌事前硬杠杆上限
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 10-B · NORMAL VAR VS EVT HEAVY-TAIL SURVIVAL GAP"
        title="正态 VaR 低估与极值理论（GEV / POT）肥尾生存缺口对比"
        caption={`日频抽样（10 天监测窗口）下，随目标窗口违约概率 p 从 10% 收紧至 0.1%，正态模型按缓慢对数增速平缓抬升，而比特币反向多头极值曲线（Fréchet GEV，τ = 0.3102）呈幂律发散：1% 安全线即需 ${gl01.marginPct.toFixed(2)}%（约 3×），0.1% 更飙至 ${gl001.marginPct.toFixed(2)}%（低于 1.4×），两曲线间红色阴影即高杠杆账户被黑天鹅击穿的生存缺口。`}
        footnote="公式：MD_GEV(p) = μ + (σ/τ)[(−ln(1−p))^(−τ) − 1]（日频 10 天监测块 Coles Fréchet 四位小数参数算得 p=0.1% 为 72.11%，原论文表舍入印为 72.10%；与 POT / GPD 共享同阶幂律厚尾行为）。数据来源：[Doc09-BTCLiq, Tables 2–3]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="正态 VaR 与极值理论肥尾保证金生存缺口曲线">
          {/* Shaded survival gap between GEV Long and 10d-aligned Normal VaR */}
          <polygon
            points={[...gapPolyTop, ...gapPolyBot].join(' ')}
            fill="var(--accent-danger-soft)"
            opacity={0.78}
          />

          {/* Horizontal grid */}
          {[0, 20, 40, 60, 80].map((mv) => (
            <g key={mv}>
              <line
                x1={pad2.l}
                y1={y2(mv)}
                x2={w2 - pad2.r}
                y2={y2(mv)}
                stroke="var(--chart-grid)"
                strokeWidth={0.9}
              />
              <text
                x={pad2.l - 8}
                y={y2(mv) + 4}
                textAnchor="end"
                fontSize={11}
                fill="var(--ink-muted)"
              >
                {mv}%
              </text>
            </g>
          ))}

          {/* Log-spaced exceedance prob ticks */}
          {[0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001].map((pv) => (
            <g key={pv}>
              <line
                x1={x2(pv)}
                y1={pad2.t}
                x2={x2(pv)}
                y2={pad2.t + plotH2}
                stroke={pv === 0.01 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={pv === 0.01 ? '4 3' : undefined}
                strokeWidth={pv === 0.01 ? 1.3 : 0.8}
              />
              <text
                x={x2(pv)}
                y={pad2.t + plotH2 + 18}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={pv === 0.01 || pv === 0.001 ? 700 : 400}
                fill={pv === 0.01 || pv === 0.001 ? 'var(--ink-primary)' : 'var(--ink-muted)'}
              >
                {pv >= 0.01 ? `${(pv * 100).toFixed(0)}%` : `${(pv * 100).toFixed(1)}%`}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line
            x1={pad2.l}
            y1={pad2.t + plotH2}
            x2={w2 - pad2.r}
            y2={pad2.t + plotH2}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />
          <line
            x1={pad2.l}
            y1={pad2.t}
            x2={pad2.l}
            y2={pad2.t + plotH2}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />

          {/* Curves */}
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.8}
            points={gevLongPts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth={2.2}
            points={gevShortPts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
            strokeDasharray="6 3"
            points={normBlock10Pts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.6}
            strokeDasharray="3 3"
            points={norm1dPts.join(' ')}
          />

          {/* Key data points */}
          <circle cx={x2(0.01)} cy={y2(gl01.marginPct)} r={5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text
            x={x2(0.01) - 8}
            y={y2(gl01.marginPct) - 10}
            textAnchor="end"
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            GEV 多头 1%：{gl01.marginPct.toFixed(2)}% (~3.1×)
          </text>

          <circle cx={x2(0.001)} cy={y2(gl001.marginPct)} r={5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text
            x={x2(0.001) - 8}
            y={y2(gl001.marginPct) + 4}
            textAnchor="end"
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            0.1%：{gl001.marginPct.toFixed(2)}% (&lt;1.4×)
          </text>

          <circle cx={x2(0.01)} cy={y2(gs01.marginPct)} r={4.2} fill="var(--accent-warning)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text
            x={x2(0.01) + 8}
            y={y2(gs01.marginPct) - 6}
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-warning)"
          >
            GEV 空头 {gs01.marginPct.toFixed(2)}%
          </text>

          <circle cx={x2(0.01)} cy={y2(nb01.marginPct)} r={4.2} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text
            x={x2(0.01) - 8}
            y={y2(nb01.marginPct) + 16}
            textAnchor="end"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            10日正态 {nb01.marginPct.toFixed(2)}%
          </text>

          {/* Survival gap label */}
          <text
            x={x2(0.0025)}
            y={y2(36)}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            肥尾生存缺口
          </text>
          <text
            x={x2(0.0025)}
            y={y2(36) + 14}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ink-secondary)"
          >
            正态低估逾 54% ~ 近 5×
          </text>

          {/* Right legend panel */}
          <g transform={`translate(${w2 - pad2.r + 12}, ${pad2.t})`}>
            <text x={0} y={14} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
              曲线图例（BitMEX 1d）
            </text>

            <line x1={0} y1={32} x2={16} y2={32} stroke="var(--accent-danger)" strokeWidth={2.8} />
            <text x={20} y={36} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
              GEV 反向多头 (τ=0.31)
            </text>
            <text x={20} y={50} fontSize={10} fill="var(--ink-muted)">
              叠加抵押品贬值双杀
            </text>

            <line x1={0} y1={72} x2={16} y2={72} stroke="var(--accent-warning)" strokeWidth={2.2} />
            <text x={20} y={76} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
              GEV 反向空头 (τ=0.14)
            </text>
            <text x={20} y={90} fontSize={10} fill="var(--ink-muted)">
              1% 需 21.01% (~4.8×)
            </text>

            <line x1={0} y1={112} x2={16} y2={112} stroke="var(--accent-primary)" strokeWidth={2.2} strokeDasharray="5 3" />
            <text x={20} y={116} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
              正态 VaR（对齐 10d）
            </text>
            <text x={20} y={130} fontSize={10} fill="var(--ink-muted)">
              1% 仅 {nb01.marginPct.toFixed(2)}%（低估 54%）
            </text>

            <line x1={0} y1={152} x2={16} y2={152} stroke="var(--ink-muted)" strokeWidth={1.6} strokeDasharray="3 3" />
            <text x={20} y={156} fontSize={10.5} fontWeight={600} fill="var(--ink-secondary)">
              单日正态 VaR
            </text>
            <text x={20} y={170} fontSize={10} fill="var(--ink-muted)">
              0.1% 仅 {n1_001.marginPct.toFixed(1)}%（低估近 5×）
            </text>

            <rect
              x={0}
              y={188}
              width={160}
              height={64}
              rx={7}
              fill="var(--bg-subtle)"
              stroke="var(--border-subtle)"
            />
            <text x={8} y={206} fontSize={10.5} fontWeight={700} fill="var(--ink-primary)">
              为什么正态必然失灵？
            </text>
            <text x={8} y={222} fontSize={10} fill="var(--ink-secondary)">
              BTC 5m 峰度达 434.28，
            </text>
            <text x={8} y={237} fontSize={10} fill="var(--ink-secondary)">
              尾部服从幂律而非指数衰减。
            </text>
          </g>

          {/* Axis labels */}
          <text
            x={pad2.l + plotW2 / 2}
            y={h2 - 12}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
          >
            目标尾部违约/强平概率 p（对数坐标，越往右越极端）
          </text>
          <text
            x={18}
            y={pad2.t + plotH2 / 2}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
            transform={`rotate(-90 18 ${pad2.t + plotH2 / 2})`}
          >
            所需最低保证金比例 (%)
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
