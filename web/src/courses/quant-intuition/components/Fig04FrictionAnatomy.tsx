import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  computeAnnualTurnoverCost,
  computeClampedFundingRate,
  computeKinkedPriceImpact,
} from '../math/friction';

/**
 * Lesson 4 Static Figures:
 * 1) Trading friction decomposition & capacity wall (Maker/Taker 2.75x fee gap, turnover multiplier, 3x impact jump)
 * 2) Perpetual funding rate Clamp deadband function & Carry counterfactual reversal
 */
export function Fig04FrictionAnatomy() {
  // === Figure 1: Friction decomposition (left) + Kinked Capacity Wall (right) ===
  const w1 = 720;
  const h1 = 345;

  // Left panel: Annual explicit fee vs daily round-trips (Maker 0.020% vs Taker 0.055%)
  const lPad = { x0: 56, x1: 332, y0: 158, y1: 288 };
  const maxTrips = 3;
  const maxCost = 1.3; // 130%
  const lx = (t: number) => lPad.x0 + (t / maxTrips) * (lPad.x1 - lPad.x0);
  const ly = (c: number) => lPad.y1 - (Math.min(c, maxCost) / maxCost) * (lPad.y1 - lPad.y0);

  const makerPts: string[] = [];
  const takerPts: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const trips = (i / 30) * maxTrips;
    const annualTurns = trips * 365;
    const cMaker = computeAnnualTurnoverCost(0.0002, 1, annualTurns);
    const cTaker = computeAnnualTurnoverCost(0.00055, 1, annualTurns);
    makerPts.push(`${lx(trips).toFixed(1)},${ly(cMaker).toFixed(1)}`);
    takerPts.push(`${lx(trips).toFixed(1)},${ly(cTaker).toFixed(1)}`);
  }
  const costTaker2 = computeAnnualTurnoverCost(0.00055, 1, 2 * 365); // 80.3%
  const costMaker2 = computeAnnualTurnoverCost(0.0002, 1, 2 * 365); // 29.2%

  // Right panel: Kinked arbitrage capacity price impact (slope jump 3x: eta=1, lambda=2 => (eta+lambda)/eta = 3)
  const rPad = { x0: 416, x1: 696, y0: 62, y1: 256 };
  const thetaMax = 10;
  const kinkParams = { eta: 1 / 0.094, lambda: 2 / 0.094, costK: 0.0, arbCapacity: 1.85 };
  // At arbCapacity = 1.85, theta* = (1 + 1/2) * 1.85 = 2.775 -> scale nicely to theta in [0, 6]
  const tMax = 6;
  const kinkRef = computeKinkedPriceImpact({ ...kinkParams, demandTheta: 0 });
  const thetaStar = kinkRef.kinkThresholdThetaStar;
  const rhoMax = computeKinkedPriceImpact({ ...kinkParams, demandTheta: tMax }).rho;
  const rx = (th: number) => rPad.x0 + (th / tMax) * (rPad.x1 - rPad.x0);
  const ry = (rho: number) => rPad.y1 - (rho / (rhoMax * 1.28)) * (rPad.y1 - rPad.y0);

  const impactPts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const th = (i / 60) * tMax;
    const res = computeKinkedPriceImpact({ ...kinkParams, demandTheta: th });
    impactPts.push(`${rx(th).toFixed(1)},${ry(res.rho).toFixed(1)}`);
  }
  const rhoKink = computeKinkedPriceImpact({ ...kinkParams, demandTheta: thetaStar }).rho;
  // Counterfactual linear extension without capacity wall
  const linearRhoEnd = thetaMax > 0 ? (tMax / thetaStar) * rhoKink : 0;

  // === Figure 2: Funding Rate Clamp Deadband (left) + Carry Counterfactual (right) ===
  const w2 = 720;
  const h2 = 340;
  const fPad = { x0: 62, x1: 410, y0: 44, y1: 280 };
  const pMin = -0.0012; // -0.12%
  const pMax = 0.0014; // +0.14%
  const rMin = -0.0009; // -0.09%
  const rMax = 0.0011; // +0.11%

  const fx = (p: number) => fPad.x0 + ((p - pMin) / (pMax - pMin)) * (fPad.x1 - fPad.x0);
  const fy = (r: number) => fPad.y1 - ((r - rMin) / (rMax - rMin)) * (fPad.y1 - fPad.y0);

  const clampPts: string[] = [];
  for (let i = 0; i <= 130; i++) {
    const p = pMin + (i / 130) * (pMax - pMin);
    const res = computeClampedFundingRate({ premiumIndex: p, venue: 'binance' });
    clampPts.push(`${fx(p).toFixed(1)},${fy(res.rate8h).toFixed(1)}`);
  }

  // Right counterfactual bars (annualized funding mean)
  const carryBars = [
    {
      label: 'BTC 真实均值',
      sub: '含 Clamp (I=+0.01%)',
      val: 15.3,
      color: 'var(--accent-positive)',
    },
    {
      label: 'BTC 去 Clamp',
      sub: '纯线性溢价反事实',
      val: -3.9,
      color: 'var(--accent-danger)',
    },
    {
      label: 'BNBUSDT 均值',
      sub: '样本唯一 I = 0',
      val: -0.1,
      color: 'var(--accent-warning)',
    },
    {
      label: 'BNB 静态 Carry',
      sub: '买现货+空永续年化',
      val: -5.14,
      color: 'var(--accent-danger)',
    },
  ];
  const bxZero = 556;
  const bScale = 6.2; // px per percentage point

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 04-A · FRICTION ANATOMY & CAPACITY WALL"
        title="交易摩擦分解：费率剪刀差、换手杠杆乘数与容量触顶 3 倍冲击"
        caption="左侧展示 Maker/Taker 2.75 倍显性费率差如何被高频换手放大（日均 2 次 Taker 吃单年耗 80.3%，且杠杆同步放大费用无法摊薄）；右侧呈现套利保证金触顶后，主动订单流冲击由 0.031 bp 骤升 3 倍至 0.094 bp 的折线供给墙。"
        footnote="来源：Bybit 非 VIP 费率规则 [Doc11-Bybit]、Harvey 换手公式 [Doc06-VolTarget] 及 He et al. Table 12 (N=22,129 个 8h 周期) [Doc07-PerpFund]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="交易摩擦分解与套利容量墙价格冲击图">
          {/* Panel dividers */}
          <rect
            x={14}
            y={12}
            width={338}
            height={320}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <rect
            x={366}
            y={12}
            width={340}
            height={320}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          {/* === LEFT PANEL === */}
          <text x={28} y={36} fontSize={13} fontWeight={700} fill="var(--ink-primary)">
            A. Maker / Taker 费率差与换手乘数
          </text>

          {/* Horizontal fee rate comparison bars */}
          <text x={28} y={60} fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            Bybit 非 VIP 单边费率（2.75 倍剪刀差）
          </text>
          {/* Maker bar */}
          <text x={28} y={82} fontSize={11} fill="var(--accent-positive)" fontWeight={600}>
            Maker 挂单
          </text>
          <rect x={102} y={71} width={62} height={15} rx={4} fill="var(--accent-positive)" />
          <text x={170} y={82} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            0.020%（须勾 Post-Only）
          </text>

          {/* Taker bar */}
          <text x={28} y={104} fontSize={11} fill="var(--accent-danger)" fontWeight={600}>
            Taker 吃单
          </text>
          <rect x={102} y={93} width={170} height={15} rx={4} fill="var(--accent-danger)" />
          <text x={278} y={104} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            0.055%
          </text>

          <rect
            x={28}
            y={116}
            width={310}
            height={24}
            rx={6}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={183} y={132} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            杠杆乘数律：5× 杠杆 ⇒ 成交额与摩擦同步 ×5，无法摊薄
          </text>

          {/* Turnover cost line chart */}
          {[0, 0.4, 0.8, 1.2].map((cv) => (
            <g key={cv}>
              <line
                x1={lPad.x0}
                y1={ly(cv)}
                x2={lPad.x1}
                y2={ly(cv)}
                stroke="var(--chart-grid)"
                strokeWidth={0.9}
              />
              <text
                x={lPad.x0 - 6}
                y={ly(cv) + 4}
                textAnchor="end"
                fontSize={10.5}
                fill="var(--ink-muted)"
              >
                {Math.round(cv * 100)}%
              </text>
            </g>
          ))}
          {[0, 1, 2, 3].map((tr) => (
            <g key={tr}>
              <line
                x1={lx(tr)}
                y1={lPad.y0}
                x2={lx(tr)}
                y2={lPad.y1}
                stroke="var(--chart-grid)"
                strokeWidth={0.8}
              />
              <text
                x={lx(tr)}
                y={lPad.y1 + 15}
                textAnchor="middle"
                fontSize={10.5}
                fill="var(--ink-muted)"
              >
                {tr} 次/日
              </text>
            </g>
          ))}
          <line
            x1={lPad.x0}
            y1={lPad.y1}
            x2={lPad.x1}
            y2={lPad.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.3}
          />
          <line
            x1={lPad.x0}
            y1={lPad.y0}
            x2={lPad.x0}
            y2={lPad.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.3}
          />

          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.4}
            points={takerPts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={2.4}
            points={makerPts.join(' ')}
          />

          {/* 2 round-trips/day markers */}
          <circle cx={lx(2)} cy={ly(costTaker2)} r={4.5} fill="var(--accent-danger)" />
          <text
            x={lx(2) - 6}
            y={ly(costTaker2) - 8}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            Taker {(costTaker2 * 100).toFixed(1)}%/年
          </text>
          <circle cx={lx(2)} cy={ly(costMaker2)} r={4.5} fill="var(--accent-positive)" />
          <text
            x={lx(2) + 6}
            y={ly(costMaker2) + 4}
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            Maker {(costMaker2 * 100).toFixed(1)}%
          </text>

          <text
            x={(lPad.x0 + lPad.x1) / 2}
            y={320}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-secondary)"
          >
            日均开平往返次数（1× 敞口，仅计显性手续费）
          </text>

          {/* === RIGHT PANEL: Kinked Capacity Wall === */}
          <text x={382} y={36} fontSize={13} fontWeight={700} fill="var(--ink-primary)">
            B. 套利容量墙与 3 倍价格冲击跃升
          </text>

          {/* Slack vs Binding zone background */}
          <rect
            x={rPad.x0}
            y={rPad.y0}
            width={rx(thetaStar) - rPad.x0}
            height={rPad.y1 - rPad.y0}
            fill="var(--accent-positive-soft)"
            opacity={0.45}
          />
          <rect
            x={rx(thetaStar)}
            y={rPad.y0}
            width={rPad.x1 - rx(thetaStar)}
            height={rPad.y1 - rPad.y0}
            fill="var(--accent-danger-soft)"
            opacity={0.5}
          />

          {/* Kink vertical dashed wall */}
          <line
            x1={rx(thetaStar)}
            y1={rPad.y0}
            x2={rx(thetaStar)}
            y2={rPad.y1}
            stroke="var(--accent-danger)"
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />
          <text
            x={rx(thetaStar)}
            y={rPad.y0 - 8}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            套利保证金触顶拐点 θ*
          </text>

          {/* Axes */}
          <line
            x1={rPad.x0}
            y1={rPad.y1}
            x2={rPad.x1}
            y2={rPad.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.3}
          />
          <line
            x1={rPad.x0}
            y1={rPad.y0}
            x2={rPad.x0}
            y2={rPad.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.3}
          />

          {/* Constant-slippage naive linear extrapolation */}
          <line
            x1={rx(thetaStar)}
            y1={ry(rhoKink)}
            x2={rx(tMax)}
            y2={ry(linearRhoEnd)}
            stroke="var(--ink-muted)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />
          <text
            x={rPad.x1 - 6}
            y={ry(linearRhoEnd) + 16}
            textAnchor="end"
            fontSize={10.5}
            fill="var(--ink-muted)"
          >
            恒定滑点天真假设
          </text>

          {/* True kinked supply impact curve */}
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.8}
            strokeLinejoin="round"
            points={impactPts.join(' ')}
          />
          <circle
            cx={rx(thetaStar)}
            cy={ry(rhoKink)}
            r={5}
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth={2}
          />

          {/* Slope annotations */}
          <text
            x={rPad.x0 + 8}
            y={rPad.y1 - 86}
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            资本松弛区
          </text>
          <text x={rPad.x0 + 8} y={rPad.y1 - 70} fontSize={11} fill="var(--ink-secondary)">
            斜率 1/(η+Λ)
          </text>
          <text
            x={rPad.x0 + 8}
            y={rPad.y1 - 54}
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            冲击 0.031 bp
          </text>

          <text
            x={rx(thetaStar) + 6}
            y={rPad.y0 + 15}
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            资本紧绷区（斜率 ×3）
          </text>
          <text
            x={rx(thetaStar) + 6}
            y={rPad.y0 + 30}
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            冲击跃升至 0.094 bp
          </text>
          <text
            x={rx(thetaStar) + 6}
            y={rPad.y0 + 44}
            fontSize={10}
            fill="var(--ink-secondary)"
          >
            斜率 1/η（仅靠终端对手方）
          </text>

          {/* Bottom crisis spread badge */}
          <rect
            x={382}
            y={274}
            width={310}
            height={44}
            rx={6}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={392} y={292} fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            实盘危机叠加效应（2020-03-12 暴跌日）：
          </text>
          <text x={392} y={308} fontSize={11} fill="var(--ink-secondary)">
            BTC 有效价差由常态 0.11 bps 飙升逾 10× 至 5.95 bps
          </text>

          <text
            x={(rPad.x0 + rPad.x1) / 2}
            y={rPad.y1 + 14}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink-muted)"
          >
            主动杠杆净需求冲击 θ →
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 04-B · CLAMP DEADBAND & CARRY REVERSAL"
        title="资金费率 Clamp 中心死区与 Carry 反事实翻转"
        caption="左图：当 8 小时平均溢价 P 落入 [-0.04%, +0.06%] 死区时，Binance 公式将其精确锁死在 +0.01%/8h（年化 +10.95%），占主流币 41.7%–50.4% 的结算。右图：剥离该制度死区后，BTC 平均资费由 +15.3% 反转为 -3.9%，而唯一 I=0 的 BNBUSDT 静态吃资费全样本录得 -5.14%。"
        footnote="公式：F_8h = P + clamp(0.01% − P, −0.05%, +0.05%)。实证来源：Binance 2020–2024 面板 [Doc07-PerpFund, p.35–39, Table B.1]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="永续资金费率 Clamp 死区函数图与 Carry 反事实翻转对比">
          {/* Left panel container */}
          <rect
            x={12}
            y={10}
            width={412}
            height={320}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          {/* Right panel container */}
          <rect
            x={436}
            y={10}
            width={272}
            height={320}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          <text x={26} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. Binance 8h 资金费率 Clamp 阶梯死区函数
          </text>

          {/* Deadband shaded vertical band [-0.04%, +0.06%] */}
          <rect
            x={fx(-0.0004)}
            y={fPad.y0}
            width={fx(0.0006) - fx(-0.0004)}
            height={fPad.y1 - fPad.y0}
            fill="var(--accent-primary-soft)"
            opacity={0.75}
          />
          <line
            x1={fx(-0.0004)}
            y1={fPad.y0}
            x2={fx(-0.0004)}
            y2={fPad.y1}
            stroke="var(--accent-primary-border)"
            strokeDasharray="4 3"
          />
          <line
            x1={fx(0.0006)}
            y1={fPad.y0}
            x2={fx(0.0006)}
            y2={fPad.y1}
            stroke="var(--accent-primary-border)"
            strokeDasharray="4 3"
          />

          {/* Grid & axes */}
          {[-0.0008, -0.0004, 0, 0.0001, 0.0005, 0.0009].map((rv) => (
            <g key={rv}>
              <line
                x1={fPad.x0}
                y1={fy(rv)}
                x2={fPad.x1}
                y2={fy(rv)}
                stroke={rv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={rv === 0 ? 1.4 : 0.8}
              />
              {rv !== 0.0001 && (
                <text
                  x={fPad.x0 - 6}
                  y={fy(rv) + 4}
                  textAnchor="end"
                  fontSize={10.5}
                  fill="var(--ink-muted)"
                >
                  {rv > 0 ? `+${(rv * 100).toFixed(2)}%` : `${(rv * 100).toFixed(2)}%`}
                </text>
              )}
            </g>
          ))}
          {[-0.001, -0.0004, 0, 0.0006, 0.0012].map((pv) => (
            <g key={pv}>
              <line
                x1={fx(pv)}
                y1={fPad.y0}
                x2={fx(pv)}
                y2={fPad.y1}
                stroke={pv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={pv === 0 ? 1.2 : 0.7}
              />
              <text
                x={fx(pv)}
                y={fPad.y1 + 15}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={pv === -0.0004 || pv === 0.0006 ? 700 : 400}
                fill={
                  pv === -0.0004 || pv === 0.0006 ? 'var(--accent-primary)' : 'var(--ink-muted)'
                }
              >
                {pv > 0 ? `+${(pv * 100).toFixed(2)}%` : `${(pv * 100).toFixed(2)}%`}
              </text>
            </g>
          ))}

          {/* Linear counterfactual F = P */}
          <line
            x1={fx(-0.0009)}
            y1={fy(-0.0009)}
            x2={fx(0.0011)}
            y2={fy(0.0011)}
            stroke="var(--ink-muted)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <text
            x={fx(0.00115)}
            y={fy(0.00098)}
            textAnchor="end"
            fontSize={10.5}
            fill="var(--ink-muted)"
          >
            纯线性 F = P
          </text>

          {/* Clamped funding curve */}
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={3}
            strokeLinejoin="round"
            points={clampPts.join(' ')}
          />

          {/* Deadband lock endpoints */}
          <circle cx={fx(-0.0004)} cy={fy(0.0001)} r={4.5} fill="var(--accent-primary)" />
          <circle cx={fx(0.0006)} cy={fy(0.0001)} r={4.5} fill="var(--accent-primary)" />

          {/* Callouts inside left chart (strictly inside deadband column width) */}
          <text
            x={fx(0.0001)}
            y={fPad.y0 + 16}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            死区 [-0.04%, +0.06%]
          </text>
          <text
            x={fx(0.0001)}
            y={fPad.y0 + 31}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink-secondary)"
          >
            锁死 F = +0.01%/8h
          </text>
          <text
            x={fx(0.0001)}
            y={fPad.y0 + 45}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ink-secondary)"
          >
            （年化 +10.95%）
          </text>
          <line
            x1={fx(0.00004)}
            y1={fy(0.0001) - 28}
            x2={fx(0.00004)}
            y2={fy(0.0001) - 5}
            stroke="var(--accent-primary)"
            strokeWidth={1.1}
            strokeDasharray="2 2"
          />
          <text
            x={fx(0.00004)}
            y={fy(0.0001) - 46}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            41.7%–50.4% 结算
          </text>
          <text
            x={fx(0.00004)}
            y={fy(0.0001) - 32}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            落在此水平平台
          </text>
          <text
            x={fx(-0.00036)}
            y={fy(-0.00055)}
            fontSize={10.5}
            fontWeight={600}
            fill="var(--accent-warning)"
          >
            轻度贴水时多头仍须付费
          </text>

          <text
            x={(fPad.x0 + fPad.x1) / 2}
            y={316}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-secondary)"
          >
            8 小时时间加权平均溢价指数 P
          </text>

          {/* === RIGHT PANEL: Counterfactual Bar Chart === */}
          <text x={450} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 年化资费反事实翻转
          </text>

          {/* Zero axis */}
          <line
            x1={bxZero}
            y1={52}
            x2={bxZero}
            y2={236}
            stroke="var(--chart-axis)"
            strokeWidth={1.4}
          />
          <text x={bxZero} y={249} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            0%
          </text>

          {carryBars.map((bar, idx) => {
            const yTop = 62 + idx * 45;
            const barW = Math.max(3, Math.abs(bar.val) * bScale);
            const barX = bar.val >= 0 ? bxZero : bxZero - barW;
            const valStr = bar.val > 0 ? `+${bar.val.toFixed(1)}%` : `${bar.val.toFixed(1)}%`;
            return (
              <g key={bar.label}>
                <text x={450} y={yTop} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
                  {bar.label}
                </text>
                <text x={450} y={yTop + 13} fontSize={10} fill="var(--ink-muted)">
                  {bar.sub}
                </text>
                <rect x={barX} y={yTop + 17} width={barW} height={14} rx={3} fill={bar.color} />
                <text
                  x={bar.val >= 0 ? barX + barW + 5 : barX - 5}
                  y={yTop + 28}
                  textAnchor={bar.val >= 0 ? 'start' : 'end'}
                  fontSize={11}
                  fontWeight={700}
                  fill={bar.color}
                >
                  {valStr}
                </text>
              </g>
            );
          })}

          {/* Bottom impact summary box */}
          <rect
            x={448}
            y={258}
            width={248}
            height={60}
            rx={6}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={458} y={276} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            忽视 Clamp 死区的实盘代价：
          </text>
          <text x={458} y={293} fontSize={10.5} fill="var(--ink-secondary)">
            • 锚点偏离 +54.75%/年，SR 11.65 → 6.06
          </text>
          <text x={458} y={309} fontSize={10.5} fill="var(--ink-secondary)">
            • BNBUSDT (I=0) 静态 Carry 回撤 −33.61%
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
