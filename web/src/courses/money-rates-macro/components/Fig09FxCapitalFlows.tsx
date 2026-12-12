import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { emCurrencyMismatchStress } from '../math/fxCapitalFlows';

export function Fig09FxCapitalFlows() {
  // Figure 2: Exact OpenStax Fig. 16.9 Thai bank currency mismatch math ($1.0M USD debt, 40 THB/USD, 12% equity)
  const base = emCurrencyMismatchStress(1.0, 40, 40, 0, 0.12);
  const dep20ZeroDef = emCurrencyMismatchStress(1.0, 40, 50, 0, 0.12); // -20% local dep, 0% default -> equity -$80k
  const dep50ZeroDef = emCurrencyMismatchStress(1.0, 40, 80, 0, 0.12); // -50% local dep, 0% default -> equity -$380k
  const crisis1997 = emCurrencyMismatchStress(1.0, 40, 80, 0.12, 0.12); // -50% local dep + 12% NPL -> equity -$440k

  // Right curve: equity vs local depreciation (0% to 50%, E1 from 40 to 80)
  const cL = 456;
  const cR = 696;
  const cT = 46;
  const cB = 248;
  const cW = cR - cL;
  const cH = cB - cT;

  const cxDep = (depPct: number) => cL + (depPct / 50) * cW;
  const cyEq = (eqK: number) => cB - ((eqK - -500) / (200 - -500)) * cH;

  const curveZeroPts: string[] = [];
  const curveNplPts: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const depFrac = (0.5 * i) / 50;
    const e1 = 40 / (1 - depFrac);
    const r0 = emCurrencyMismatchStress(1.0, 40, e1, 0, 0.12);
    const r12 = emCurrencyMismatchStress(1.0, 40, e1, 0.12, 0.12);
    curveZeroPts.push(`${cxDep(depFrac * 100).toFixed(1)},${cyEq(r0.postShockEquityUsd * 1000).toFixed(1)}`);
    curveNplPts.push(`${cxDep(depFrac * 100).toFixed(1)},${cyEq(r12.postShockEquityUsd * 1000).toFixed(1)}`);
  }

  // Left waterfall coordinates (in $k, range +200k to -500k)
  const wL = 56;
  const wR = 408;
  const wT = 46;
  const wB = 266;
  const wy = (valK: number) => wB - ((valK - -500) / (200 - -500)) * (wB - wT);
  const yZeroW = wy(0);

  const waterfallBars = [
    {
      label: '初始股本',
      sub: '40 泰铢',
      top: base.initialEquityUsd * 1000, // +120
      bottom: 0,
      valText: '+$120k',
      color: 'var(--accent-positive)',
    },
    {
      label: '贬 20% 汇损',
      sub: '50 · 0%坏账',
      top: 120,
      bottom: dep20ZeroDef.postShockEquityUsd * 1000, // -80
      valText: '−$200k',
      color: 'var(--accent-warning)',
    },
    {
      label: '20% 后净值',
      sub: '零坏账破产',
      top: 0,
      bottom: dep20ZeroDef.postShockEquityUsd * 1000, // -80
      valText: '−$80k',
      color: 'var(--accent-danger)',
    },
    {
      label: '50% 后净值',
      sub: '80 · 0%坏账',
      top: 0,
      bottom: dep50ZeroDef.postShockEquityUsd * 1000, // -380
      valText: '−$380k',
      color: 'var(--accent-warning)',
    },
    {
      label: '1997 后净值',
      sub: '80 + 12%坏账',
      top: 0,
      bottom: crisis1997.postShockEquityUsd * 1000, // -440
      valText: '−$440k',
      color: 'var(--accent-danger)',
    },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · MUNDELL-FLEMING TRILEMMA & INSTITUTIONAL ANCHORS"
        title="蒙代尔-弗莱明不可能三角与主要经济体制度锚点"
        caption="固定汇率、资本自由流动与独立货币政策三者只能择其二。三大边分别对应三类清晰制度：自由浮动（美联储/欧元区）、货币局硬盯住（香港联系汇率）与资本账户管制；试图兼得三者的“软盯住”往往积聚未对冲外债，一旦外储耗尽防线即溃。"
        footnote="来源：OpenStax Table 16.3 四大汇率制度光谱推演 [Doc03-OpenStax-Macro3e, p.415-421]（注：原书逐条推演三者互斥逻辑，学界通称为蒙代尔-弗莱明不可能三角）。"
      >
        <svg
          viewBox="0 0 720 358"
          role="img"
          aria-label="蒙代尔-弗莱明不可能三角，展示独立货币政策、固定汇率与资本自由流动三顶点及美联储、香港联系汇率与资本管制三条边制度锚点"
        >
          {/* Triangle edges (colored by institutional regime) */}
          {/* Left edge: Capital Controls (Top <-> Bottom-Left) */}
          <line x1="360" y1="62" x2="192" y2="274" stroke="var(--accent-purple)" strokeWidth="3.5" />
          {/* Right edge: Free Float (Top <-> Bottom-Right) */}
          <line x1="360" y1="62" x2="528" y2="274" stroke="var(--accent-primary)" strokeWidth="3.5" />
          {/* Bottom edge: Hard Peg / Currency Board (Bottom-Left <-> Bottom-Right) */}
          <line x1="192" y1="274" x2="528" y2="274" stroke="var(--accent-positive)" strokeWidth="3.5" />

          {/* Subtle interior fill */}
          <polygon points="360,62 192,274 528,274" fill="var(--bg-subtle)" opacity="0.55" />

          {/* Center warning: Soft Peg Trap */}
          <rect
            x="284"
            y="184"
            width="152"
            height="64"
            rx="9"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x="360" y="205" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            中间陷阱：软盯住
          </text>
          <text x="360" y="222" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            三者不可兼得；平稳假象
          </text>
          <text x="360" y="238" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            诱发未对冲外债与外储耗尽
          </text>

          {/* Vertex 1: Top - Independent Monetary Policy */}
          <rect
            x="266"
            y="16"
            width="188"
            height="46"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <text x="360" y="36" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            独立货币政策
          </text>
          <text x="360" y="53" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            自主加息抗通胀 / 降息救衰退
          </text>

          {/* Vertex 2: Bottom-Left - Fixed Exchange Rate */}
          <rect
            x="22"
            y="256"
            width="174"
            height="46"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <text x="109" y="276" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            固定汇率
          </text>
          <text x="109" y="293" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            锚定外币，降低汇兑波动
          </text>

          {/* Vertex 3: Bottom-Right - Free Capital Mobility */}
          <rect
            x="524"
            y="256"
            width="174"
            height="46"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <text x="611" y="276" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            资本自由流动
          </text>
          <text x="611" y="293" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            跨境投融资自由进出
          </text>

          {/* Side Callout Card 1: Left (Capital Controls) */}
          <rect
            x="14"
            y="104"
            width="212"
            height="88"
            rx="10"
            fill="var(--accent-purple-soft)"
            stroke="var(--border-strong)"
            strokeWidth="1.3"
          />
          <text x="26" y="125" fontSize="11.5" fontWeight="700" fill="var(--accent-purple)">
            ① 资本管制框架（弃资本自由）
          </text>
          <text x="26" y="144" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            锚点：资本账户管制型经济体
          </text>
          <text x="26" y="163" fontSize="11" fill="var(--ink-secondary)">
            借跨境额度维持汇率与利率自主，
          </text>
          <text x="26" y="180" fontSize="11" fill="var(--ink-secondary)">
            面临离岸绕道与贸易甄别成本
          </text>

          {/* Side Callout Card 2: Right (Free Float) */}
          <rect
            x="494"
            y="104"
            width="212"
            height="88"
            rx="10"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.3"
          />
          <text x="506" y="125" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            ② 自由浮动制度（弃固定汇率）
          </text>
          <text x="506" y="144" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            锚点：美联储 / 欧元区整体
          </text>
          <text x="506" y="163" fontSize="11" fill="var(--ink-secondary)">
            保有独立利率调控与自动缓冲，
          </text>
          <text x="506" y="180" fontSize="11" fill="var(--ink-secondary)">
            须承受 20%–30% 周期汇率波动
          </text>

          {/* Side Callout Card 3: Bottom (Hard Peg / Currency Board) */}
          <rect
            x="212"
            y="286"
            width="296"
            height="62"
            rx="10"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.3"
          />
          <text x="360" y="306" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            ③ 硬盯住 / 货币局（弃独立货币政策）
          </text>
          <text x="360" y="324" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            锚点：香港联系汇率 · 历史阿根廷货币局
          </text>
          <text x="360" y="340" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            外汇储备 100% 支持，利率严格跟随锚货币
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · 1997 CURRENCY MISMATCH INSOLVENCY WATERFALL"
        title="1997 亚洲金融危机货币错配击穿瀑布与非线性权益侵蚀"
        caption={
          <>
            对照 OpenStax Fig. 16.9 泰国银行账本（美元外债 <span className="mono">$1,000k</span>、自有资本{' '}
            <span className="mono">$120k</span>、初始汇率 <span className="mono">40 泰铢/美元</span>）：泰铢仅贬值{' '}
            <span className="mono">12%</span>（<span className="mono">45.45</span>）即耗尽全部股本；贬值{' '}
            <span className="mono">20%</span>（<span className="mono">50</span>）时即便国内{' '}
            <span className="mono">0%</span> 坏账，汇兑亏损仍达{' '}
            <span className="mono">−$200k</span>，净资产跌至 <span className="mono">−$80k</span> 破产；1997
            年实况（<span className="mono">50%</span> 贬值叠加 <span className="mono">12%</span> 坏账）更令总亏损扩大至{' '}
            <span className="mono">−$560k</span>、权益穿仓至 <span className="mono">−$440k</span>。
          </>
        }
        footnote="计算引擎：emCurrencyMismatchStress(1.0, 40, E1, d, 0.12)。来源：[Doc03-OpenStax-Macro3e, p.413-415 Fig. 16.9]。"
      >
        <svg
          viewBox="0 0 720 330"
          role="img"
          aria-label="左侧为泰国银行美元债在贬值20%至50%与12%坏账下的资本金击穿瀑布图，右侧为本币贬值对剩余股本的侵蚀曲线"
        >
          {/* LEFT PANEL: Waterfall */}
          <rect
            x="14"
            y="14"
            width="402"
            height="302"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="34" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. $100 万外债银行股本击穿瀑布（单位：$k）
          </text>

          {/* Horizontal grid */}
          {[200, 100, 0, -100, -200, -300, -400, -500].map((v) => (
            <g key={v}>
              <line
                x1={wL}
                y1={wy(v)}
                x2={wR}
                y2={wy(v)}
                stroke={v === 0 ? 'var(--accent-danger)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? '1.6' : '1'}
                strokeDasharray={v === 0 ? '5 3' : undefined}
              />
              {v % 200 === 0 || v === -100 || v === -300 ? (
                <text
                  x={wL - 6}
                  y={wy(v) + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight={v === 0 ? '700' : '400'}
                  fill={v === 0 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
                >
                  {v > 0 ? `+${v}` : v}
                </text>
              ) : null}
            </g>
          ))}

          {/* Insolvency zero-line label */}
          <text x={wR - 2} y={yZeroW - 5} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            资不抵债线 ($0)
          </text>

          {/* Bars */}
          {waterfallBars.map((b, idx) => {
            const x = 66 + idx * 67;
            const yTop = wy(Math.max(b.top, b.bottom));
            const yBot = wy(Math.min(b.top, b.bottom));
            const h = Math.max(4, yBot - yTop);
            const isNegEnd = b.bottom < 0;
            return (
              <g key={b.label}>
                <rect x={x} y={yTop} width="46" height={h} rx="4" fill={b.color} opacity="0.88" />
                <text
                  x={x + 23}
                  y={isNegEnd ? yBot + 13 : yTop - 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill={b.color}
                >
                  {b.valText}
                </text>
                <text x={x + 23} y="286" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
                  {b.label}
                </text>
                <text x={x + 23} y="302" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                  {b.sub}
                </text>
              </g>
            );
          })}

          {/* RIGHT PANEL: Continuous Equity Erosion Curve */}
          <rect
            x="428"
            y="14"
            width="278"
            height="302"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="442" y="34" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 本币贬值率 vs 剩余股本（$k）
          </text>

          {/* Grid Right Panel */}
          {[120, 0, -200, -400].map((v) => (
            <g key={v}>
              <line
                x1={cL}
                y1={cyEq(v)}
                x2={cR}
                y2={cyEq(v)}
                stroke={v === 0 ? 'var(--accent-danger)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? '1.5' : '1'}
                strokeDasharray={v === 0 ? '5 3' : undefined}
              />
              <text
                x={cL - 4}
                y={cyEq(v) + 4}
                textAnchor="end"
                fontSize="10"
                fill={v === 0 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
              >
                {v}
              </text>
            </g>
          ))}

          {/* X ticks */}
          {[0, 12, 20, 35, 50].map((dep) => (
            <text
              key={dep}
              x={cxDep(dep)}
              y={cB + 15}
              textAnchor="middle"
              fontSize="10"
              fontWeight={dep === 12 ? '700' : '400'}
              fill={dep === 12 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
            >
              {dep}%
            </text>
          ))}
          <line x1={cL} y1={cB} x2={cR} y2={cB} stroke="var(--chart-axis)" strokeWidth="1.2" />
          <text x={(cL + cR) / 2} y={cB + 32} textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            本币对美元贬值幅度（1 − E₀/E₁）
          </text>

          {/* Polylines */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" points={curveZeroPts.join(' ')} />
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2.5"
            strokeDasharray="6 3"
            points={curveNplPts.join(' ')}
          />

          {/* Break-even point at 12% depreciation */}
          <circle
            cx={cxDep(12)}
            cy={cyEq(0)}
            r="4.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text x={cxDep(12) + 8} y={cyEq(0) - 9} fontSize="10.5" fontWeight="700" fill="var(--accent-danger)">
            仅贬值 12% 即清零股本
          </text>

          {/* 1997 point at 50% dep + 12% NPL */}
          <circle
            cx={cxDep(50)}
            cy={cyEq(crisis1997.postShockEquityUsd * 1000)}
            r="4.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <text
            x={cxDep(50) - 8}
            y={cyEq(crisis1997.postShockEquityUsd * 1000) - 10}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            −$440k (1997)
          </text>

          {/* Right Legend */}
          <line x1="442" y1="305" x2="462" y2="305" stroke="var(--accent-primary)" strokeWidth="2.5" />
          <text x="467" y="309" fontSize="10.5" fill="var(--ink-secondary)">
            0% 坏账纯汇损
          </text>
          <line
            x1="556"
            y1="305"
            x2="576"
            y2="305"
            stroke="var(--accent-danger)"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
          <text x="581" y="309" fontSize="10.5" fill="var(--ink-secondary)">
            叠加 12% 坏账
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
