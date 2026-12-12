import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  ampleReservesCorridor,
  FED_BOX_35_BASELINE_2020_06_24,
  fedBalanceSheetIdentity,
  simulateLaggedTransmission,
  taylorRuleBenchmark,
} from '../math/centralBankToolbox';

export function Fig04CentralBankToolbox() {
  // Figure 1: Ample-reserves corridor computed strictly via ampleReservesCorridor()
  const onRrp = 0.053; // 5.30%
  const iorb = 0.054; // 5.40%
  const discount = 0.055; // 5.50%
  const ampleOp = ampleReservesCorridor(iorb, onRrp, discount, 1.8);
  const scarceOp = ampleReservesCorridor(iorb, onRrp, discount, 0.42);
  const bs2020 = fedBalanceSheetIdentity(
    FED_BOX_35_BASELINE_2020_06_24.assets,
    FED_BOX_35_BASELINE_2020_06_24.nonReserveLiab,
  );

  // Corridor plot geometry
  const cL = 62;
  const cR = 690;
  const cT = 34;
  const cB = 248;
  const cW = cR - cL;
  const cH = cB - cT;
  const xMin = 0.05;
  const xMax = 2.4;
  const rMin = 0.052;
  const rMax = 0.0562;

  const cx = (ratio: number) => cL + ((ratio - xMin) / (xMax - xMin)) * cW;
  const cy = (rate: number) => cB - ((rate - rMin) / (rMax - rMin)) * cH;

  const demandPoly = ampleOp.demandCurvePoints
    .map((pt) => `${cx(pt.reserveSupplyRatio).toFixed(1)},${cy(pt.effr).toFixed(1)}`)
    .join(' ');

  // Figure 2 Left Panel: 1-3 year lagged monetary transmission (+200 bps tightening)
  const lagSim = simulateLaggedTransmission(6.0, 1.0, 200, 4, 16);
  const lL = 56;
  const lR = 342;
  const lT = 50;
  const lB = 258;
  const lW = lR - lL;
  const lH = lB - lT;
  const lx = (q: number) => lL + (q / 16) * lW;
  const ly = (val: number) => lB - ((val - -2.5) / (6.5 - -2.5)) * lH;

  const infPath = lagSim.points
    .map((p) => `${lx(p.quarter).toFixed(1)},${ly(p.inflation).toFixed(1)}`)
    .join(' ');
  const gapPath = lagSim.points
    .map((p) => `${lx(p.quarter).toFixed(1)},${ly(p.outputGap).toFixed(1)}`)
    .join(' ');

  // Figure 2 Right Panel: Taylor Principle slope comparison (external teaching benchmark)
  const rL = 424;
  const rR = 696;
  const rT = 50;
  const rB = 258;
  const rW = rR - rL;
  const rH = rB - rT;
  const tx = (pi: number) => rL + (pi / 8) * rW;
  const ty = (iVal: number) => rB - (Math.min(12, Math.max(0, iVal)) / 12) * rH;

  const piGrid = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const taylorGoodPts = piGrid
    .map((pi) => {
      const res = taylorRuleBenchmark(2.0, pi, 2.0, 0, 0.5, 0.5, 0);
      return `${tx(pi).toFixed(1)},${ty(res.clampedRate).toFixed(1)}`;
    })
    .join(' ');
  const taylorNeutralPts = piGrid
    .map((pi) => {
      const res = taylorRuleBenchmark(2.0, pi, 2.0, 0, 0, 0.5, 0);
      return `${tx(pi).toFixed(1)},${ty(res.clampedRate).toFixed(1)}`;
    })
    .join(' ');
  const taylorWeakPts = piGrid
    .map((pi) => {
      const res = taylorRuleBenchmark(2.0, pi, 2.0, 0, -0.5, 0.5, 0);
      return `${tx(pi).toFixed(1)},${ty(res.clampedRate).toFixed(1)}`;
    })
    .join(' ');

  const taylorGood6 = taylorRuleBenchmark(2.0, 6.0, 2.0, 0, 0.5, 0.5, 0);
  const taylorWeak6 = taylorRuleBenchmark(2.0, 6.0, 2.0, 0, -0.5, 0.5, 0);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · AMPLE-RESERVES INTEREST RATE CORRIDOR"
        title="现代美联储充裕准备金利率走廊架构（双底板 + 贴现窗上限）"
        caption={
          <>
            当银行准备金位于充裕平坦区（横轴 <span className="mono">≥ 1.1x</span>）时，有效联邦基金利率{' '}
            <span className="mono">EFFR ({(ampleOp.effr * 100).toFixed(2)}%)</span> 稳定运行在{' '}
            <span className="mono">ON RRP ({(onRrp * 100).toFixed(2)}%)</span> 与{' '}
            <span className="mono">IORB ({(iorb * 100).toFixed(2)}%)</span> 围成的双底板带内；仅当缩表或{' '}
            <span className="mono">TGA</span> 抽水将准备金压入左侧稀缺区（如 2019 年 9 月约{' '}
            <span className="mono">$1.5T</span>）时，利率才会沿陡峭需求曲线急升逼近贴现窗上限{' '}
            <span className="mono">{(discount * 100).toFixed(2)}%</span>。
          </>
        }
        footnote={`Box 3.5 (2020-06-24) 会计恒等式：Reserves ($${bs2020.reserves}B) ≡ Assets ($${bs2020.totalAssets}B) − Currency ($${bs2020.nonReserveLiab.currency}B) − TGA ($${bs2020.nonReserveLiab.tga}B) − Other ($${bs2020.nonReserveLiab.other}B)。来源：[Doc04-Fed-Explained, p.29, 39-47]。`}
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="充裕准备金利率走廊架构图，展示贴现窗上限、IORB银行主底、ON RRP非银底板与EFFR需求曲线"
        >
          {/* Plot background */}
          <rect
            x={cL}
            y={cT}
            width={cW}
            height={cH}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Three Regime Bands */}
          <rect
            x={cL}
            y={cT}
            width={cx(0.85) - cL}
            height={cH}
            fill="var(--accent-danger-soft)"
            opacity="0.55"
          />
          <rect
            x={cx(0.85)}
            y={cT}
            width={cx(1.1) - cx(0.85)}
            height={cH}
            fill="var(--accent-warning-soft)"
            opacity="0.65"
          />
          <rect
            x={cx(1.1)}
            y={cT}
            width={cR - cx(1.1)}
            height={cH}
            fill="var(--accent-positive-soft)"
            opacity="0.45"
          />

          {/* Shaded EFFR target floor band between ON RRP and IORB */}
          <rect
            x={cx(1.1)}
            y={cy(iorb)}
            width={cR - cx(1.1)}
            height={cy(onRrp) - cy(iorb)}
            fill="var(--accent-primary-soft)"
          />

          {/* Regime top labels */}
          <text
            x={(cL + cx(0.85)) / 2}
            y={cT + 17}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            稀缺区（2008 年前 / 陡峭段）
          </text>
          <text
            x={(cx(0.85) + cx(1.1)) / 2}
            y={cT + 17}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            拐点
          </text>
          <text
            x={(cx(1.1) + cR) / 2}
            y={cT + 17}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-positive)"
          >
            充裕准备金平坦区（2019 年起永久框架 · ∂EFFR/∂R ≈ 0）
          </text>

          {/* Horizontal Y ticks */}
          {[0.052, 0.053, 0.054, 0.055, 0.056].map((rate) => (
            <g key={rate}>
              <line
                x1={cL}
                y1={cy(rate)}
                x2={cR}
                y2={cy(rate)}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text
                x={cL - 8}
                y={cy(rate) + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--ink-muted)"
              >
                {(rate * 100).toFixed(2)}%
              </text>
            </g>
          ))}

          {/* Corridor admin lines */}
          {/* Discount Window Ceiling */}
          <line
            x1={cL}
            y1={cy(discount)}
            x2={cR}
            y2={cy(discount)}
            stroke="var(--accent-danger)"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <rect
            x="398"
            y={cy(discount) - 21}
            width="284"
            height="19"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1"
          />
          <text x="540" y={cy(discount) - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            贴现窗一级信贷上限 5.50%（商业银行抵押借款封顶）
          </text>

          {/* IORB Main Floor */}
          <line
            x1={cL}
            y1={cy(iorb)}
            x2={cR}
            y2={cy(iorb)}
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          <rect
            x="414"
            y={cy(iorb) - 22}
            width="268"
            height="19"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1"
          />
          <text x="548" y={cy(iorb) - 9} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            IORB 银行主底板 5.40%（存款机构准备金利息）
          </text>

          {/* ON RRP Sub-floor */}
          <line
            x1={cL}
            y1={cy(onRrp)}
            x2={cR}
            y2={cy(onRrp)}
            stroke="var(--accent-positive)"
            strokeWidth="2"
          />
          <rect
            x="398"
            y={cy(onRrp) + 5}
            width="284"
            height="19"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1"
          />
          <text x="540" y={cy(onRrp) + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            ON RRP 非银硬底 5.30%（兜底货币基金与 FHLBs）
          </text>

          {/* Reserve Demand Curve */}
          <polyline
            fill="none"
            stroke="var(--ink-primary)"
            strokeWidth="2.8"
            points={demandPoly}
          />

          {/* Operating point 1: Scarce (callout cleanly inside scarce zone above discount line) */}
          <line
            x1={cx(scarceOp.reserveSupplyRatio)}
            y1={cy(scarceOp.effr) - 6}
            x2="168"
            y2="86"
            stroke="var(--accent-danger)"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <circle
            cx={cx(scarceOp.reserveSupplyRatio)}
            cy={cy(scarceOp.effr)}
            r="5.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
          <rect
            x="100"
            y="63"
            width="148"
            height="23"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1"
          />
          <text
            x="174"
            y="79"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            稀缺压力点 EFFR {(scarceOp.effr * 100).toFixed(2)}%
          </text>

          {/* Operating point 2: Ample */}
          <circle
            cx={cx(ampleOp.reserveSupplyRatio)}
            cy={cy(ampleOp.effr)}
            r="5.5"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
          <text
            x={cx(ampleOp.reserveSupplyRatio)}
            y={cy(ampleOp.effr) - 10}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--ink-primary)"
          >
            常态 EFFR {(ampleOp.effr * 100).toFixed(2)}%
          </text>

          {/* X-axis ticks & labels */}
          <line x1={cL} y1={cB} x2={cR} y2={cB} stroke="var(--chart-axis)" strokeWidth="1.4" />
          {[0.4, 0.85, 1.1, 1.6, 2.1].map((v) => (
            <text key={v} x={cx(v)} y={cB + 17} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
              {v === 1.1 ? '1.1x（充裕）' : v === 0.85 ? '0.85x' : `${v.toFixed(1)}x`}
            </text>
          ))}
          <text
            x={(cL + cR) / 2}
            y={cB + 36}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="var(--ink-secondary)"
          >
            银行体系准备金供给 / 充裕拐点倍率（2019.09 压力拐点 ≈ $1.5T）
          </text>

          {/* Bottom summary strip */}
          <rect
            x="18"
            y="296"
            width="684"
            height="28"
            rx="7"
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="360" y="314" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            走廊不等式恒成立：ON RRP (5.30%) ≤ EFFR (5.31%) ≈ IORB (5.40%) ≤ 贴现窗上限 (5.50%)
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · TRANSMISSION LAGS & TAYLOR PRINCIPLE SLOPES"
        title="货币政策 1–3 年传导时滞与泰勒原则斜率对比（∂i/∂π > 1 vs < 1）"
        caption={
          <>
            左图：加息 <span className="mono">+200 bps</span> 后，前 2–3 个季度通胀惯性尚未明显回落，产出缺口在第{' '}
            <span className="mono">{lagSim.peakOutputImpactQuarter}</span> 季度触底（
            <span className="mono">{lagSim.peakOutputImpactGap.toFixed(2)}%</span>），通胀主回落窗口落在{' '}
            <span className="mono">1–3 年</span>（第 16 季度回落至{' '}
            <span className="mono">{lagSim.finalInflation.toFixed(2)}%</span>）。右图（外部教学标尺）：当通胀从{' '}
            <span className="mono">2%</span> 升至 <span className="mono">6%</span> 时，满足泰勒原则（
            <span className="mono">∂i/∂π = 1.5</span>）需将名义利率提至{' '}
            <span className="mono">{taylorGood6.clampedRate.toFixed(1)}%</span>（实际利率升至{' '}
            <span className="mono">+{taylorGood6.realPolicyRate.toFixed(1)}%</span>）；若滞后反应（
            <span className="mono">∂i/∂π = 0.5</span>）仅升至{' '}
            <span className="mono">{taylorWeak6.clampedRate.toFixed(1)}%</span>，实际利率反跌至{' '}
            <span className="mono">{taylorWeak6.realPolicyRate.toFixed(1)}%</span>。
          </>
        }
        footnote="来源说明：1–3 年传导时滞引自 [Doc03-OpenStax-Macro3e, p.386-387] 与 [Doc04-Fed-Explained, p.30-31]；右侧泰勒规则与泰勒原则为外部宏观教学参考标尺 [学派争议/经验法则]，未印载于 Doc01–Doc06。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="左右双图：左侧为加息200基点后1至3年产出缺口与通胀滞后传导曲线，右侧为泰勒原则斜率大于1与小于1对比图"
        >
          {/* LEFT PANEL: Lags */}
          <rect
            x="14"
            y="14"
            width="342"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="35" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 加息 +200 bps 传导时滞（季度路径）
          </text>

          {/* 1-3Y shaded window (Q4..Q12) */}
          <rect
            x={lx(4)}
            y={lT}
            width={lx(12) - lx(4)}
            height={lH}
            fill="var(--accent-primary-soft)"
            opacity="0.7"
          />
          <text
            x={(lx(4) + lx(12)) / 2}
            y={lT + 15}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-primary)"
          >
            1–3 年主效应窗口（Q4–Q12）
          </text>

          {/* Horizontal grid for Left Panel */}
          {[-2, 0, 2, 4, 6].map((v) => (
            <g key={v}>
              <line
                x1={lL}
                y1={ly(v)}
                x2={lR}
                y2={ly(v)}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? '1.3' : '1'}
                strokeDasharray={v === 0 ? '3 3' : undefined}
              />
              <text x={lL - 6} y={ly(v) + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* X ticks Left Panel */}
          {[0, 4, 8, 12, 16].map((q) => (
            <text key={q} x={lx(q)} y={lB + 16} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
              {q === 0 ? 'Q0' : `${q / 4}年`}
            </text>
          ))}
          <line x1={lL} y1={lB} x2={lR} y2={lB} stroke="var(--chart-axis)" strokeWidth="1.2" />

          {/* Inflation & Output Gap polylines */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.6" points={infPath} />
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.6" points={gapPath} />

          {/* Peak trough marker (callout cleanly centered inside 1-3Y band with leader line) */}
          <line
            x1={lx(lagSim.peakOutputImpactQuarter)}
            y1="188"
            x2={lx(lagSim.peakOutputImpactQuarter)}
            y2={ly(lagSim.peakOutputImpactGap) - 5.5}
            stroke="var(--accent-primary)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          <circle
            cx={lx(lagSim.peakOutputImpactQuarter)}
            cy={ly(lagSim.peakOutputImpactGap)}
            r="4.5"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <rect
            x="136"
            y="166"
            width="126"
            height="22"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1"
          />
          <text
            x="199"
            y="181"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-primary)"
          >
            Q{lagSim.peakOutputImpactQuarter} 产出谷底 ({lagSim.peakOutputImpactGap.toFixed(1)}%)
          </text>

          {/* Endpoint labels */}
          <circle
            cx={lx(16)}
            cy={ly(lagSim.finalInflation)}
            r="4"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text
            x={lx(16) - 4}
            y={ly(lagSim.finalInflation) + 18}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            通胀 6.0% → {lagSim.finalInflation.toFixed(1)}%
          </text>

          {/* Left panel legend */}
          <line x1="28" y1="292" x2="48" y2="292" stroke="var(--accent-danger)" strokeWidth="2.6" />
          <text x="53" y="296" fontSize="11" fill="var(--ink-secondary)">
            通胀率 π
          </text>
          <line x1="126" y1="292" x2="146" y2="292" stroke="var(--accent-primary)" strokeWidth="2.6" />
          <text x="151" y="296" fontSize="11" fill="var(--ink-secondary)">
            产出缺口 y − y*
          </text>

          {/* RIGHT PANEL: Taylor Principle */}
          <rect
            x="368"
            y="14"
            width="338"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="382" y="35" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 泰勒原则斜率对比（外部教学标尺）
          </text>

          {/* Grid for Right Panel */}
          {[0, 3, 6, 9, 12].map((iVal) => (
            <g key={iVal}>
              <line
                x1={rL}
                y1={ty(iVal)}
                x2={rR}
                y2={ty(iVal)}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text x={rL - 6} y={ty(iVal) + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                {iVal}%
              </text>
            </g>
          ))}
          {[0, 2, 4, 6, 8].map((pi) => (
            <g key={pi}>
              <line
                x1={tx(pi)}
                y1={rT}
                x2={tx(pi)}
                y2={rB}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text x={tx(pi)} y={rB + 16} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                π={pi}%
              </text>
            </g>
          ))}
          <line x1={rL} y1={rB} x2={rR} y2={rB} stroke="var(--chart-axis)" strokeWidth="1.2" />

          {/* Vertical marker at pi = 6% */}
          <line
            x1={tx(6)}
            y1={ty(taylorGood6.clampedRate)}
            x2={tx(6)}
            y2={rB}
            stroke="var(--border-strong)"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />

          {/* Three Taylor lines */}
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            points={taylorNeutralPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2.6"
            points={taylorGoodPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2.6"
            points={taylorWeakPts}
          />

          {/* Highlight intersection at target (2%, 4%) */}
          <circle
            cx={tx(2)}
            cy={ty(4)}
            r="4.2"
            fill="var(--ink-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text x={tx(2) + 6} y={ty(4) + 14} fontSize="10.5" fill="var(--ink-secondary)">
            均衡点 (π*=2%, i=4%)
          </text>

          {/* Points at pi = 6% */}
          <circle
            cx={tx(6)}
            cy={ty(taylorGood6.clampedRate)}
            r="4.5"
            fill="var(--accent-positive)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={tx(6) - 8}
            y={ty(taylorGood6.clampedRate) - 8}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-positive)"
          >
            ∂i/∂π=1.5 → i=10% (r=+4%)
          </text>

          <circle
            cx={tx(6)}
            cy={ty(taylorWeak6.clampedRate)}
            r="4.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={tx(6) - 6}
            y={ty(taylorWeak6.clampedRate) + 17}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            ∂i/∂π=0.5 → i=6% (r=0% 失锚)
          </text>

          {/* Right panel legend */}
          <line x1="382" y1="292" x2="400" y2="292" stroke="var(--accent-positive)" strokeWidth="2.6" />
          <text x="405" y="296" fontSize="10.5" fill="var(--ink-secondary)">
            强响应 (&gt;1)
          </text>
          <line
            x1="478"
            y1="292"
            x2="496"
            y2="292"
            stroke="var(--ink-muted)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <text x="501" y="296" fontSize="10.5" fill="var(--ink-secondary)">
            r 恒定 (=1)
          </text>
          <line x1="574" y1="292" x2="592" y2="292" stroke="var(--accent-danger)" strokeWidth="2.6" />
          <text x="597" y="296" fontSize="10.5" fill="var(--ink-secondary)">
            弱响应 (&lt;1)
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
