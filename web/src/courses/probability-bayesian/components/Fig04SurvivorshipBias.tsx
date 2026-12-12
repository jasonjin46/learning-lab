import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  simulateBomberSurvivorship,
  simulateFundCohort,
} from '../math/survivorshipBias';

const BOMBER_UNARMORED = simulateBomberSurvivorship({
  armor: { engine: 0, cockpit: 0, fuselage: 0, tailWings: 0 },
  numPlanes: 1000,
  hitsPerPlane: 2,
  seed: 1943,
});
const BOMBER_NAIVE = simulateBomberSurvivorship({
  armor: { engine: 0, cockpit: 0, fuselage: 2, tailWings: 2 },
  numPlanes: 1000,
  hitsPerPlane: 2,
  seed: 1943,
});
const BOMBER_WALD = simulateBomberSurvivorship({
  armor: { engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 },
  numPlanes: 1000,
  hitsPerPlane: 2,
  seed: 1943,
});

// Fund cohort: 200 zero-alpha funds over 10 years, liquidated if wealth drops below 65%
const FUND_COHORT = simulateFundCohort({
  numFunds: 200,
  years: 10,
  trueAnnualAlpha: 0.0,
  annualVol: 0.25,
  survivalWealthCutoff: 0.65,
  seed: 1996,
});

// Deterministic visible bullet holes on returning fuselage & wings vs sparse on engine/cockpit
const FUSELAGE_HOLES: Array<[number, number]> = [
  [180, 124], [192, 136], [174, 150], [188, 162], [178, 178], [191, 194],
  [181, 208], [186, 224], [175, 240], [189, 250],
  // Wings & Tail holes
  [76, 138], [94, 146], [116, 136], [248, 138], [268, 148], [290, 140],
  [136, 246], [150, 252], [218, 248], [232, 244],
];

