import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { simulateCreditCyclePath } from '../math/creditCycle';

export function Fig07CreditCycle() {
  // Exact 10-year trajectories from creditCycle math engine:
  // Years 0-5 boom (D/Y: 80% -> 132.3%), Years 5-10 three deleveraging regimes
  const baseSim = simulateCreditCyclePath(); // hard (-5%/-5%, 7%) & soft (+1%/+6%, 4%)
  const inflationSim = simulateCreditCyclePath({
    softDebtGrowth: 0.04,
    softIncomeGrowth: 0.11,
    softRate: 0.09,
  });

  const hardPath = baseSim.hardDeleveragingPath;
  const softPath = baseSim.softDeleveragingPath;
  const inflPath = inflationSim.softDeleveragingPath;

  const pL = 56;
  const pR = 420;
  const pT = 46;
  const pB = 258;
  const pW = pR - pL;
  const pH = pB - pT;

  const xOfYr = (yr: number) => pL + (yr / 10) * pW;
  const yOfDti = (dtiPct: number) => pB - ((dtiPct - 70) / (150 - 70)) * pH;

  const boomLine = baseSim.boomPath
    .map((pt) => `${xOfYr(pt.year).toFixed(1)},${yOfDti(pt.debtToIncome * 100).toFixed(1)}`)
    .join(' ');
  const hardLine = hardPath
    .slice(5)
    .map((pt) => `${xOfYr(pt.year).toFixed(1)},${yOfDti(pt.debtToIncome * 100).toFixed(1)}`)
    .join(' ');
  const softLine = softPath
    .slice(5)
    .map((pt) => `${xOfYr(pt.year).toFixed(1)},${yOfDti(pt.debtToIncome * 100).toFixed(1)}`)
    .join(' ');
  const inflLine = inflPath
    .slice(5)
    .map((pt) => `${xOfYr(pt.year).toFixed(1)},${yOfDti(pt.debtToIncome * 100).toFixed(1)}`)
    .join(' ');

  const hardEnd = hardPath[hardPath.length - 1];
  const softEnd = softPath[softPath.length - 1];
  const inflEnd = inflPath[inflPath.length - 1];
  const peak = baseSim.peakRateShock;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · PROCYCLICAL BOOM VS DEBT-DEFLATION DUAL LOOPS"
        title="顺周期抵押品扩张正反馈 vs 债务通缩螺旋双闭环"
        caption={
          <>
            繁荣期全体银行同步放贷令跨行准备金流失相互抵消，抵押品涨价掩盖违约率，将杠杆推至{' '}
            <span className="mono">{(peak.debtToIncome * 100).toFixed(1)}%</span>；一旦加息引爆偿债负担率（
            <span className="mono">
              {(peak.beforeRateHike.dsr * 100).toFixed(1)}% → {(peak.afterRateHike.dsr * 100).toFixed(1)}%
            </span>
            ），全社会同步还贷会按复式记账直接销毁广义货币并压缩名义总收入，触发通缩锁死闭环。
          </>
        }
        footnote="来源：[Doc01-BoE-Creation, p.3-7]；[Doc03-OpenStax-Macro3e, p.362-363, 389]；[Doc04-Fed-Explained, p.53-56]。"
      >
        <svg
          viewBox="0 0 720 350"
          role="img"
          aria-label="左侧为顺周期抵押品扩张正反馈闭环，中间为加息DSR跃升拐点，右侧为债务通缩与还贷毁币负反馈闭环"
        >
          <defs>
            <marker
              id="mrm-f07a-arrow-pos"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-positive)" />
            </marker>
            <marker
              id="mrm-f07a-arrow-dan"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-danger)" />
            </marker>
            <marker
              id="mrm-f07a-arrow-warn"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-warning)" />
            </marker>
          </defs>

          {/* Left Loop Container */}
          <rect
            x="14"
            y="14"
            width="318"
            height="322"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="14" y="14" width="318" height="30" rx="12" fill="var(--accent-positive-soft)" />
          <rect x="14" y="32" width="318" height="12" fill="var(--accent-positive-soft)" />
          <text x="173" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            上行正反馈 · 繁荣期顺周期扩张
          </text>

          {/* Left Loop Nodes (Top, Right, Bottom, Left) */}
          <rect
            x="68"
            y="58"
            width="210"
            height="46"
            rx="8"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.2"
          />
          <text x="173" y="77" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ① 低利率 + 全体银行同步放贷
          </text>
          <text x="173" y="95" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            跨行准备金流出入相消，单行约束失灵
          </text>

          <rect
            x="178"
            y="148"
            width="142"
            height="58"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="249" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ② 广义货币 M↑
          </text>
          <text x="249" y="187" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            支出推高收入与
          </text>
          <text x="249" y="200" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            抵押品价格 (+12%/年)
          </text>

          <rect
            x="68"
            y="254"
            width="210"
            height="48"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="173" y="274" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ③ 账面违约极低 · 风险错觉
          </text>
          <text x="173" y="292" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            抵押升值掩盖现金流脆弱，继续滚续
          </text>

          <rect
            x="26"
            y="148"
            width="138"
            height="58"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="95" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ④ 放松风控加杠杆
          </text>
          <text x="95" y="187" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            D/Y 80% → 132.3%
          </text>
          <text x="95" y="200" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            脆弱性暗中累积
          </text>

          {/* Left clockwise arrows */}
          <path
            d="M 248 104 L 248 144"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-pos)"
          />
          <path
            d="M 248 206 L 248 250"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-pos)"
          />
          <path
            d="M 95 254 L 95 210"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-pos)"
          />
          <path
            d="M 95 148 L 95 108"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-pos)"
          />

          {/* Center Trigger Bridge */}
          <line
            x1="334"
            y1="176"
            x2="384"
            y2="176"
            stroke="var(--accent-warning)"
            strokeWidth="2.4"
            markerEnd="url(#mrm-f07a-arrow-warn)"
          />
          <rect
            x="320"
            y="112"
            width="80"
            height="54"
            rx="8"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.4"
          />
          <text x="360" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            加息拐点
          </text>
          <text x="360" y="145" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink-primary)">
            i: 3%→7%
          </text>
          <text x="360" y="159" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            DSR +5.3pp
          </text>

          {/* Right Loop Container */}
          <rect
            x="388"
            y="14"
            width="318"
            height="322"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.5"
          />
          <rect x="388" y="14" width="318" height="30" rx="12" fill="var(--accent-danger-soft)" />
          <rect x="388" y="32" width="318" height="12" fill="var(--accent-danger-soft)" />
          <text x="547" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            下行螺旋 · 债务通缩与还贷毁币
          </text>

          {/* Right Loop Nodes */}
          <rect
            x="442"
            y="58"
            width="210"
            height="46"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
          />
          <text x="547" y="77" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ① 月供挤压 · 集体紧缩还债
          </text>
          <text x="547" y="95" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            DSR 飙升至 15.9%，个体理性削减开支
          </text>

          <rect
            x="552"
            y="148"
            width="142"
            height="58"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="623" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ② 还贷销毁货币 M↓
          </text>
          <text x="623" y="187" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            存款同步注销，叠加
          </text>
          <text x="623" y="200" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            资产贱卖 Fire Sales
          </text>

          <rect
            x="442"
            y="254"
            width="210"
            height="48"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="547" y="274" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ③ 名义总收入 Y 同步塌缩
          </text>
          <text x="547" y="292" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            个体支出即他人收入，全社会总需求下滑
          </text>

          <rect
            x="400"
            y="148"
            width="138"
            height="58"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.1"
          />
          <text x="469" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            ④ 杠杆死锁或反升
          </text>
          <text x="469" y="187" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            D −5% 且 Y −5%
          </text>
          <text x="469" y="200" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            D/Y 纹丝不动 132.3%
          </text>

          {/* Right clockwise arrows */}
          <path
            d="M 622 104 L 622 144"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-dan)"
          />
          <path
            d="M 622 206 L 622 250"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-dan)"
          />
          <path
            d="M 469 254 L 469 210"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-dan)"
          />
          <path
            d="M 469 148 L 469 108"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            markerEnd="url(#mrm-f07a-arrow-dan)"
          />
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · THREE DELEVERAGING TRAJECTORIES (YEARS 0–10)"
        title="三种去杠杆路径对比：通缩式 / 名义增长软着陆 / 高通胀稀释轨迹"
        caption={
          <>
            前 5 年信贷繁荣将 <span className="mono">D/Y</span> 从 <span className="mono">80.0%</span> 推至{' '}
            <span className="mono">{(peak.debtToIncome * 100).toFixed(1)}%</span>。第 5 年后分化为三条路径：通缩缩表（
            <span className="mono">g_D = −5%, g_Y = −5%</span>）下 <span className="mono">D/Y</span> 死锁在{' '}
            <span className="mono">{(hardEnd.debtToIncome * 100).toFixed(1)}%</span> 且{' '}
            <span className="mono">DSR</span> 维持 <span className="mono">{(hardEnd.dsr * 100).toFixed(1)}%</span>
            ；名义增长软着陆（<span className="mono">g_D = +1%, g_Y = +6%, i = 4%</span>）令{' '}
            <span className="mono">D/Y</span> 降至{' '}
            <span className="mono">{(softEnd.debtToIncome * 100).toFixed(1)}%</span>、
            <span className="mono">DSR</span> 回落至{' '}
            <span className="mono">{(softEnd.dsr * 100).toFixed(1)}%</span>；高通胀稀释（
            <span className="mono">g_Y = +11%, i = 9%</span>）虽把 <span className="mono">D/Y</span> 压至{' '}
            <span className="mono">{(inflEnd.debtToIncome * 100).toFixed(1)}%</span>，却伴随高利率与通胀失锚代价。
          </>
        }
        footnote="数值引擎：simulateCreditCyclePath() 精确离散递推（α = 5% 本金摊还率）。通胀稀释路径以 g_D = +4%, g_Y = +11%, i = 9% 示意名义高通胀+高利率成本。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="10年债务收入比去杠杆路径对比图，对比通缩式死锁、名义增长软着陆与高通胀稀释三条轨迹及终点DSR"
        >
          {/* Left Chart Card */}
          <rect
            x="14"
            y="14"
            width="422"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="34" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            债务 / 名义收入比（D/Y）十年演化路径
          </text>

          {/* Phase shaded backgrounds */}
          <rect x={pL} y={pT} width={xOfYr(5) - pL} height={pH} fill="var(--bg-subtle)" opacity="0.65" />
          <text x={(pL + xOfYr(5)) / 2} y={pT + 15} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            信贷繁荣期 (Y0–Y5)
          </text>
          <text x={(xOfYr(5) + pR) / 2} y={pT + 15} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            去杠杆分叉期 (Y5–Y10)
          </text>

          {/* Grid lines */}
          {[80, 100, 120, 140].map((v) => (
            <g key={v}>
              <line
                x1={pL}
                y1={yOfDti(v)}
                x2={pR}
                y2={yOfDti(v)}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text x={pL - 6} y={yOfDti(v) + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* Year 5 peak divider */}
          <line
            x1={xOfYr(5)}
            y1={pT}
            x2={xOfYr(5)}
            y2={pB}
            stroke="var(--accent-warning)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* X-axis ticks */}
          <line x1={pL} y1={pB} x2={pR} y2={pB} stroke="var(--chart-axis)" strokeWidth="1.3" />
          {[0, 2, 5, 8, 10].map((yr) => (
            <text
              key={yr}
              x={xOfYr(yr)}
              y={pB + 17}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight={yr === 5 ? '700' : '400'}
              fill={yr === 5 ? 'var(--accent-warning)' : 'var(--ink-muted)'}
            >
              Y{yr}
            </text>
          ))}
          <text x={(pL + pR) / 2} y={pB + 36} textAnchor="middle" fontSize="11.5" fill="var(--ink-secondary)">
            周期年份（Y5 触发加息 3% → 7%）
          </text>

          {/* Polylines */}
          <polyline fill="none" stroke="var(--ink-primary)" strokeWidth="2.8" points={boomLine} />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.8" points={hardLine} />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="2.8" points={softLine} />
          <polyline
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth="2.4"
            strokeDasharray="6 3"
            points={inflLine}
          />

          {/* Key markers */}
          <circle
            cx={xOfYr(5)}
            cy={yOfDti(peak.debtToIncome * 100)}
            r="5"
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth="1.8"
          />
          <text
            x={xOfYr(5) - 6}
            y={yOfDti(peak.debtToIncome * 100) - 10}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--ink-primary)"
          >
            峰值 132.3%
          </text>

          {/* Terminal dots & clean inline values */}
          <circle
            cx={xOfYr(10)}
            cy={yOfDti(hardEnd.debtToIncome * 100)}
            r="4.8"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={xOfYr(10) - 6}
            y={yOfDti(hardEnd.debtToIncome * 100) - 9}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            通缩死锁 {(hardEnd.debtToIncome * 100).toFixed(1)}%
          </text>

          <circle
            cx={xOfYr(10)}
            cy={yOfDti(softEnd.debtToIncome * 100)}
            r="4.8"
            fill="var(--accent-positive)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={xOfYr(10) - 6}
            y={yOfDti(softEnd.debtToIncome * 100) - 9}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-positive)"
          >
            软着陆 {(softEnd.debtToIncome * 100).toFixed(1)}%
          </text>

          <circle
            cx={xOfYr(10)}
            cy={yOfDti(inflEnd.debtToIncome * 100)}
            r="4.8"
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={xOfYr(10) - 6}
            y={yOfDti(inflEnd.debtToIncome * 100) + 16}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            通胀稀释 {(inflEnd.debtToIncome * 100).toFixed(1)}%
          </text>

          {/* Right Comparison Cards */}
          {/* Card 1: Deflationary */}
          <rect
            x="450"
            y="14"
            width="256"
            height="92"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x="464" y="34" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            ① 通缩式硬去杠杆（实线）
          </text>
          <text x="464" y="53" fontSize="11" fill="var(--ink-secondary)">
            债 −5%/年 · 名义收入 −5%/年 · i = 7%
          </text>
          <text x="464" y="72" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            Y10：D/Y {(hardEnd.debtToIncome * 100).toFixed(1)}% · DSR {(hardEnd.dsr * 100).toFixed(1)}%
          </text>
          <text x="464" y="92" fontSize="10.5" fill="var(--ink-muted)">
            还贷毁币压垮收入，杠杆与月供双双锁死
          </text>

          {/* Card 2: Harmonious / Soft */}
          <rect
            x="450"
            y="117"
            width="256"
            height="92"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.4"
          />
          <text x="464" y="137" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            ② 名义增长软着陆（去杠杆均衡）
          </text>
          <text x="464" y="156" fontSize="11" fill="var(--ink-secondary)">
            债 +1%/年 · 名义收入 +6%/年 · i = 4%
          </text>
          <text x="464" y="175" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            Y10：D/Y {(softEnd.debtToIncome * 100).toFixed(1)}% · DSR {(softEnd.dsr * 100).toFixed(1)}%
          </text>
          <text x="464" y="195" fontSize="10.5" fill="var(--ink-muted)">
            温和增长跑赢债务与低息协同，真正减压
          </text>

          {/* Card 3: Inflationary */}
          <rect
            x="450"
            y="220"
            width="256"
            height="92"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.4"
          />
          <text x="464" y="240" fontSize="12" fontWeight="700" fill="var(--accent-warning)">
            ③ 通胀式去杠杆（虚线）
          </text>
          <text x="464" y="259" fontSize="11" fill="var(--ink-secondary)">
            债 +4%/年 · 名义收入 +11%/年 · i = 9%
          </text>
          <text x="464" y="278" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            Y10：D/Y {(inflEnd.debtToIncome * 100).toFixed(1)}% · DSR {(inflEnd.dsr * 100).toFixed(1)}%
          </text>
          <text x="464" y="298" fontSize="10.5" fill="var(--ink-muted)">
            分母膨胀压低债率，但高利率与贬值代价重
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
