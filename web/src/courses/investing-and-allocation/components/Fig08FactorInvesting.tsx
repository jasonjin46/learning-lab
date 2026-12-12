import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { FF_FACTOR_PREMIA, simulateFactorPortfolio } from '../math/factorInvesting';

export function Fig08FactorInvesting() {
  // Figure 1 attribution example: disciplined multi-factor tilt vs high-fee smart beta
  const balancedFactor = simulateFactorPortfolio({
    betaMarket: 1.0,
    betaSize: 0.35,
    betaValue: 0.45,
    betaQuality: 0.25,
    betaTerm: 0,
    betaDefault: 0,
    annualFeeRate: 0.002,
    abandonmentPainThreshold: 1.0,
    scenario: 'long-run-equilibrium',
  });

  // Figure 2: 12-year factor winter trajectory (Years 1-7 winter -> Years 8-12 rebound)
  const winterSim = simulateFactorPortfolio({
    betaMarket: 1.0,
    betaSize: 0.6,
    betaValue: 0.7,
    betaQuality: 0.1,
    betaTerm: 0,
    betaDefault: 0,
    annualFeeRate: 0.0025,
    abandonmentPainThreshold: 0.15,
    scenario: 'value-winter-10y',
  });

  const allWealths = winterSim.points.flatMap((pt) => [
    pt.marketWealth100k,
    pt.disciplinedFactorWealth100k,
    pt.behavioralAbandonWealth100k,
  ]);
  const minW = Math.floor(Math.min(...allWealths) / 20_000) * 20_000;
  const maxW = Math.ceil(Math.max(...allWealths) / 40_000) * 40_000 + 80_000;

  const cL = 56;
  const cR = 408;
  const cT = 46;
  const cB = 256;
  const cW = cR - cL;
  const cH = cB - cT;
  const cx = (yr: number) => cL + (yr / 12) * cW;
  const cy = (w: number) => cB - ((w - minW) / Math.max(1, maxW - minW)) * cH;

  const mktPoly = winterSim.points
    .map((pt) => `${cx(pt.year).toFixed(1)},${cy(pt.marketWealth100k).toFixed(1)}`)
    .join(' ');
  const discPoly = winterSim.points
    .map((pt) => `${cx(pt.year).toFixed(1)},${cy(pt.disciplinedFactorWealth100k).toFixed(1)}`)
    .join(' ');
  const abanPoly = winterSim.points
    .map((pt) => `${cx(pt.year).toFixed(1)},${cy(pt.behavioralAbandonWealth100k).toFixed(1)}`)
    .join(' ');

  const abandonPt = winterSim.points.find((pt) => pt.abandonedInThisYear);
  const yTicks = [100_000, 200_000, 300_000, 400_000, 500_000].filter((v) => v >= minW && v <= maxW);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · FAMA-FRENCH MULTI-FACTOR RETURN ARCHITECTURE"
        title="Fama-French 多因子收益分解架构（Market / SMB / HML / 债市 TERM·DEF 与盈利拓展）"
        caption={
          <>
            Fama &amp; French（1993）将传统单因子 CAPM 拓展至跨股债的共同风险因子体系，在 25 个规模×估值组合中令 21 个达到{' '}
            <span className="mono">R² &gt; 0.90</span>。均衡配置小盘、价值与盈利质量（低费{' '}
            <span className="mono">20 bps</span>）预期年化超额回报可达{' '}
            <span className="mono">+{balancedFactor.attribution.totalExpectedExcessPct.toFixed(2)}%</span>
            ，但高估值小盘成长股存在 <span className="mono">−0.34%/月</span> 负异常缺口，需配合盈利质量（RMW）筛选并严控费率。
          </>
        }
        footnote="年化溢价基准：1963–1991 原始月均值 × 12（RM-RF +5.16%、SMB +3.24%、HML +4.80%、TERM +0.72%、DEF +0.24%）[Fama-French-1993, p.3-12]；现代 RMW / CMA 为后续五因子拓展说明。"
      >
        <svg
          viewBox="0 0 720 342"
          role="img"
          aria-label="Fama-French多因子收益分解架构图，展示股票市场、规模、价值因子、债市期限与违约因子以及现代盈利质量与投资保守拓展"
        >
          {/* Top Regression Formula Banner */}
          <rect
            x="16"
            y="14"
            width="688"
            height="38"
            rx="9"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x="360" y="38" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            R_i − R_F = α_i + b·(RM − RF) + s·SMB + h·HML + m·TERM + d·DEF + e_i
          </text>

          {/* Row 1 Label */}
          <text x="18" y="72" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            股票核心三因子（Fama-French 1993 · 解释 21/25 组合 R² &gt; 0.90）
          </text>

          {/* Equity Factor 1: Market */}
          <rect
            x="16"
            y="82"
            width="220"
            height="96"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.4"
          />
          <rect x="16" y="82" width="220" height="26" rx="10" fill="var(--accent-primary-soft)" />
          <rect x="16" y="96" width="220" height="12" fill="var(--accent-primary-soft)" />
          <text x="126" y="100" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            ① 市场因子 (RM − RF)
          </text>
          <text x="28" y="128" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            年化 +{(FF_FACTOR_PREMIA.rmrf.mean * 100).toFixed(2)}%（σ {(FF_FACTOR_PREMIA.rmrf.std * 100).toFixed(1)}%）
          </text>
          <text x="28" y="147" fontSize="10.5" fill="var(--ink-secondary)">
            股票整体相对国库券的系统风险
          </text>
          <text x="28" y="165" fontSize="10.5" fill="var(--ink-muted)">
            来源：全市场股权风险溢价 ERP
          </text>

          {/* Equity Factor 2: SMB */}
          <rect
            x="250"
            y="82"
            width="220"
            height="96"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.4"
          />
          <rect x="250" y="82" width="220" height="26" rx="10" fill="var(--accent-positive-soft)" />
          <rect x="250" y="96" width="220" height="12" fill="var(--accent-positive-soft)" />
          <text x="360" y="100" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            ② 规模因子 (SMB · 小减大)
          </text>
          <text x="262" y="128" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            年化 +{(FF_FACTOR_PREMIA.smb.mean * 100).toFixed(2)}%（σ {(FF_FACTOR_PREMIA.smb.std * 100).toFixed(1)}%）
          </text>
          <text x="262" y="147" fontSize="10.5" fill="var(--ink-secondary)">
            小盘股融资脆弱、抗衰退能力弱
          </text>
          <text x="262" y="165" fontSize="10.5" fill="var(--ink-muted)">
            与 HML 相关系数仅 −0.08（互补）
          </text>

          {/* Equity Factor 3: HML */}
          <rect
            x="484"
            y="82"
            width="220"
            height="96"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.4"
          />
          <rect x="484" y="82" width="220" height="26" rx="10" fill="var(--accent-warning-soft)" />
          <rect x="484" y="96" width="220" height="12" fill="var(--accent-warning-soft)" />
          <text x="594" y="100" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            ③ 价值因子 (HML · 高减低 BE/ME)
          </text>
          <text x="496" y="128" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            年化 +{(FF_FACTOR_PREMIA.hml.mean * 100).toFixed(2)}%（σ {(FF_FACTOR_PREMIA.hml.std * 100).toFixed(1)}%）
          </text>
          <text x="496" y="147" fontSize="10.5" fill="var(--ink-secondary)">
            低估值冷门股对困境风险的补偿
          </text>
          <text x="496" y="165" fontSize="10.5" fill="var(--ink-muted)">
            伴随长达 5–10 年的价值寒冬周期
          </text>

          {/* Row 2 Label */}
          <text x="18" y="200" fontSize="11.5" fontWeight="700" fill="var(--ink-secondary)">
            债市共同贴现因子（FF 1993）与现代五因子质量拓展（RMW / CMA）
          </text>

          {/* Bond Factor 4: TERM */}
          <rect
            x="16"
            y="210"
            width="220"
            height="84"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x="28" y="232" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ④ 期限因子 (TERM · 长债减短债)
          </text>
          <text x="28" y="252" fontSize="11" fill="var(--ink-secondary)">
            年化 +{(FF_FACTOR_PREMIA.term.mean * 100).toFixed(2)}%（σ 10.5%）
          </text>
          <text x="28" y="272" fontSize="10.5" fill="var(--ink-muted)">
            捕捉利率意外变动，股债共享暴露
          </text>

          {/* Bond Factor 5: DEF */}
          <rect
            x="250"
            y="210"
            width="220"
            height="84"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x="262" y="232" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ⑤ 违约因子 (DEF · 信用利差)
          </text>
          <text x="262" y="252" fontSize="11" fill="var(--ink-secondary)">
            年化 +{(FF_FACTOR_PREMIA.def.mean * 100).toFixed(2)}%（σ 5.5%）
          </text>
          <text x="262" y="272" fontSize="10.5" fill="var(--ink-muted)">
            公司债相对国债的信用周期补偿
          </text>

          {/* Modern Extension: RMW / CMA */}
          <rect
            x="484"
            y="210"
            width="220"
            height="84"
            rx="10"
            fill="var(--accent-purple-soft)"
            stroke="var(--accent-purple)"
            strokeWidth="1.2"
          />
          <text x="496" y="232" fontSize="11.5" fontWeight="700" fill="var(--accent-purple)">
            现代拓展：盈利 RMW / 投资 CMA
          </text>
          <text x="496" y="252" fontSize="11" fill="var(--ink-secondary)">
            盈利质量溢价参考 +{(FF_FACTOR_PREMIA.quality.mean * 100).toFixed(2)}%/年
          </text>
          <text x="496" y="272" fontSize="10.5" fill="var(--ink-muted)">
            剔除小盘高估值低质陷阱 (−0.34%/月)
          </text>

          {/* Bottom Warning Strip */}
          <rect
            x="16"
            y="306"
            width="688"
            height="26"
            rx="6"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1"
          />
          <text x="360" y="323" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            原论文硬边界：仅适用于数百只标的分散组合，严禁外推预测单只个股；高费率 Smart Beta (&gt;0.8%) 会抽干毛溢价
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · FACTOR WINTER DRAWDOWN & WHY PREMIA SURVIVE"
        title="因子溢价的“多年寒冬”周期回撤示意——为何溢价能长期存活？"
        caption={
          <>
            以 <span className="mono">$100k</span> 投入低费多因子组合（跟踪误差{' '}
            <span className="mono">{winterSim.trackingErrorAnnualPct.toFixed(1)}%/年</span>）：第 1–7
            年遭遇类比 2010–2020 的价值寒冬，累计相对大盘回撤达{' '}
            <span className="mono">−{winterSim.maxRelativeUnderperformancePct.toFixed(1)}%</span>。坚守到底者在第
            8–12 年迎来风格反转，终值达{' '}
            <span className="mono">${Math.round(winterSim.disciplinedTerminalWealth).toLocaleString('en-US')}</span>
            （胜过大盘 <span className="mono">${Math.round(winterSim.marketTerminalWealth).toLocaleString('en-US')}</span>
            ）；而在第 <span className="mono">{winterSim.abandonYear ?? 5}</span> 年谷底割肉换回大盘者终值仅余{' '}
            <span className="mono">${Math.round(winterSim.behavioralTerminalWealth).toLocaleString('en-US')}</span>
            ，少赚 <span className="mono">${Math.round(winterSim.abandonmentPenaltyDollars).toLocaleString('en-US')}</span>。
          </>
        }
        footnote="模拟引擎：simulateFactorPortfolio(scenario='value-winter-10y', s=0.6, h=0.7, q=0.1, fee=25 bps, 割肉线=15%)。来源：[Fama-French-1993]；[Vanguard-Active-2024, p.11-12]。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="左侧为12年因子寒冬周期中大盘基准、坚持多因子与低谷割肉三条净值轨迹图，右侧解析因子溢价长期存活的双重原因"
        >
          {/* Left Chart Card */}
          <rect
            x="14"
            y="14"
            width="468"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="34" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            12 年因子寒冬周期净值轨迹（$100k 起步）
          </text>

          {/* Shaded Winter Window (Years 1-7) */}
          <rect
            x={cx(1)}
            y={cT}
            width={cx(7) - cx(1)}
            height={cH}
            fill="var(--accent-warning-soft)"
            opacity="0.65"
          />
          <text
            x={(cx(1) + cx(7)) / 2}
            y={cT + 16}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            连续 7 年因子寒冬（跑输大盘）
          </text>
          <text
            x={(cx(7) + cx(12)) / 2}
            y={cT + 16}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-positive)"
          >
            风格反转兑现期
          </text>

          {/* Y Grid */}
          {yTicks.map((w) => (
            <g key={w}>
              <line x1={cL} y1={cy(w)} x2={cR} y2={cy(w)} stroke="var(--chart-grid)" strokeWidth="1" />
              <text x={cL - 6} y={cy(w) + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                ${Math.round(w / 1000)}k
              </text>
            </g>
          ))}

          {/* X Axis */}
          <line x1={cL} y1={cB} x2={cR} y2={cB} stroke="var(--chart-axis)" strokeWidth="1.2" />
          {[0, 3, 5, 7, 10, 12].map((yr) => (
            <text
              key={yr}
              x={cx(yr)}
              y={cB + 16}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight={yr === 7 ? '700' : '400'}
              fill={yr === 7 ? 'var(--accent-warning)' : 'var(--ink-muted)'}
            >
              Y{yr}
            </text>
          ))}

          {/* Three Wealth Polylines */}
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            points={mktPoly}
          />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="2.8" points={discPoly} />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.6" points={abanPoly} />

          {/* Abandonment Point Marker (callout placed cleanly in blank space inside winter zone) */}
          {abandonPt ? (
            <g>
              <line
                x1={cx(abandonPt.year)}
                y1="194"
                x2={cx(abandonPt.year)}
                y2={cy(abandonPt.behavioralAbandonWealth100k) - 6}
                stroke="var(--accent-danger)"
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <circle
                cx={cx(abandonPt.year)}
                cy={cy(abandonPt.behavioralAbandonWealth100k)}
                r="5.2"
                fill="var(--accent-danger)"
                stroke="var(--bg-surface)"
                strokeWidth="1.8"
              />
              <rect
                x="97"
                y="168"
                width="152"
                height="26"
                rx="6"
                fill="var(--bg-surface)"
                stroke="var(--accent-danger-border)"
                strokeWidth="1.2"
              />
              <text
                x="173"
                y="185"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="var(--accent-danger)"
              >
                Y{abandonPt.year} 触及 15% 痛苦线割肉
              </text>
            </g>
          ) : null}

          {/* End Dots & Labels (in clean right margin, zero curve crossing) */}
          <circle
            cx={cx(12)}
            cy={cy(winterSim.disciplinedTerminalWealth)}
            r="3.4"
            fill="var(--accent-positive)"
          />
          <text
            x={cx(12) + 6}
            y={cy(winterSim.disciplinedTerminalWealth) + 4}
            textAnchor="start"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-positive)"
          >
            坚守 ${Math.round(winterSim.disciplinedTerminalWealth / 1000)}k
          </text>
          <circle
            cx={cx(12)}
            cy={cy(winterSim.marketTerminalWealth)}
            r="3.4"
            fill="var(--accent-primary)"
          />
          <text
            x={cx(12) + 6}
            y={cy(winterSim.marketTerminalWealth) + 4}
            textAnchor="start"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-primary)"
          >
            大盘 ${Math.round(winterSim.marketTerminalWealth / 1000)}k
          </text>
          <circle
            cx={cx(12)}
            cy={cy(winterSim.behavioralTerminalWealth)}
            r="3.4"
            fill="var(--accent-danger)"
          />
          <text
            x={cx(12) + 6}
            y={cy(winterSim.behavioralTerminalWealth) + 4}
            textAnchor="start"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            割肉 ${Math.round(winterSim.behavioralTerminalWealth / 1000)}k
          </text>

          {/* Legend */}
          <line x1="28" y1="296" x2="48" y2="296" stroke="var(--accent-positive)" strokeWidth="2.8" />
          <text x="53" y="300" fontSize="10.5" fill="var(--ink-secondary)">
            坚持到底
          </text>
          <line x1="120" y1="296" x2="140" y2="296" stroke="var(--accent-primary)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="145" y="300" fontSize="10.5" fill="var(--ink-secondary)">
            市值大盘
          </text>
          <line x1="214" y1="296" x2="234" y2="296" stroke="var(--accent-danger)" strokeWidth="2.6" />
          <text x="239" y="300" fontSize="10.5" fill="var(--ink-secondary)">
            低谷割肉换回大盘
          </text>

          {/* Right Panel: Why Factor Premia Survive */}
          <rect
            x="494"
            y="14"
            width="212"
            height="142"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.4"
          />
          <text x="508" y="36" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            溢价存活原因 ①：风险定价
          </text>
          <text x="508" y="57" fontSize="11" fill="var(--ink-secondary)">
            小盘股与低估值价值股在宏观
          </text>
          <text x="508" y="75" fontSize="11" fill="var(--ink-secondary)">
            衰退期财务更脆弱、违约与裁
          </text>
          <text x="508" y="93" fontSize="11" fill="var(--ink-secondary)">
            员冲击更大。
          </text>
          <text x="508" y="118" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            若年年稳赢大盘，资金会瞬间
          </text>
          <text x="508" y="136" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            涌入将超额收益套利归零。
          </text>

          <rect
            x="494"
            y="168"
            width="212"
            height="144"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x="508" y="190" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            溢价存活原因 ②：行为壁垒
          </text>
          <text x="508" y="211" fontSize="11" fill="var(--ink-secondary)">
            高跟踪误差（TE {winterSim.trackingErrorAnnualPct.toFixed(1)}%）制造
          </text>
          <text x="508" y="229" fontSize="11" fill="var(--ink-secondary)">
            长达 3–10 年相对跑输痛苦期。
          </text>
          <text x="508" y="254" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            多数机构考核与散户耐心无法
          </text>
          <text x="508" y="272" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            扛过寒冬，在反转前夜被迫割
          </text>
          <text x="508" y="290" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            肉（行为损耗 ${Math.round(winterSim.abandonmentPenaltyDollars / 1000)}k）。
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