export function Fig04SurvivorshipBias() {
  // Chart 2: Histogram bins for annualized returns from -24% to +24% (12 bins of 4% width)
  const binMin = -0.24;
  const binW = 0.04;
  const numBins = 12;
  const bins = Array.from({ length: numBins }, (_, i) => ({
    lo: binMin + i * binW,
    hi: binMin + (i + 1) * binW,
    survived: 0,
    dead: 0,
  }));

  for (const e of FUND_COHORT.entities) {
    const idx = Math.max(0, Math.min(numBins - 1, Math.floor((e.annualizedReturn - binMin) / binW)));
    if (e.survived) bins[idx].survived += 1;
    else bins[idx].dead += 1;
  }

  const maxBinCount = Math.max(...bins.map((b) => b.survived + b.dead), 1);

  const hL = 62;
  const hR = 684;
  const hT = 56;
  const hB = 248;
  const xRet = (r: number) =>
    hL + ((Math.max(binMin, Math.min(binMin + numBins * binW, r)) - binMin) / (numBins * binW)) * (hR - hL);
  const yCount = (c: number) => hB - (c / (maxBinCount + 4)) * (hB - hT);

  const cohortMeanX = xRet(FUND_COHORT.cohortMeanAnnualReturn);
  const survivorMeanX = xRet(FUND_COHORT.survivorMeanAnnualReturn);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 04-A · WALD 1943 BOMBER CONDITIONAL SURVIVAL MAP"
        title="二战瓦尔德轰炸机弹孔分布：返航幸存可见弹孔 vs 未返航致命盲区"
        caption={`防空炮火按面积随机命中（发动机与驾驶舱合占真实中弹 ${(BOMBER_UNARMORED.trueVitalHitRate * 100).toFixed(1)}%），但因其单发致死率高达 75%–80%，命中者大多坠毁而缺席统计，令返航样本中致命区弹孔仅占 ${(BOMBER_UNARMORED.observedReturningVitalHitRate * 100).toFixed(1)}%。按 Wald 逆向结论将 4 块装甲焊在发动机与驾驶舱，理论坠毁率由直觉方案的 ${(BOMBER_NAIVE.theoreticalCrashProbability * 100).toFixed(1)}% 骤降至 ${(BOMBER_WALD.theoreticalCrashProbability * 100).toFixed(1)}%。`}
        footnote="条件概率机制：P(部位 | 返航) ∝ P(命中该部位) · P(返航 | 命中该部位)。模拟参数基于本课 simulateBomberSurvivorship（1,000 架次）。[Doc02-GrinsteadSnell, Ch.4]"
      >
        <svg viewBox="0 0 720 344" role="img" aria-label="二战瓦尔德轰炸机弹孔分布与装甲防护对比图">
          {/* Left Panel: Stylized Top-Down Bomber Silhouette */}
          <rect
            x="16"
            y="14"
            width="344"
            height="316"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="188" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            返航轰炸机弹孔观测示意图（幸存样本视角）
          </text>

          {/* Wings */}
          <polygon
            points="44,154 166,120 210,120 332,154 328,170 210,158 166,158 48,170"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          {/* Horizontal Tail Stabilizer */}
          <polygon
            points="126,246 174,234 202,234 250,246 248,258 202,254 174,254 128,258"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          {/* Fuselage */}
          <path
            d="M 188 54 C 202 54, 208 76, 206 114 L 200 256 L 188 268 L 176 256 L 170 114 C 168 76, 174 54, 188 54 Z"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />

          {/* Vital Zone 1: Cockpit (Danger Dashed Highlight) */}
          <ellipse
            cx="188"
            cy="92"
            rx="13"
            ry="20"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          {/* Vital Zone 2: Twin Engines on Wings */}
          <rect
            x="124"
            y="116"
            width="22"
            height="42"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <rect
            x="230"
            y="116"
            width="22"
            height="42"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth="2"
            strokeDasharray="3 2"
          />

          {/* Returning Visible Bullet Holes (Fuselage & Wings/Tail) */}
          {FUSELAGE_HOLES.map(([hx, hy], idx) => (
            <circle key={idx} cx={hx} cy={hy} r="3.2" fill="var(--accent-warning)" />
          ))}
          {/* Only 1 rare hole on an engine to emphasize extreme scarcity */}
          <circle cx="135" cy="144" r="3.2" fill="var(--accent-danger)" />

          {/* Callout Labels on Aircraft */}
          <line x1="201" y1="88" x2="230" y2="76" stroke="var(--accent-danger)" strokeWidth="1.3" />
          <text x="234" y="74" fontSize="10.5" fontWeight="700" fill="var(--accent-danger)">
            驾驶舱 · 弹孔罕见
          </text>
          <text x="234" y="88" fontSize="9.8" fill="var(--ink-muted)">
            致死 75%（坠毁盲区）
          </text>

          <line x1="124" y1="126" x2="72" y2="96" stroke="var(--accent-danger)" strokeWidth="1.3" />
          <text x="28" y="88" fontSize="10.5" fontWeight="700" fill="var(--accent-danger)">
            发动机 · 重点加固
          </text>
          <text x="28" y="102" fontSize="9.8" fill="var(--ink-muted)">
            单发致死 80%
          </text>

          <line x1="200" y1="204" x2="230" y2="204" stroke="var(--accent-warning)" strokeWidth="1.3" />
          <text x="234" y="200" fontSize="10.5" fontWeight="700" fill="var(--accent-warning)">
            机身与尾翼弹孔密
          </text>
          <text x="234" y="214" fontSize="9.8" fill="var(--ink-muted)">
            致死 5%–6%，能返航
          </text>

          {/* Legend inside left box */}
          <circle cx="34" cy="306" r="3.5" fill="var(--accent-warning)" />
          <text x="44" y="310" fontSize="10.4" fill="var(--ink-secondary)">
            返航机可见弹孔
          </text>
          <rect x="148" y="300" width="12" height="12" rx="3" fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" strokeDasharray="2 1" />
          <text x="166" y="310" fontSize="10.4" fill="var(--accent-danger)" fontWeight="600">
            未返航致命盲区（优先焊装甲）
          </text>

          {/* Right Panel: True Hit Share vs Returning Observed Share */}
          <rect
            x="376"
            y="14"
            width="328"
            height="316"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="392" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            真实全部受弹占比 vs 返航机可见弹孔占比
          </text>

          {/* Mini Legend */}
          <rect x="392" y="48" width="12" height="8" rx="2" fill="var(--accent-primary)" />
          <text x="410" y="56" fontSize="10.2" fill="var(--ink-secondary)">
            真实全部受弹（含坠毁机）
          </text>
          <rect x="548" y="48" width="12" height="8" rx="2" fill="var(--accent-warning)" />
          <text x="566" y="56" fontSize="10.2" fill="var(--ink-secondary)">
            返航幸存观测
          </text>

          {BOMBER_UNARMORED.zones.map((z, idx) => {
            const y = 78 + idx * 42;
            const isVital = z.zone === 'engine' || z.zone === 'cockpit';
            const shortName =
              z.zone === 'engine'
                ? '发动机 (致命)'
                : z.zone === 'cockpit'
                  ? '驾驶舱 (致命)'
                  : z.zone === 'fuselage'
                    ? '机身蒙皮'
                    : '尾翼与外翼';
            const barMaxW = 166;
            const wTrue = z.trueHitShare * barMaxW * 1.55;
            const wObs = z.observedReturningHitShare * barMaxW * 1.55;

            return (
              <g key={z.zone}>
                <text
                  x="392"
                  y={y + 12}
                  fontSize="11"
                  fontWeight={isVital ? 700 : 500}
                  fill={isVital ? 'var(--accent-danger)' : 'var(--ink-primary)'}
                >
                  {shortName}
                </text>
                {/* True bar */}
                <rect x="486" y={y - 2} width={Math.max(wTrue, 4)} height="10" rx="3" fill="var(--accent-primary)" />
                <text x={486 + wTrue + 6} y={y + 6.5} fontSize="10" fontWeight="600" fill="var(--accent-primary)">
                  {(z.trueHitShare * 100).toFixed(1)}%
                </text>
                {/* Observed returning bar */}
                <rect x="486" y={y + 11} width={Math.max(wObs, 4)} height="10" rx="3" fill={isVital ? 'var(--accent-danger)' : 'var(--accent-warning)'} />
                <text
                  x={486 + wObs + 6}
                  y={y + 19.5}
                  fontSize="10"
                  fontWeight="700"
                  fill={isVital ? 'var(--accent-danger)' : 'var(--accent-warning)'}
                >
                  {(z.observedReturningHitShare * 100).toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* Bottom Armor Comparison Card */}
          <line x1="392" y1="246" x2="688" y2="246" stroke="var(--chart-grid)" />
          <text x="392" y="266" fontSize="11.2" fontWeight="700" fill="var(--ink-primary)">
            4 块装甲分配结果对比（理论单次出击坠毁率）
          </text>
          <rect x="392" y="276" width="142" height="42" rx="7" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="463" y="294" textAnchor="middle" fontSize="10.2" fill="var(--ink-secondary)">
            直觉加固机身/尾翼
          </text>
          <text x="463" y="311" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent-danger)">
            坠毁率 {(BOMBER_NAIVE.theoreticalCrashProbability * 100).toFixed(1)}%
          </text>

          <rect x="546" y="276" width="142" height="42" rx="7" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="617" y="294" textAnchor="middle" fontSize="10.2" fill="var(--ink-secondary)">
            Wald 加固引擎/座舱
          </text>
          <text x="617" y="311" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--accent-positive)">
            坠毁率 {(BOMBER_WALD.theoreticalCrashProbability * 100).toFixed(1)}%
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 04-B · MUTUAL FUND COHORT SURVIVORSHIP INFLATION"
        title="公募基金队列幸存者偏差对比：全样本真实分布 vs 剔除清盘基金后的虚高均值"
        caption={`200 支真实超额收益为零（Alpha = 0%、年波动 25%）的基金运行 10 年，净值跌破 0.65 即清盘下架：最终 ${FUND_COHORT.deadCount} 支清盘出局，仅 ${FUND_COHORT.survivorCount} 支存活。若数据库剔除清盘记录，留存基金平均年化收益看似达 +${(FUND_COHORT.survivorMeanAnnualReturn * 100).toFixed(1)}%，较全样本各基金存续期几何年化收益率（CAGR）均值 ${(FUND_COHORT.cohortMeanAnnualReturn * 100).toFixed(1)}%/年凭空虚高 +${(FUND_COHORT.survivorshipInflationGap * 100).toFixed(1)} 个百分点。`}
        footnote={`口径说明：${(FUND_COHORT.cohortMeanAnnualReturn * 100).toFixed(1)}%/年为各基金存续期几何年化收益率（CAGR，含 −½σ² 波动率拖累与触及清盘线停表折算；左端首柱 ≤-24% 合并早期清盘左尾样本）。当淘汰机制与收益正相关时恒有 E[R | 幸存] ≥ E[R]；历史实证参见 Elton, Gruber & Blake (1996) 美国共同基金 1977–1993 年化虚高约 +0.9%/年。`}
      >
        <svg viewBox="0 0 720 330" role="img" aria-label="公募基金队列全样本分布与幸存者虚高均值对比直方图">
          {/* Legend */}
          <rect x="62" y="14" width="13" height="10" rx="2" fill="var(--accent-positive)" />
          <text x="80" y="23" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            存续基金（{FUND_COHORT.survivorCount} 支 · 留存在榜单）
          </text>
          <rect x="278" y="14" width="13" height="10" rx="2" fill="var(--bg-subtle)" stroke="var(--ink-muted)" strokeDasharray="3 2" />
          <text x="296" y="23" fontSize="11" fill="var(--ink-secondary)">
            中途清盘下架（{FUND_COHORT.deadCount} 支 · 沉默样本）
          </text>

          {/* Horizontal Gridlines */}
          {[0, 10, 20, 30, 40].filter((c) => c <= maxBinCount + 4).map((c) => {
            const y = yCount(c);
            return (
              <g key={c}>
                <line
                  x1={hL}
                  y1={y}
                  x2={hR}
                  y2={y}
                  stroke={c === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={c === 0 ? 1.5 : 1}
                  strokeDasharray={c === 0 ? undefined : '3 3'}
                />
                <text x={hL - 10} y={y + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                  {c}
                </text>
              </g>
            );
          })}
          <text x="22" y="154" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)" transform="rotate(-90 22 154)">
            基金数量（支）
          </text>

          {/* Stacked Histogram Bars (Dead on bottom in muted dashed, Survivors on top in solid) */}
          {bins.map((b, i) => {
            const x0 = xRet(b.lo) + 2;
            const bw = (hR - hL) / numBins - 4;
            const total = b.dead + b.survived;
            const yTotal = yCount(total);
            const yDeadTop = yCount(b.dead);
            const deadH = hB - yDeadTop;
            const survH = yDeadTop - yTotal;

            return (
              <g key={i}>
                {b.dead > 0 && (
                  <rect
                    x={x0}
                    y={yDeadTop}
                    width={bw}
                    height={deadH}
                    rx="2"
                    fill="var(--bg-subtle)"
                    stroke="var(--ink-muted)"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                )}
                {b.survived > 0 && (
                  <rect
                    x={x0}
                    y={yTotal}
                    width={bw}
                    height={survH}
                    rx="2"
                    fill="var(--accent-positive)"
                    opacity="0.88"
                  />
                )}
              </g>
            );
          })}

          {/* X-axis return ticks */}
          {[-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].map((r) => {
            const x = xRet(r);
            const label =
              r === -0.24
                ? '≤-24%'
                : r > 0
                  ? `+${(r * 100).toFixed(0)}%`
                  : `${(r * 100).toFixed(0)}%`;
            return (
              <g key={r}>
                <line x1={x} y1={hB} x2={x} y2={hB + 5} stroke="var(--chart-axis)" strokeWidth="1.2" />
                <text x={x} y={hB + 19} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                  {label}
                </text>
              </g>
            );
          })}

          {/* Vertical Mean Lines */}
          <line
            x1={cohortMeanX}
            y1={hT - 8}
            x2={cohortMeanX}
            y2={hB}
            stroke="var(--accent-danger)"
            strokeWidth="2.2"
            strokeDasharray="5 3"
          />
          <line
            x1={survivorMeanX}
            y1={hT - 8}
            x2={survivorMeanX}
            y2={hB}
            stroke="var(--accent-primary)"
            strokeWidth="2.4"
          />

          {/* Inflation Gap Bridge */}
          <rect
            x={cohortMeanX}
            y={hT - 8}
            width={Math.max(survivorMeanX - cohortMeanX, 4)}
            height="14"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning)"
          />
          <text
            x={(cohortMeanX + survivorMeanX) / 2}
            y={hT - 14}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            虚高偏差 +{(FUND_COHORT.survivorshipInflationGap * 100).toFixed(1)} pp
          </text>

          {/* Mean Callout Labels */}
          <rect x={cohortMeanX - 134} y={hT + 14} width="126" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--accent-danger-border)" />
          <text x={cohortMeanX - 71} y={hT + 29} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-danger)">
            全样本真实均值
          </text>
          <text x={cohortMeanX - 71} y={hT + 44} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            {(FUND_COHORT.cohortMeanAnnualReturn * 100).toFixed(1)}% / 年
          </text>

          <rect x={survivorMeanX + 8} y={hT + 14} width="136" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--accent-primary-border)" />
          <text x={survivorMeanX + 76} y={hT + 29} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-primary)">
            幸存者榜单均值
          </text>
          <text x={survivorMeanX + 76} y={hT + 44} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            +{(FUND_COHORT.survivorMeanAnnualReturn * 100).toFixed(1)}% / 年
          </text>

          {/* Bottom Summary Bar */}
          <rect x="62" y="294" width="622" height="24" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="373" y="310" textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
            200 支基金均无真实选股超额（Alpha = 0%），仅靠“亏损清盘移出统计池”即制造出耀眼的幸存平均收益
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
