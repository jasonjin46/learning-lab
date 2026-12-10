import { useMemo, useState } from 'react';
import { AlertTriangle, ShieldCheck, ShieldOff, Zap } from 'lucide-react';
import {
  DOC09_GEV_PRESETS,
  computeGevMargin,
  computeNormalMargin,
  simulateRiskCockpit,
  type CockpitScenario,
  type GuardrailEvent,
} from '../math/riskGuardrails';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson10Challenge } from '../math/challenges';

type GevPresetKey = '1d_inverse_long' | '1d_inverse_short' | '1d_standard_short';

const SCENARIO_OPTIONS: ReadonlyArray<{
  id: CockpitScenario;
  label: string;
  desc: string;
}> = [
  {
    id: 'black_thursday_50',
    label: '黑色星期四 (-50% 瀑布)',
    desc: '复刻 2020-03-12 极端暴跌 -50.5%，第 12–19 小时叠加交易所 API 卡顿断网与强平瀑布。',
  },
  {
    id: 'flash_crash_30',
    label: '突发插针闪崩 (-30%)',
    desc: '快速急跌 -30% 后深 V 反弹，第 10–14 小时突发流动性真空与 API 断连。',
  },
  {
    id: 'grinding_bear_60',
    label: '阴跌失血熊市 (-60%)',
    desc: '持续多阶段下挫累计 -60%，第 18–23 小时叠加断网跳空缺口，检验阶梯降仓韧性。',
  },
];

const GEV_CONTRACT_OPTIONS: ReadonlyArray<{
  key: GevPresetKey;
  label: string;
  note: string;
}> = [
  {
    key: '1d_inverse_long',
    label: 'BTC 反向永续做多',
    note: '币本位抵押 + 双曲线凹性双重绞杀：左尾厚尾指数 τ = 0.3102（空头的 2.18 倍）',
  },
  {
    key: '1d_inverse_short',
    label: 'BTC 反向永续做空',
    note: '币价上涨时 BTC 抵押品同步升值缓冲亏损：右尾 τ = 0.1424，显著轻于反向多头',
  },
  {
    key: '1d_standard_short',
    label: 'BTC 线性标准做空',
    note: 'USDT 本位线性合约：多空近似对称，右尾 τ = 0.2097（对比反向多空严重不对称）',
  },
];

const PROB_STOPS = [0.05, 0.02, 0.01, 0.001] as const;

