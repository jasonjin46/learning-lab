import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  checkDebtCovenant,
  CLEAR_LAKE_BALANCE_SHEET_BENCHMARK,
  DEFAULT_L04_STRESSED_COMPANY,
  MANDATORY_L04_SHOCK,
  runBalanceSheetStressTest,
} from '../math/balanceSheetHealth';

const STRESS = runBalanceSheetStressTest(DEFAULT_L04_STRESSED_COMPANY, MANDATORY_L04_SHOCK);
const BASE = STRESS.baseline;
const POST = STRESS.stressed;
const COVENANT_CHECK = checkDebtCovenant(600, 1800, 400, 0.5);

export function Fig04BalanceSheetHealth() {
  // Chart 1: Balance Sheet stacked block (Total Assets = 900 -> height 234px)
  const topY = 52;
  const totalH = 234;
  const scale = totalH / BASE.totalAssets;

  const cashSecH = (DEFAULT_L04_STRESSED_COMPANY.cash + DEFAULT_L04_STRESSED_COMPANY.marketableSecurities) * scale;
  const arH = DEFAULT_L04_STRESSED_COMPANY.ar * scale;
  const invOtherH = (DEFAULT_L04_STRESSED_COMPANY.inventory + DEFAULT_L04_STRESSED_COMPANY.otherCurrentAssets) * scale;
  const currentAssetsH = cashSecH + arH + invOtherH;
  const ppeOtherH = (DEFAULT_L04_STRESSED_COMPANY.ppeNet + DEFAULT_L04_STRESSED_COMPANY.otherLongTermAssets) * scale;
  const goodwillH = DEFAULT_L04_STRESSED_COMPANY.goodwill * scale;

  const currLiabH = BASE.currentLiabilities * scale;
  const ltDebtH = DEFAULT_L04_STRESSED_COMPANY.longTermDebt * scale;
  const equityH = BASE.equity * scale;

  const leftX = 34;
  const colW = 196;
  const rightX = 258;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 04-A · MATURITY MISMATCH & GOODWILL REDLINE"
        title="资产负债表期限错配与流动性防线图（总资产 900 基准画像）"
        caption={`左侧流动资产（${BASE.currentAssets}）已低于右侧流动负债（${BASE.currentLiabilities}），剔除滞销存货（120）后的速动比率仅 ${BASE.quickRatio.toFixed(2)}x；同时并购商誉（${BASE.goodwill}）达股东权益（${BASE.equity}）的 ${(BASE.goodwillToEquity * 100).toFixed(0)}%，远超 50%–100% 警戒带。`}
        footnote={`静态流动性盲区对照：教材 Clear Lake 流动比率 ${CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.currentRatio.toFixed(1)}x、速动 ${CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.quickRatio.toFixed(1)}x，但存货滞留仓库达 ${CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.exactEndingInventoryDays.toFixed(1)} 天。[OPF, p.177-186; OFA, p.669-672]`}
      >
        <svg viewBox="0 0 720 326" role="img" aria-label="资产负债表期限错配与商誉占比红线图">
          {/* Column Titles */}
          <text x={leftX + colW / 2} y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            资产 Assets（总计 {BASE.totalAssets}）
          </text>
          <text x={rightX + colW / 2} y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            负债 + 权益（总计 {BASE.totalAssets}）
          </text>
          <text x="588" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            三大流动性与安全防线
          </text>

          {/* Left: Assets Stacked Blocks */}
          {/* Cash + Securities */}
          <rect
            x={leftX}
            y={topY}
            width={colW}
            height={cashSecH}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive)"
            strokeWidth="1.2"
          />
          <text x={leftX + 10} y={topY + cashSecH / 2 + 4} fontSize="10.5" fontWeight="700" fill="var(--accent-positive)">
            现金与证券 50
          </text>

          {/* AR */}
          <rect
            x={leftX}
            y={topY + cashSecH}
            width={colW}
            height={arH}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="1.2"
          />
          <text x={leftX + 10} y={topY + cashSecH + arH / 2 + 4} fontSize="10.5" fontWeight="600" fill="var(--accent-primary)">
            应收账款 AR 70
          </text>

          {/* Inventory + Other Current */}
          <rect
            x={leftX}
            y={topY + cashSecH + arH}
            width={colW}
            height={invOtherH}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning)"
            strokeWidth="1.2"
          />
          <text x={leftX + 10} y={topY + cashSecH + arH + invOtherH / 2 + 4} fontSize="10.8" fontWeight="700" fill="var(--accent-warning)">
            滞销存货+其他 130（变现慢）
          </text>

          {/* PP&E + Other LT */}
          <rect
            x={leftX}
            y={topY + currentAssetsH}
            width={colW}
            height={ppeOtherH}
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x={leftX + 10} y={topY + currentAssetsH + ppeOtherH / 2 + 4} fontSize="11" fill="var(--ink-secondary)">
            固定资产净值 + 其他长期 200
          </text>

          {/* Goodwill */}
          <rect
            x={leftX}
            y={topY + currentAssetsH + ppeOtherH}
            width={colW}
            height={goodwillH}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth="1.8"
          />
          <text
            x={leftX + colW / 2}
            y={topY + currentAssetsH + ppeOtherH + goodwillH / 2 - 6}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            并购商誉 Goodwill = 450
          </text>
          <text
            x={leftX + colW / 2}
            y={topY + currentAssetsH + ppeOtherH + goodwillH / 2 + 13}
            textAnchor="middle"
            fontSize="10.8"
            fill="var(--ink-secondary)"
          >
            占总资产 50% · 无法独立变现偿债
          </text>

          {/* Right: Liabilities & Equity Stacked Blocks */}
          {/* Current Liabilities */}
          <rect
            x={rightX}
            y={topY}
            width={colW}
            height={currLiabH}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth="1.5"
          />
          <text x={rightX + colW / 2} y={topY + currLiabH / 2 - 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            流动负债 320
          </text>
          <text x={rightX + colW / 2} y={topY + currLiabH / 2 + 13} textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            含 1 年内到期短债 240 + 应付 80
          </text>

          {/* Long-term Debt */}
          <rect
            x={rightX}
            y={topY + currLiabH}
            width={colW}
            height={ltDebtH}
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x={rightX + colW / 2} y={topY + currLiabH + ltDebtH / 2 - 3} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            长期有息债务 390
          </text>
          <text x={rightX + colW / 2} y={topY + currLiabH + ltDebtH / 2 + 14} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            总刚性负债 = {BASE.totalLiabilities}
          </text>

          {/* Equity */}
          <rect
            x={rightX}
            y={topY + currLiabH + ltDebtH}
            width={colW}
            height={equityH}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
          />
          <text x={rightX + colW / 2} y={topY + currLiabH + ltDebtH + equityH / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-primary)">
            股东权益 Equity = {BASE.equity}
          </text>

          {/* Maturity Mismatch Step Line */}
          <line
            x1={leftX - 8}
            y1={topY + currentAssetsH}
            x2={leftX + colW + 14}
            y2={topY + currentAssetsH}
            stroke="var(--accent-warning)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <line
            x1={rightX - 14}
            y1={topY + currLiabH}
            x2={rightX + colW + 8}
            y2={topY + currLiabH}
            stroke="var(--accent-danger)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          {/* Gap indicator between columns */}
          <line
            x1={leftX + colW + 14}
            y1={topY + currentAssetsH}
            x2={leftX + colW + 14}
            y2={topY + currLiabH}
            stroke="var(--accent-danger)"
            strokeWidth="2.5"
          />

          {/* Right Panel: 3 Risk Diagnostic Cards */}
          {/* Card 1: Short-term liquidity */}
          <rect
            x="476"
            y="52"
            width="226"
            height="72"
            rx="8"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x="490" y="72" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            ① 期限错配：短债长投缺口 -70
          </text>
          <text x="490" y="92" fontSize="11" fill="var(--ink-secondary)">
            流动比率 = {BASE.currentRatio.toFixed(2)}x（低于 1.0x 安全线）
          </text>
          <text x="490" y="110" fontSize="11" fill="var(--ink-secondary)">
            速动比率 = {BASE.quickRatio.toFixed(2)}x（剔除存货后告急）
          </text>

          {/* Card 2: Goodwill Redline */}
          <rect
            x="476"
            y="134"
            width="226"
            height="72"
            rx="8"
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.4"
          />
          <text x="490" y="154" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            ② 商誉 / 权益 = {(BASE.goodwillToEquity * 100).toFixed(0)}%
          </text>
          <text x="490" y="174" fontSize="11" fill="var(--ink-secondary)">
            警戒区间：50%–100% 须高度排查
          </text>
          <text x="490" y="192" fontSize="11" fill="var(--ink-secondary)">
            商誉减值 42% 即可令净资产归零
          </text>

          {/* Card 3: Coverage & Debt */}
          <rect
            x="476"
            y="216"
            width="226"
            height="70"
            rx="8"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.4"
          />
          <text x="490" y="236" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            ③ 初始杠杆与利息覆盖
          </text>
          <text x="490" y="256" fontSize="11" fill="var(--ink-secondary)">
            D/E = {BASE.debtToEquity.toFixed(2)}x · TIE = {BASE.interestCoverage.toFixed(2)}x
          </text>
          <text x="490" y="274" fontSize="10.8" fill="var(--ink-muted)">
            表面尚未违约，但权益缓冲垫极薄
          </text>

          {/* Bottom legend strip */}
          <text x="360" y="310" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            读表顺序：先比「流动资产 vs 流动负债」防短债违约，再查「存货变现天数」与「商誉 / 股东权益」红线
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 04-B · GOODWILL IMPAIRMENT & COVENANT BREACH CHAIN"
        title="商誉减值冲击与债务契约违约传导链（1:1 权益穿透机制）"
        caption={`压力情景下（商誉减值 30% 即 -${STRESS.goodwillWriteDown}、EBIT -25%、利率 +150bp），商誉减值虽不流出银行现金，却令股东权益由 ${BASE.equity} 骤降至 ${POST.equity}（缩水 ${(STRESS.equityDrawdownPct * 100).toFixed(1)}%）；刚性负债 ${POST.totalLiabilities} 不变，推动 D/E 从 ${BASE.debtToEquity.toFixed(2)}x 跃升至 ${POST.debtToEquity.toFixed(2)}x，TIE 跌至 ${POST.interestCoverage.toFixed(2)}x 触发银行契约警报。`}
        footnote={`OpenStax 契约算例印证：负债 $600k / 权益 $1,800k（D/E = 0.33）增借 $400k 后 D/E 升至 ${COVENANT_CHECK.newDebtToEquity.toFixed(2)} > 上限 0.50，即使正常付息仍触发技术性违约。[OPF, p.182-184]`}
      >
        <svg viewBox="0 0 720 315" role="img" aria-label="商誉减值冲击与债务契约违约传导链图">
          <defs>
            <marker
              id="fs-f04b-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-danger)" />
            </marker>
          </defs>

          {/* 4-Stage Causal Flow Row */}
          {[
            {
              step: 'STEP 1 · 减值触发',
              title: '商誉减值 30%',
              l1: `计提减值 -${STRESS.goodwillWriteDown}`,
              l2: '不流出银行现金',
              l3: 'GAAP/IFRS 永不可转回',
              stroke: 'var(--accent-warning)',
              soft: 'var(--accent-warning-soft)',
            },
            {
              step: 'STEP 2 · 权益缩水',
              title: '1:1 穿透扣减权益',
              l1: `资产 ${BASE.totalAssets} → ${POST.totalAssets}`,
              l2: `权益 ${BASE.equity} → ${POST.equity} (-${(STRESS.equityDrawdownPct * 100).toFixed(0)}%)`,
              l3: `负债 ${POST.totalLiabilities} 刚性不变`,
              stroke: 'var(--accent-danger)',
              soft: 'var(--accent-danger-soft)',
            },
            {
              step: 'STEP 3 · 比率失守',
              title: '杠杆非线性跳升',
              l1: `D/E：${BASE.debtToEquity.toFixed(2)}x → ${POST.debtToEquity.toFixed(2)}x`,
              l2: `TIE：${BASE.interestCoverage.toFixed(2)}x → ${POST.interestCoverage.toFixed(2)}x`,
              l3: '跌破 1.5x 利息覆盖红线',
              stroke: 'var(--accent-danger)',
              soft: 'var(--accent-danger-soft)',
            },
            {
              step: 'STEP 4 · 流动性危机',
              title: '契约违约与抽贷',
              l1: '触发技术性违约',
              l2: '长期借款加速到期',
              l3: '被迫折价卖产或增发',
              stroke: 'var(--accent-danger)',
              soft: 'var(--accent-danger-soft)',
            },
          ].map((box, i) => {
            const bx = 18 + i * 174;
            const bw = 158;
            return (
              <g key={box.step}>
                <rect
                  x={bx}
                  y="18"
                  width={bw}
                  height="120"
                  rx="9"
                  fill="var(--bg-surface)"
                  stroke={box.stroke}
                  strokeWidth="1.5"
                />
                <rect x={bx} y="18" width={bw} height="24" rx="9" fill={box.soft} />
                <rect x={bx} y="32" width={bw} height="10" fill={box.soft} />
                <text x={bx + bw / 2} y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill={box.stroke}>
                  {box.step}
                </text>
                <text x={bx + bw / 2} y="60" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                  {box.title}
                </text>
                <text x={bx + bw / 2} y="82" textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
                  {box.l1}
                </text>
                <text x={bx + bw / 2} y="101" textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
                  {box.l2}
                </text>
                <text x={bx + bw / 2} y="120" textAnchor="middle" fontSize="10.3" fontWeight="600" fill={box.stroke}>
                  {box.l3}
                </text>
                {i < 3 && (
                  <line
                    x1={bx + bw + 2}
                    y1="78"
                    x2={bx + 172}
                    y2="78"
                    stroke="var(--accent-danger)"
                    strokeWidth="2"
                    markerEnd="url(#fs-f04b-arrow)"
                  />
                )}
              </g>
            );
          })}

          {/* Bottom Quantitative Before/After Panel */}
          <rect
            x="18"
            y="156"
            width="684"
            height="144"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="34" y="180" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            减值前后资本结构对比（负债刚性不变，权益缓冲垫坍塌导致杠杆飙升）
          </text>

          {/* Bar 1: Baseline */}
          <text x="34" y="212" fontSize="11.5" fontWeight="600" fill="var(--ink-secondary)">
            冲击前（总计 900）
          </text>
          <rect x="148" y="196" width={710 * 0.4} height="26" rx="4" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={148 + (710 * 0.4) / 2} y="213" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
            总负债 710
          </text>
          <rect x={148 + 710 * 0.4 + 3} y="196" width={190 * 0.4} height="26" rx="4" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" />
          <text x={148 + 710 * 0.4 + 3 + (190 * 0.4) / 2} y="213" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            权益 190
          </text>
          <text x="688" y="213" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            D/E = {BASE.debtToEquity.toFixed(2)}x
          </text>

          {/* Bar 2: Post-Stress */}
          <text x="34" y="254" fontSize="11.5" fontWeight="600" fill="var(--accent-danger)">
            减值后（总计 765）
          </text>
          <rect x="148" y="238" width={710 * 0.4} height="26" rx="4" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={148 + (710 * 0.4) / 2} y="255" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
            总负债 710（刚性不变）
          </text>
          <rect x={148 + 710 * 0.4 + 3} y="238" width={55 * 0.4} height="26" rx="4" fill="var(--accent-danger)" />
          <text x={148 + 710 * 0.4 + 3 + 55 * 0.4 + 8} y="255" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            权益仅剩 55（-135）
          </text>
          <text x="688" y="255" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            D/E = {POST.debtToEquity.toFixed(2)}x
          </text>

          {/* Bottom formula reminder */}
          <text x="360" y="286" textAnchor="middle" fontSize="10.8" fill="var(--ink-muted)">
            复式记账守恒：ΔAssets (-135) ≡ ΔEquity (-135) · 分母大幅萎缩使 D/E 非线性跃升 3.5 倍
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
