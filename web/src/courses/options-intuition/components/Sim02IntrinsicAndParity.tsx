import { useMemo, useState } from 'react';
import { ArrowRightLeft, RotateCcw, Scale } from 'lucide-react';
import type { OptionType } from '../math/blackScholes';
import { priceBsmOption } from '../math/blackScholes';
import {
  analyzeParityArbitrage,
  type ParityArbitrageDirection,
} from '../math/payoffAndParity';
import {
  createL02DefaultChallengeInput,
  evaluateL02Challenge,
  type L02ChallengeInput,
  OPTIONS_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = OPTIONS_CHALLENGES[1];

const DIRECTION_OPTIONS: Array<{
  id: ParityArbitrageDirection;
  label: string;
  desc: string;
}> = [
  {
    id: 'no-arbitrage',
    label: '观望不套利',
    desc: '认为市场无无风险套利空间',
  },
  {
    id: 'sell-call-buy-put-buy-stock-borrow-pvK',
    label: '卖 Call + 买 Put + 买现货 + 借 PV(K)',
    desc: '正向转换套利：当 C - P > S·e^(-qT) - K·e^(-rT) 时',
  },
  {
    id: 'buy-call-sell-put-short-stock-lend-pvK',
    label: '买 Call + 卖 Put + 空现货 + 贷 PV(K)',
    desc: '反向转换套利：当 C - P < S·e^(-qT) - K·e^(-rT) 时',
  },
];

export function Sim02IntrinsicAndParity() {
  const [input, setInput] = useState<L02ChallengeInput>(() => createL02DefaultChallengeInput());
  const [decompType, setDecompType] = useState<OptionType>('put');
  const [decompVol, setDecompVol] = useState(0.25);

  const parity = useMemo(
    () =>
      analyzeParityArbitrage({
        spot: input.spot,
        strike: input.strike,
        timeYears: input.timeYears,
        rate: input.rate,
        divYield: input.divYield,
        marketCallPrice: input.marketCallPrice,
        marketPutPrice: input.marketPutPrice,
        volForReference: decompVol,
      }),
    [input, decompVol],
  );

  const evaluation = useMemo(() => evaluateL02Challenge(input), [input]);

  // Intrinsic vs Time Value across multiple spots for the selected option type
  const decompRows = useMemo(() => {
    const spots = [
      Math.round(input.strike * 0.65),
      Math.round(input.strike * 0.8),
      Math.round(input.strike * 0.9),
      input.strike,
      Math.round(input.strike * 1.1),
      Math.round(input.strike * 1.25),
    ];
    return spots.map((s) => {
      const res = priceBsmOption(decompType, {
        spot: s,
        strike: input.strike,
        timeYears: input.timeYears,
        rate: input.rate,
        vol: decompVol,
        divYield: input.divYield,
      });
      return {
        spot: s,
        price: res.price,
        intrinsic: res.intrinsicValue,
        timeValue: res.timeValue,
      };
    });
  }, [decompType, input.strike, input.timeYears, input.rate, input.divYield, decompVol]);

  const spotDecomp = useMemo(
    () =>
      priceBsmOption(decompType, {
        spot: input.spot,
        strike: input.strike,
        timeYears: input.timeYears,
        rate: input.rate,
        vol: decompVol,
        divYield: input.divYield,
      }),
    [decompType, input.spot, input.strike, input.timeYears, input.rate, input.divYield, decompVol],
  );

  const barItems = useMemo(
    () => [
      {
        label: '现货内在价值',
        subLabel: decompType === 'call' ? 'max(S-K,0)' : 'max(K-S,0)',
        value: spotDecomp.intrinsicValue,
        color: 'var(--accent-primary)',
      },
      {
        label: '时间价值 (外在)',
        subLabel: spotDecomp.timeValue < 0 ? '利息损耗 < 0!' : 'V - Intrinsic',
        value: spotDecomp.timeValue,
        color: spotDecomp.timeValue < 0 ? 'var(--accent-danger)' : 'var(--accent-positive)',
      },
      {
        label: '期权市场总价',
        subLabel: decompType === 'call' ? 'Call Price' : 'Put Price',
        value: spotDecomp.price,
        color: 'var(--accent-purple)',
      },
    ],
    [spotDecomp, decompType],
  );

  const applyPreset = (mode: 'call-rich' | 'put-rich' | 'fair' | 'deep-itm-put') => {
    if (mode === 'call-rich') {
      setInput(createL02DefaultChallengeInput());
      return;
    }
    const base = {
      spot: mode === 'deep-itm-put' ? 65 : 100,
      strike: 100,
      timeYears: mode === 'deep-itm-put' ? 1.0 : 0.5,
      rate: mode === 'deep-itm-put' ? 0.08 : 0.05,
      divYield: 0,
    };
    const fairCall = priceBsmOption('call', { ...base, vol: decompVol }).price;
    const fairPut = priceBsmOption('put', { ...base, vol: decompVol }).price;
    if (mode === 'put-rich') {
      setInput({
        ...base,
        marketCallPrice: Number(fairCall.toFixed(4)),
        marketPutPrice: Number((fairPut + 2.4).toFixed(4)),
        chosenDirection: 'no-arbitrage',
      });
    } else if (mode === 'fair') {
      setInput({
        ...base,
        marketCallPrice: Number(fairCall.toFixed(4)),
        marketPutPrice: Number(fairPut.toFixed(4)),
        chosenDirection: 'no-arbitrage',
      });
    } else {
      setDecompType('put');
      setDecompVol(0.15);
      setInput({
        ...base,
        marketCallPrice: Number(priceBsmOption('call', { ...base, vol: 0.15 }).price.toFixed(4)),
        marketPutPrice: Number(priceBsmOption('put', { ...base, vol: 0.15 }).price.toFixed(4)),
        chosenDirection: 'no-arbitrage',
      });
    }
  };

  const handleReset = () => {
    setDecompVol(0.25);
    setInput(createL02DefaultChallengeInput());
  };

  const directionMatches =
    parity.arbitrageDirection !== 'no-arbitrage' &&
    input.chosenDirection === parity.arbitrageDirection;

  return (
    <section className="sim-card" aria-label="内在价值与时间价值分解及 Put-Call Parity 套利探测器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · VALUE DECOMPOSITION &amp; PARITY</span>
          <h3 className="sim-title">内在/时间价值拆解 &amp; Put-Call Parity 套利探测器</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('put-rich')}
          >
            <span>情景：Put 虚高 +$2.40</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('deep-itm-put')}
          >
            <span>深度实值欧式 Put 负时间价值</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('fair')}
          >
            <span>无套利均衡</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置为默认 Call 高估套利困境"
          >
            <RotateCcw size={14} />
            <span>重置挑战</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Controls */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim02-spot"
            label="标的价格 S"
            value={input.spot}
            min={55}
            max={135}
            step={1}
            formatValue={(v) => `$${v.toFixed(0)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="sim02-strike"
            label="行权价 K"
            value={input.strike}
            min={70}
            max={130}
            step={1}
            formatValue={(v) => `$${v.toFixed(0)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, strike: v }))}
          />
          <SliderControl
            id="sim02-rate"
            label="无风险利率 r"
            value={Math.round(input.rate * 100)}
            min={0}
            max={12}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="利率越大，K 的折现 PV(K) 越低"
            onChange={(v) => setInput((prev) => ({ ...prev, rate: v / 100 }))}
          />
          <SliderControl
            id="sim02-time"
            label="到期期限 T"
            value={Number(input.timeYears.toFixed(2))}
            min={0.1}
            max={2.0}
            step={0.1}
            formatValue={(v) => `${v.toFixed(1)} 年`}
            onChange={(v) => setInput((prev) => ({ ...prev, timeYears: v }))}
          />
          <SliderControl
            id="sim02-call"
            label="市场 Call 报价 C"
            value={input.marketCallPrice}
            min={0}
            max={45}
            step={0.25}
            formatValue={(v) => `$${v.toFixed(2)}`}
            helpText={`BSM 参考价：$${parity.referenceCallPrice.toFixed(2)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, marketCallPrice: v }))}
          />
          <SliderControl
            id="sim02-put"
            label="市场 Put 报价 P"
            value={input.marketPutPrice}
            min={0}
            max={45}
            step={0.25}
            formatValue={(v) => `$${v.toFixed(2)}`}
            helpText={`BSM 参考价：$${parity.referencePutPrice.toFixed(2)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, marketPutPrice: v }))}
          />
        </div>

        {/* Dual panels: Left = Intrinsic/Time decomposition; Right = Put-Call Parity */}
        <div className="compare-grid">
          <div className="compare-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '0.6rem',
              }}
            >
              <strong style={{ fontSize: '0.92rem' }}>A. 内在价值 vs 时间价值分解</strong>
              <div className="pill-group" role="group" aria-label="期权类型切换">
                <button
                  type="button"
                  className={`pill-btn ${decompType === 'call' ? 'active' : ''}`}
                  onClick={() => setDecompType('call')}
                >
                  Call
                </button>
                <button
                  type="button"
                  className={`pill-btn ${decompType === 'put' ? 'active' : ''}`}
                  onClick={() => setDecompType('put')}
                >
                  Put
                </button>
              </div>
            </div>
            <div className="chart-frame" style={{ padding: '0.45rem' }}>
              <BarChartSvg
                items={barItems}
                height={210}
                yFormat={(v) => `$${v.toFixed(1)}`}
                ariaLabel="当前标的价格下内在价值与时间价值柱状分解"
              />
            </div>
            <div className="data-table-wrap" style={{ marginTop: '0.65rem', marginBottom: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="num">标的 S</th>
                    <th className="num">总价 V</th>
                    <th className="num">内在价值</th>
                    <th className="num">时间价值</th>
                  </tr>
                </thead>
                <tbody>
                  {decompRows.map((row) => (
                    <tr key={row.spot}>
                      <td className="num">${row.spot}</td>
                      <td className="num">${row.price.toFixed(2)}</td>
                      <td className="num">${row.intrinsic.toFixed(2)}</td>
                      <td
                        className="num"
                        style={{
                          color:
                            row.timeValue < 0
                              ? 'var(--accent-danger)'
                              : 'var(--accent-positive)',
                          fontWeight: 600,
                        }}
                      >
                        {row.timeValue >= 0 ? '+' : ''}
                        ${row.timeValue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="compare-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Scale size={16} style={{ color: 'var(--accent-primary)' }} />
              <strong style={{ fontSize: '0.92rem' }}>B. Put-Call Parity 平价天平与套利执行</strong>
            </div>

            <div className="sim-metrics-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              <MetricCard
                label="市场价差 (C − P)"
                value={`$${parity.marketDiff.toFixed(2)}`}
                hint={`理论合成 Put：$${parity.syntheticPutFromCall.toFixed(2)}`}
              />
              <MetricCard
                label="理论平价 S − PV(K)"
                value={`$${parity.theoreticalDiff.toFixed(2)}`}
                hint={`PV(K) = $${parity.pvStrike.toFixed(2)}`}
              />
              <MetricCard
                label="平价偏离缺口"
                value={`${parity.parityGap >= 0 ? '+' : ''}$${parity.parityGap.toFixed(2)}`}
                hint={
                  parity.absGap < 1e-4
                    ? '严格满足平价铁律'
                    : parity.parityGap > 0
                      ? 'Call 相对高估 / Put 相对便宜'
                      : 'Put 相对高估 / Call 相对便宜'
                }
                tone={parity.absGap >= 1.5 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="可执行无风险利润"
                value={directionMatches ? `+$${parity.lockedArbitrageProfit.toFixed(2)}` : '$0.00'}
                hint={`净方向敞口 (Delta) = ${parity.netDeltaAtEntry}（方向无关）`}
                tone={directionMatches && parity.lockedArbitrageProfit >= 1.5 ? 'positive' : 'neutral'}
              />
            </div>

            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                <ArrowRightLeft size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                选择你的无风险套利指令（卖高估腿 + 买低估腿）：
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {DIRECTION_OPTIONS.map((opt) => {
                  const selected = input.chosenDirection === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInput((prev) => ({ ...prev, chosenDirection: opt.id }))}
                      style={{
                        textAlign: 'left',
                        padding: '0.58rem 0.78rem',
                        borderRadius: 'var(--radius-sm)',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: selected ? 'var(--accent-primary)' : 'var(--border-strong)',
                        background: selected ? 'var(--accent-primary-soft)' : 'var(--bg-page)',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {directionMatches && parity.syntheticLegs.length > 0 && (
              <div className="data-table-wrap" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>合成腿</th>
                      <th>操作</th>
                      <th className="num">期初现金流</th>
                      <th>到期日现金流</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parity.syntheticLegs.map((leg) => (
                      <tr key={leg.instrument}>
                        <td>{leg.instrument}</td>
                        <td className="mono">{leg.action.toUpperCase()}</td>
                        <td className="num">
                          {leg.cashFlowAtT0 >= 0 ? '+' : '-'}${Math.abs(leg.cashFlowAtT0).toFixed(2)}
                        </td>
                        <td className="mono">{leg.payoffAtExpiryDescription}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <ChallengeCard
          courseSlug="options-intuition"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evaluation.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