function fmtUsd(val: number): string {
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

function fmtProb(p: number): string {
  if (p >= 0.01) return `${(p * 100).toFixed(0)}%`;
  return `${(p * 100).toFixed(1)}%`;
}

function verdictText(
  verdict: 'survived_intact' | 'survived_bruised' | 'critical_damage' | 'liquidated',
): { label: string; tone: 'positive' | 'warning' | 'danger' } {
  if (verdict === 'survived_intact') return { label: '完好存活', tone: 'positive' };
  if (verdict === 'survived_bruised') return { label: '轻伤幸存', tone: 'warning' };
  if (verdict === 'critical_damage') return { label: '重伤残血', tone: 'danger' };
  return { label: '强平爆仓归零', tone: 'danger' };
}

function formatEventChinese(
  ev: GuardrailEvent,
  desiredLeverage: number,
  prices: readonly number[],
  disconnectWindow: { startBar: number; endBar: number },
): { badge: string; badgeClass: string; text: string } {
  const px = prices[ev.bar] ?? prices[0];
  const inDisconnect = ev.bar >= disconnectWindow.startBar && ev.bar <= disconnectWindow.endBar;

  switch (ev.guardrail) {
    case 'hard_leverage_cap':
      return {
        badge: '① 硬杠杆上限',
        badgeClass: 'badge-verified',
        text: `开盘拦截过度杠杆：将目标杠杆从 ${desiredLeverage.toFixed(1)}x 强制压至 ${ev.leverageAfter.toFixed(1)}x（极值理论安全帽）。`,
      };
    case 'daily_kill_switch':
      return {
        badge: '② 单日熔断止损',
        badgeClass: 'badge-info',
        text: `24h 滚动亏损触及 -5% 红线（标的价格 $${px.toFixed(0)}），立即清仓降至 0x，保住权益 ${fmtUsd(ev.equityAtEvent)}。`,
      };
    case 'drawdown_derisk':
      return {
        badge: '③ 回撤阶梯降仓',
        badgeClass: 'badge-warn',
        text: `触发只减不加降级规则（价格 $${px.toFixed(0)}），主动将有效杠杆压降至 ${ev.leverageAfter.toFixed(2)}x，当时权益 ${fmtUsd(ev.equityAtEvent)}。`,
      };
    case 'exchange_reduce_only':
      return {
        badge: '④ 交易所 Reduce-Only 止损',
        badgeClass: 'badge-verified',
        text: `${inDisconnect ? 'API 断网期间由交易所撮合引擎原生触发！' : '由交易所撮合引擎原生触发，'}按含滑点保护价清仓至 0x（杜绝意外翻向开反单），保住权益 ${fmtUsd(ev.equityAtEvent)}。`,
      };
    case 'disconnect_blocked':
      return {
        badge: '断网阻断本地脚本',
        badgeClass: 'badge-warn',
        text: `API 断网窗口内本地风控指令无法送达交易所（价格 $${px.toFixed(0)}）！仓位无法减仓，有效杠杆被动飙升至 ${ev.leverageAfter.toFixed(1)}x。`,
      };
    case 'liquidation':
      return {
        badge: '强平归零',
        badgeClass: 'badge-warn',
        text: `价格跌至 $${px.toFixed(0)} 击穿维持保证金线，账户被强制清算归零（$0）。`,
      };
  }
}

export function Sim10RiskCockpit() {
  // Lab A state: Black Swan & Disconnect Guardrail Cockpit (starts in naked Black Thursday dilemma)
  const [scenario, setScenario] = useState<CockpitScenario>('black_thursday_50');
  const [desiredLeverage, setDesiredLeverage] = useState<number>(15);
  const [hardCapOn, setHardCapOn] = useState<boolean>(false);
  const [dailyKillOn, setDailyKillOn] = useState<boolean>(false);
  const [ddLadderOn, setDdLadderOn] = useState<boolean>(false);
  const [exchangeStopOn, setExchangeStopOn] = useState<boolean>(false);
  const [earlyDisconnect, setEarlyDisconnect] = useState<boolean>(true);

  // Lab B state: GEV vs Normal Margin Comparator
  const [gevKey, setGevKey] = useState<GevPresetKey>('1d_inverse_long');
  const [probStopIdx, setProbStopIdx] = useState<number>(2); // default p = 1% (0.01)

  const cockpit = useMemo(
    () =>
      simulateRiskCockpit({
        initialCapital: 100_000,
        desiredLeverage,
        scenario,
        disconnectWindow:
          earlyDisconnect && scenario === 'black_thursday_50'
            ? { startBar: 8, endBar: 19 }
            : undefined,
        mmr: 0.005,
        guardrails: {
          hardLeverageCap: { enabled: hardCapOn, maxLeverage: 3.0 },
          dailyLossKillSwitch: { enabled: dailyKillOn, maxDailyLossPct: 0.05 },
          drawdownDeriskLadder: {
            enabled: ddLadderOn,
            tier1Dd: 0.1,
            tier1Scale: 0.5,
            tier2Dd: 0.18,
            tier2Scale: 0.25,
          },
          exchangeReduceOnlyStop: { enabled: exchangeStopOn, stopLossMovePct: 0.08 },
        },
      }),
    [desiredLeverage, scenario, earlyDisconnect, hardCapOn, dailyKillOn, ddLadderOn, exchangeStopOn],
  );

  const cockpitSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'naked-account',
        label: '无护栏裸奔账户',
        color: 'var(--accent-danger)',
        values: cockpit.naked.equityCurve,
        strokeWidth: 2.3,
        dashed: false,
      },
      {
        id: 'protected-account',
        label: '风控护栏保护账户',
        color: 'var(--accent-positive)',
        values: cockpit.protected.equityCurve,
        strokeWidth: 3.1,
      },
    ],
    [cockpit],
  );

  const enabledGuardrailCount =
    Number(hardCapOn) + Number(dailyKillOn) + Number(ddLadderOn) + Number(exchangeStopOn);

  const nakedVerdict = verdictText(cockpit.naked.survivalVerdict);
  const protVerdict = verdictText(cockpit.protected.survivalVerdict);
  const activeScenarioMeta =
    SCENARIO_OPTIONS.find((s) => s.id === scenario) ?? SCENARIO_OPTIONS[0];

  const challenge = useMemo(
    () =>
      evaluateLesson10Challenge({
        scenario,
        desiredLeverage,
        hardCapOn,
        dailyKillOn,
        ddLadderOn,
        exchangeStopOn,
        earlyDisconnect,
      }),
    [scenario, desiredLeverage, hardCapOn, dailyKillOn, ddLadderOn, exchangeStopOn, earlyDisconnect],
  );

  const resetChallenge = () => {
    setScenario('black_thursday_50');
    setDesiredLeverage(15);
    setHardCapOn(false);
    setDailyKillOn(false);
    setDdLadderOn(false);
    setExchangeStopOn(false);
    setEarlyDisconnect(true);
  };

  // Lab B calculations
  const tailProb = PROB_STOPS[probStopIdx] ?? 0.01;
  const gevPreset = DOC09_GEV_PRESETS[gevKey];
  const gevContractMeta =
    GEV_CONTRACT_OPTIONS.find((c) => c.key === gevKey) ?? GEV_CONTRACT_OPTIONS[0];

  const gevRes = useMemo(
    () =>
      computeGevMargin({
        mu: gevPreset.mu,
        sigma: gevPreset.sigma,
        tau: gevPreset.tau,
        exceedanceProb: tailProb,
      }),
    [gevPreset, tailProb],
  );

  const normSingle = useMemo(
    () =>
      computeNormalMargin({
        meanPct: gevPreset.normalMeanPct,
        stdPct: gevPreset.normalStdPct,
        exceedanceProb: tailProb,
        blockPeriods: 1,
        side: gevPreset.side,
      }),
    [gevPreset, tailProb],
  );

  const normAligned = useMemo(
    () =>
      computeNormalMargin({
        meanPct: gevPreset.normalMeanPct,
        stdPct: gevPreset.normalStdPct,
        exceedanceProb: tailProb,
        blockPeriods: gevPreset.blockPeriods,
        side: gevPreset.side,
      }),
    [gevPreset, tailProb],
  );

  const underestSinglePct =
    gevRes.marginPct > 1e-6
      ? ((gevRes.marginPct - normSingle.marginPct) / gevRes.marginPct) * 100
      : 0;
  const underestAlignedPct =
    gevRes.marginPct > 1e-6
      ? ((gevRes.marginPct - normAligned.marginPct) / gevRes.marginPct) * 100
      : 0;

  const barItems = useMemo(
    () => [
      {
        label: '100x 营销线',
        value: 1.0,
        color: 'var(--ink-faint)',
        subLabel: '100.0x 杠杆',
      },
      {
        label: '正态保证金 (单日)',
        value: Number(normSingle.marginPct.toFixed(2)),
        color: 'var(--accent-warning)',
        subLabel: `对应 ${normSingle.maxSafeLeverage.toFixed(1)}x`,
      },
      {
        label: '对齐正态 (10日块)',
        value: Number(normAligned.marginPct.toFixed(2)),
        color: 'var(--accent-warning)',
        subLabel: `对应 ${normAligned.maxSafeLeverage.toFixed(1)}x`,
      },
      {
        label: '极值理论 GEV',
        value: Number(gevRes.marginPct.toFixed(2)),
        color: 'var(--accent-danger)',
        subLabel: `安全上限 ${gevRes.maxSafeLeverage.toFixed(1)}x`,
      },
    ],
    [normSingle, normAligned, gevRes],
  );

  const labAInsight = useMemo(() => {
    if (enabledGuardrailCount === 0) {
      return `当前已关闭全部 4 道护栏，保护账户与裸奔账户重合！在 ${desiredLeverage}x 杠杆下遭遇本次极端行情，账户${cockpit.protected.liquidated ? `于第 ${cockpit.protected.liquidationBar} 小时直接强平归零（$0）` : `最大回撤高达 -${(cockpit.protected.maxDrawdown * 100).toFixed(1)}%`}。试试逐一打开上方 4 个护栏开关，看看哪一层防线救了你的命！`;
    }
    if (cockpit.protected.liquidated) {
      return `🚨 即使开了 ${enabledGuardrailCount} 道护栏，账户依然在第 ${cockpit.protected.liquidationBar} 小时爆仓归零！原因很致命：没有「硬杠杆上限」兜底或缺失「交易所侧 Reduce-Only 止损」，断网瀑布瞬间有效杠杆飙升击穿维持保证金。`;
    }
    if (cockpit.naked.liquidated) {
      return `🛡️ 生死分水岭！同一场暴跌叠加 API 断网，${desiredLeverage}x 裸奔账户在第 ${cockpit.naked.liquidationBar} 小时彻底归零（$0）；而启用 ${enabledGuardrailCount} 道风控护栏后，账户安然保住 ${fmtUsd(cockpit.protected.finalEquity)}（直接挽回 ${fmtUsd(cockpit.capitalSaved)}），把毁灭性破产压缩为可控皮外伤！`;
    }
    return `在较低杠杆（${desiredLeverage}x）下裸奔账户虽勉强存活，但最大回撤仍达 -${(cockpit.naked.maxDrawdown * 100).toFixed(1)}%；护栏保护账户将回撤控制在 -${(cockpit.protected.maxDrawdown * 100).toFixed(1)}%，保留权益 ${fmtUsd(cockpit.protected.finalEquity)}。试着把初始杠杆拉到 10x–20x 观察裸奔与护栏的剧烈分化。`;
  }, [cockpit, desiredLeverage, enabledGuardrailCount]);

  return (
    <section className="sim-card" aria-label="黑天鹅风控驾驶舱与 GEV 极值保证金实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · BLACK SWAN &amp; EVT RISK ENGINE</span>
          <h3 className="sim-title">黑天鹅与断网风控驾驶舱 &amp; 极值理论 (GEV) 保证金对照</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {cockpit.protected.adlCascadeHazard ? (
            <span
              className="badge"
              style={{
                background: 'var(--accent-danger-soft)',
                color: 'var(--accent-danger)',
                borderColor: 'var(--accent-danger-border)',
              }}
            >
              <AlertTriangle size={13} />
              <span>ADL / 强平瀑布高危区</span>
            </span>
          ) : (
            <span className="badge badge-verified">
              <ShieldCheck size={13} />
              <span>已脱离强平瀑布与 ADL 危险区</span>
            </span>
          )}
        </div>
      </div>

      <div className="sim-body">
        {/* ================= LAB A ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              padding: '0.55rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-primary-soft)',
              fontSize: '0.82rem',
              color: 'var(--ink-secondary)',
              lineHeight: 1.55,
            }}
          >
            <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
            先点「全部关闭 (裸奔)」看 15x 账户如何瞬间归零；再点<strong>「仅本地风控 (看断网击穿)」</strong>看 API 断网如何让本地脚本集体哑火，最后打开下方「④ 交易所侧只减仓止损」见证起死回生！
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Zap size={17} color="var(--accent-danger)" />
              <strong style={{ fontSize: '0.98rem' }}>Lab A · 黑天鹅与断网场景风控驾驶舱</strong>
              <span className="badge badge-neutral mono">初始本金 $100,000</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDesiredLeverage(15);
                  setHardCapOn(false);
                  setDailyKillOn(false);
                  setDdLadderOn(false);
                  setExchangeStopOn(false);
                  setEarlyDisconnect(false);
                }}
              >
                <ShieldOff size={13} />
                <span>全部关闭 (裸奔)</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setScenario('black_thursday_50');
                  setDesiredLeverage(6);
                  setHardCapOn(false);
                  setDailyKillOn(true);
                  setDdLadderOn(true);
                  setExchangeStopOn(false);
                  setEarlyDisconnect(true);
                }}
              >
                仅本地风控 (看断网击穿)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDesiredLeverage(15);
                  setHardCapOn(true);
                  setDailyKillOn(true);
                  setDdLadderOn(true);
                  setExchangeStopOn(true);
                  setEarlyDisconnect(false);
                }}
              >
                <ShieldCheck size={13} />
                <span>4 道护栏全开</span>
              </button>
            </div>
          </div>

          <div className="pill-group" role="tablist" aria-label="压力测试场景选择">
            {SCENARIO_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={scenario === opt.id}
                className={`pill-btn ${scenario === opt.id ? 'active' : ''}`}
                onClick={() => setScenario(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '-0.35rem' }}>
            {activeScenarioMeta.desc}
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim10-desired-leverage"
              label="账户目标开仓杠杆"
              value={desiredLeverage}
              min={2}
              max={20}
              step={1}
              formatValue={(v) => `${v}x`}
              helpText="真实永续持仓合约张数固定，下跌时有效杠杆会自然被动飙升"
              onChange={setDesiredLeverage}
            />
          </div>

          {/* 4 independent guardrail toggle-chips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
              独立开关 4 道实盘风控护栏（已开启 {enabledGuardrailCount}/4）：
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                aria-pressed={hardCapOn}
                className={`toggle-chip ${hardCapOn ? 'positive-on' : ''}`}
                onClick={() => setHardCapOn((v) => !v)}
              >
                <span>{hardCapOn ? '✓' : '○'}</span>
                <span>① 硬杠杆上限 (≤3x 极值安全帽)</span>
              </button>
              <button
                type="button"
                aria-pressed={dailyKillOn}
                className={`toggle-chip ${dailyKillOn ? 'positive-on' : ''}`}
                onClick={() => setDailyKillOn((v) => !v)}
              >
                <span>{dailyKillOn ? '✓' : '○'}</span>
                <span>② 单日亏损熔断止损 (-5%)</span>
              </button>
              <button
                type="button"
                aria-pressed={ddLadderOn}
                className={`toggle-chip ${ddLadderOn ? 'positive-on' : ''}`}
                onClick={() => setDdLadderOn((v) => !v)}
              >
                <span>{ddLadderOn ? '✓' : '○'}</span>
                <span>③ 回撤阶梯降仓 (-10% 砍半 / -18% 砍至 25%)</span>
              </button>
              <button
                type="button"
                aria-pressed={exchangeStopOn}
                className={`toggle-chip ${exchangeStopOn ? 'positive-on' : ''}`}
                onClick={() => setExchangeStopOn((v) => !v)}
              >
                <span>{exchangeStopOn ? '✓' : '○'}</span>
                <span>④ 交易所侧只减仓止损 (Reduce-Only，防断网/翻向)</span>
              </button>
              {scenario === 'black_thursday_50' && (
                <button
                  type="button"
                  aria-pressed={earlyDisconnect}
                  className={`toggle-chip ${earlyDisconnect ? 'danger-on' : ''}`}
                  onClick={() => setEarlyDisconnect((v) => !v)}
                >
                  <span>{earlyDisconnect ? '⚡' : '○'}</span>
                  <span>暴跌首小时 API 即断网 (8h–19h)</span>
                </button>
              )}
            </div>
          </div>

          <div className="chart-frame">
            <LineChartSvg
              series={cockpitSeries}
              height={285}
              yMin={0}
              yFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
              xLabels={(idx) => `${idx}h`}
              shadedRegion={{
                startIndex: cockpit.disconnectWindow.startBar,
                endIndex: cockpit.disconnectWindow.endBar,
                color: 'rgba(180, 83, 9, 0.14)',
                label: 'API 断网 / 强平瀑布窗口',
              }}
              horizontalGuides={[
                { y: 100_000, label: '初始本金 $100k', color: 'var(--chart-label)', dashed: true },
                { y: 0, label: '强平归零线 $0', color: 'var(--accent-danger)', dashed: true },
              ]}
              ariaLabel="无护栏裸奔账户与风控护栏保护账户权益曲线对比"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                <span>无护栏裸奔账户（{nakedVerdict.label}）</span>
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'var(--accent-positive)', height: '4px' }}
                />
                <strong>护栏保护账户（{protVerdict.label}）</strong>
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'rgba(180, 83, 9, 0.35)', height: '10px' }}
                />
                <span>
                  API 断网窗口（第 {cockpit.disconnectWindow.startBar}h–
                  {cockpit.disconnectWindow.endBar}h，本地脚本无法发单）
                </span>
              </span>
            </div>
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="无护栏裸奔终值"
              value={fmtUsd(cockpit.naked.finalEquity)}
              hint={
                cockpit.naked.liquidated
                  ? `第 ${cockpit.naked.liquidationBar}h 强平归零 · 触发瀑布风险`
                  : `最大回撤 -${(cockpit.naked.maxDrawdown * 100).toFixed(1)}%`
              }
              tone={nakedVerdict.tone}
            />
            <MetricCard
              label="护栏保护终值"
              value={fmtUsd(cockpit.protected.finalEquity)}
              hint={
                cockpit.protected.liquidated
                  ? `第 ${cockpit.protected.liquidationBar}h 仍被击穿归零`
                  : `${protVerdict.label} · 最大回撤 -${(cockpit.protected.maxDrawdown * 100).toFixed(1)}%`
              }
              tone={protVerdict.tone}
            />
            <MetricCard
              label="护栏直接挽回本金"
              value={`${cockpit.capitalSaved >= 0 ? '+' : ''}${fmtUsd(cockpit.capitalSaved)}`}
              hint={`较裸奔账户多保留 ${((cockpit.capitalSaved / cockpit.initialCapital) * 100).toFixed(1)}% 本金`}
              tone={
                cockpit.capitalSaved > 20_000
                  ? 'positive'
                  : cockpit.capitalSaved < 0
                    ? 'warning'
                    : 'neutral'
              }
            />
            <MetricCard
              label="强平瀑布 / ADL 警报"
              value={cockpit.protected.adlCascadeHazard ? '高危暴露' : '安全隔离'}
              hint={
                cockpit.naked.adlCascadeHazard && !cockpit.protected.adlCascadeHazard
                  ? '裸奔仓位陷入强平级联，护栏成功避险'
                  : cockpit.protected.adlCascadeHazard
                    ? '高杠杆暴露于级联强平与对手方 ADL 风险'
                    : '低倍敞口避开强平瀑布核心区'
              }
              tone={cockpit.protected.adlCascadeHazard ? 'danger' : 'positive'}
            />
          </div>

          {/* Live Guardrail Event Log */}
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.9rem 1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.55rem',
                fontSize: '0.84rem',
                fontWeight: 700,
              }}
            >
              <span>实时风控护栏触发日志（按小时时间线）</span>
              <span className="mono" style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                共记录 {cockpit.triggeredEvents.length} 条事件
              </span>
            </div>
            {cockpit.triggeredEvents.length === 0 ? (
              <div style={{ fontSize: '0.83rem', color: 'var(--ink-muted)' }}>
                本次模拟未触发任何护栏事件（当前所有护栏关闭或未触及触发阈值）。
              </div>
            ) : (
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                {cockpit.triggeredEvents.map((ev, idx) => {
                  const formatted = formatEventChinese(
                    ev,
                    desiredLeverage,
                    cockpit.prices,
                    cockpit.disconnectWindow,
                  );
                  return (
                    <li
                      key={`${ev.bar}-${ev.guardrail}-${idx}`}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'baseline',
                        gap: '0.5rem',
                        fontSize: '0.82rem',
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.5,
                      }}
                    >
                      <span className="mono" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                        [{String(ev.bar).padStart(2, '0')}h]
                      </span>
                      <span className={`badge ${formatted.badgeClass}`}>{formatted.badge}</span>
                      <span>{formatted.text}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="sim-insight">{labAInsight}</div>

          <ChallengeCard
            courseSlug="quant-intuition"
            lessonId={challenge.lessonId}
            challengeId={challenge.challengeId}
            title="闯关任务：在黑色星期四 + API 断网危机中配置护栏死里逃生"
            goal="保持初始目标杠杆 ≥ 10x（不靠调成 1x 躲压力测试），开启「① 硬杠杆上限」与「④ 交易所侧 Reduce-Only 止损」，在断网瀑布中躲过强平、保住 ≥ $75,000（75% 以上）本金并脱离 ADL 高危区。"
            isSolved={challenge.isSolved}
            checklist={challenge.checklist}
            progressLabel={challenge.progressLabel}
            hint={
              desiredLeverage < 10
                ? '目标杠杆被拉低到了 10x 以下——请保持 ≥ 10x 目标杠杆接受压力测试，靠风控护栏本身把风险关进笼子！'
                : !hardCapOn || !exchangeStopOn
                  ? '单靠本地脚本（②/③）会在 API 断网窗口里哑火，而单靠其中一道也扛不住 -50.5% 瀑布！请同时点亮「① 硬杠杆上限」与「④ 交易所侧 Reduce-Only 止损」。'
                  : '调整护栏组合或切回「黑色星期四 (-50% 瀑布)」查看保护效果。'
            }
            insightSummary="恭喜通关！这就是多道工程护栏互相兜底的真正威力：在 15x 高杠杆 + API 断网 + -50.5% 暴跌的三重绝境下，本地熔断和降仓脚本都会在断网窗口失灵，唯独「① 硬杠杆上限（压至 ≤3x）+ ④ 交易所原生 Reduce-Only 止损」能在断网瞬间守住 $76,000 本金底线！"
            onResetChallenge={resetChallenge}
          />
        </div>

        {/* Studio divider between Lab A and Lab B */}
        <hr style={{ border: 'none', borderTop: '1px dashed var(--border-strong)', margin: '0.35rem 0' }} />

        {/* ================= LAB B ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              padding: '0.55rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-primary-soft)',
              fontSize: '0.82rem',
              color: 'var(--ink-secondary)',
              lineHeight: 1.55,
            }}
          >
            <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
            把下方「允许强平风险概率 p」拖到 <strong>1%</strong> 和 <strong>0.1%</strong>，再切换「反向做多 / 反向做空 / 线性做空」，亲眼看正态模型为何比极值理论 (GEV) 低估一半以上的保命保证金！
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
              <AlertTriangle size={17} color="var(--accent-warning)" />
              <strong style={{ fontSize: '0.98rem' }}>
                Lab B · 极值理论 (GEV/Fréchet) vs 正态模型保证金对照
              </strong>
              <span className="badge badge-warn mono" style={{ whiteSpace: 'nowrap' }}>
                BitMEX 2017–2021 实证参数
              </span>
            </div>
          </div>

          <div className="pill-group" role="tablist" aria-label="合约类型与方向预设">
            {GEV_CONTRACT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={gevKey === opt.key}
                className={`pill-btn ${gevKey === opt.key ? 'active' : ''}`}
                onClick={() => setGevKey(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '-0.35rem' }}>
            {gevContractMeta.note}
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim10-gev-prob"
              label="允许的尾部强平风险概率 p（5% / 2% / 1% / 0.1%）"
              value={probStopIdx}
              min={0}
              max={3}
              step={1}
              formatValue={(idx) => `p = ${fmtProb(PROB_STOPS[idx] ?? 0.01)}`}
              helpText="越往右（风险容忍度越严苛），厚尾 Fréchet 与正态模型的剪刀差越触目惊心"
              onChange={setProbStopIdx}
            />
          </div>

          <div className="chart-frame">
            <BarChartSvg
              items={barItems}
              height={240}
              yFormat={(v) => `${v.toFixed(1)}%`}
              ariaLabel="正态 VaR 与极值理论 GEV 所需最低安全保证金比例柱状对比"
            />
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label={`极值理论 GEV 安全保证金 (p=${fmtProb(tailProb)})`}
              value={`${gevRes.marginPct.toFixed(2)}%`}
              hint={`对应最高安全杠杆 ${gevRes.maxSafeLeverage.toFixed(1)}x（厚尾指数 τ = ${gevPreset.tau}）`}
              tone="danger"
            />
            <MetricCard
              label="天真正态估算保证金 (单日 VaR)"
              value={`${normSingle.marginPct.toFixed(2)}%`}
              hint={`低估真实需求 ${underestSinglePct.toFixed(1)}%（误以为可开 ${normSingle.maxSafeLeverage.toFixed(1)}x）`}
              tone="warning"
            />
            <MetricCard
              label="拉齐窗口正态保证金 (10日块)"
              value={`${normAligned.marginPct.toFixed(2)}%`}
              hint={`拉齐窗口仍低估 ${underestAlignedPct.toFixed(1)}%（对应 ${normAligned.maxSafeLeverage.toFixed(1)}x）`}
              tone={underestAlignedPct >= 50 ? 'danger' : 'warning'}
            />
            <MetricCard
              label="极端尾部形态判定"
              value="厚尾不封顶 (Fréchet)"
              hint={`Coles 参数 μ=${gevPreset.mu}, σ=${gevPreset.sigma}, τ=${gevPreset.tau}`}
              tone="neutral"
            />
          </div>

          <div className="sim-insight">
            <strong>正态模型的致命幻觉：</strong>在「{gevContractMeta.label}」、风险容忍度{' '}
            <code>p = {fmtProb(tailProb)}</code> 下，极值理论（GEV）要求至少留足{' '}
            <strong>{gevRes.marginPct.toFixed(2)}%</strong> 保证金（安全杠杆上限仅{' '}
            <strong>{gevRes.maxSafeLeverage.toFixed(1)}x</strong>）；而单日正态模型只报出{' '}
            <strong>{normSingle.marginPct.toFixed(2)}%</strong>（低估{' '}
            <strong>{underestSinglePct.toFixed(1)}%</strong>），哪怕把正态模型严格对齐到 10 日监测块（
            <strong>{normAligned.marginPct.toFixed(2)}%</strong>），依然低估真实风险{' '}
            <strong>
              {underestAlignedPct >= 30 ? `高达 ${underestAlignedPct.toFixed(1)}%` : `${underestAlignedPct.toFixed(1)}%`}
            </strong>
            ！参照最严苛的 BTC 反向永续多头 <code>p = 1%</code> 基准（需 <strong>32.56%</strong> 保证金 ≈{' '}
            <strong>3.1x</strong>），第 1 道护栏必须把加密杠杆安全帽锚定在 <strong>≤ 3x</strong>，而不是轻信交易所的 100x 营销数字。
          </div>
        </div>
      </div>
    </section>
  );
}
