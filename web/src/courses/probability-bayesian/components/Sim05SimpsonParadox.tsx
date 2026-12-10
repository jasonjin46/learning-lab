import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Scale, Shuffle } from 'lucide-react';
import {
  analyzeSimpsonParadox,
  applyRctRandomization,
  DEFAULT_L05_CHALLENGE_INPUT,
  evaluateLesson05Challenge,
  isStrongSimpsonReversal,
  KIDNEY_STONE_PRESET,
  LUXCO_BULB_PRESET,
  type SimpsonSubgroupInput,
} from '../math/simpsonParadox';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type PresetId = 'challenge' | 'kidney' | 'luxco' | 'custom';

export function Sim05SimpsonParadox() {
  const [preset, setPreset] = useState<PresetId>('challenge');
  const [input, setInput] = useState<SimpsonSubgroupInput>(DEFAULT_L05_CHALLENGE_INPUT);
  const [phase1ReversedObserved, setPhase1ReversedObserved] = useState<boolean>(false);

  const analysis = useMemo(() => analyzeSimpsonParadox(input), [input]);

  const applyInputUpdate = (next: SimpsonSubgroupInput, nextPreset: PresetId = 'custom') => {
    setInput(next);
    setPreset(nextPreset);
    const nextAnalysis = analyzeSimpsonParadox(next);
    if (isStrongSimpsonReversal(nextAnalysis)) {
      setPhase1ReversedObserved(true);
    }
  };

  const handleRctCure = () => {
    const balanced = applyRctRandomization(input, 200);
    setInput(balanced);
    setPreset('custom');
  };

  const handleTriggerDemoReversal = () => {
    applyInputUpdate(
      {
        ...input,
        nAMild: 20,
        nASevere: 180,
        nBMild: 180,
        nBSevere: 20,
      },
      'custom'
    );
  };

  const handleResetChallenge = () => {
    setInput(DEFAULT_L05_CHALLENGE_INPUT);
    setPreset('challenge');
    setPhase1ReversedObserved(false);
  };

  const challengeEval = useMemo(
    () =>
      evaluateLesson05Challenge({
        ...input,
        phase1ReversedObserved,
        analysis,
      }),
    [input, phase1ReversedObserved, analysis]
  );

  const isLuxco = preset === 'luxco';
  const group1Label = isLuxco ? '常规灯泡合格率' : '轻症组成功率';
  const group2Label = isLuxco ? '柔光灯泡合格率' : '重症组成功率';
  const aLabel = isLuxco ? 'A 厂' : '疗法 A';
  const bLabel = isLuxco ? 'B 厂' : '疗法 B';

  return (
    <section className="sim-card" aria-label="辛普森悖论与混杂因子权重反转实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · CONFOUNDING &amp; SIMPSON&apos;S PARADOX</span>
          <h3 className="sim-title">辛普森悖论反转器：分着赢、合着输的权重魔术</h3>
        </div>
        <div className="pill-group" role="group" aria-label="案例预设">
          <button
            type="button"
            className={`pill-btn ${preset === 'challenge' ? 'active' : ''}`}
            onClick={() => applyInputUpdate(DEFAULT_L05_CHALLENGE_INPUT, 'challenge')}
          >
            初始均衡对照组
          </button>
          <button
            type="button"
            className={`pill-btn ${preset === 'kidney' ? 'active' : ''}`}
            onClick={() => applyInputUpdate(KIDNEY_STONE_PRESET, 'kidney')}
          >
            肾结石真实病例 (1986)
          </button>
          <button
            type="button"
            className={`pill-btn ${preset === 'luxco' ? 'active' : ''}`}
            onClick={() => applyInputUpdate(LUXCO_BULB_PRESET, 'luxco')}
          >
            Luxco 灯泡厂 (G&amp;S)
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先点「阶段 1 快捷：倾斜人数权重制造反转」看总榜如何违背两个分组同时反转；接着点「阶段 2：执行 RCT 50/50 随机均衡对照」把混杂比例拉平，恢复真实因果排名！也可以直接切换右上角「肾结石真实病例 (1986)」或「Luxco 灯泡厂 (G&amp;S)」。
        </div>

        {/* Status Banner */}
        {analysis.isSimpsonReversal ? (
          <div
            role="status"
            style={{
              padding: '0.75rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-danger-soft)',
              border: '1px solid var(--accent-danger-border)',
              color: 'var(--accent-danger)',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0 }} />
            <div>
              <strong>辛普森反转已触发！</strong>
              {aLabel}在两个亚组里<strong>全部胜出</strong>（+{(analysis.diffMild * 100).toFixed(1)} 个百分点与 +{(analysis.diffSevere * 100).toFixed(1)} 个百分点），但因为{aLabel}接了{' '}
              <strong className="mono">{(analysis.shareASevere * 100).toFixed(0)}%</strong> 的高难度/重症样本（{bLabel}仅接{' '}
              <strong className="mono">{(analysis.shareBSevere * 100).toFixed(0)}%</strong>），汇总总成绩反而倒输{' '}
              <strong className="mono">{Math.abs(analysis.diffPooled * 100).toFixed(1)} 个百分点</strong>！
            </div>
          </div>
        ) : phase1ReversedObserved && analysis.isRctBalanced ? (
          <div
            role="status"
            style={{
              padding: '0.75rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-positive-soft)',
              border: '1px solid var(--accent-positive-border)',
              color: 'var(--accent-positive)',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
            }}
          >
            <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
            <div>
              <strong>RCT 随机对照成功消除了混杂偏倚！</strong>
              两组轻/重症比例统一拉齐至 50% / 50%，{aLabel}的真实因果优势（+{(analysis.diffPooled * 100).toFixed(1)} 个百分点）在汇总层面彻底恢复。
            </div>
          </div>
        ) : null}

        {/* Subgroup Sample Weight Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim05-na-mild"
            label={`${aLabel} · 轻症/常规组样本量`}
            value={input.nAMild}
            min={10}
            max={300}
            step={5}
            formatValue={(v) => `${v} 例`}
            helpText={`胜率 ${(analysis.rateAMild * 100).toFixed(1)}%`}
            onChange={(v) => applyInputUpdate({ ...input, nAMild: v })}
          />
          <SliderControl
            id="sim05-na-severe"
            label={`${aLabel} · 重症/高难组样本量`}
            value={input.nASevere}
            min={10}
            max={300}
            step={5}
            formatValue={(v) => `${v} 例`}
            helpText={`胜率 ${(analysis.rateASevere * 100).toFixed(1)}% · 重症占比 ${(analysis.shareASevere * 100).toFixed(0)}%`}
            onChange={(v) => applyInputUpdate({ ...input, nASevere: v })}
          />
          <SliderControl
            id="sim05-nb-mild"
            label={`${bLabel} · 轻症/常规组样本量`}
            value={input.nBMild}
            min={10}
            max={300}
            step={5}
            formatValue={(v) => `${v} 例`}
            helpText={`胜率 ${(analysis.rateBMild * 100).toFixed(1)}%`}
            onChange={(v) => applyInputUpdate({ ...input, nBMild: v })}
          />
          <SliderControl
            id="sim05-nb-severe"
            label={`${bLabel} · 重症/高难组样本量`}
            value={input.nBSevere}
            min={10}
            max={300}
            step={5}
            formatValue={(v) => `${v} 例`}
            helpText={`胜率 ${(analysis.rateBSevere * 100).toFixed(1)}% · 重症占比 ${(analysis.shareBSevere * 100).toFixed(0)}%`}
            onChange={(v) => applyInputUpdate({ ...input, nBSevere: v })}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleTriggerDemoReversal}>
            <Scale size={14} />
            <span>阶段 1 快捷：倾斜人数权重制造反转</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleRctCure}>
            <Shuffle size={14} />
            <span>阶段 2：执行 RCT 50/50 随机均衡对照</span>
          </button>
        </div>

        {/* Comparison Chart */}
        <div className="chart-frame">
          <BarChartSvg
            items={[
              {
                label: `${aLabel}·轻症`,
                value: analysis.rateAMild * 100,
                color: 'var(--accent-positive)',
                subLabel: `n=${analysis.nAMild}`,
              },
              {
                label: `${bLabel}·轻症`,
                value: analysis.rateBMild * 100,
                color: 'var(--ink-muted)',
                subLabel: `n=${analysis.nBMild}`,
              },
              {
                label: `${aLabel}·重症`,
                value: analysis.rateASevere * 100,
                color: 'var(--accent-positive)',
                subLabel: `n=${analysis.nASevere}`,
              },
              {
                label: `${bLabel}·重症`,
                value: analysis.rateBSevere * 100,
                color: 'var(--ink-muted)',
                subLabel: `n=${analysis.nBSevere}`,
              },
              {
                label: `${aLabel}·汇总`,
                value: analysis.pooledRateA * 100,
                color: analysis.diffPooled >= 0 ? 'var(--accent-primary)' : 'var(--accent-danger)',
                subLabel: `N=${analysis.nATotal}`,
              },
              {
                label: `${bLabel}·汇总`,
                value: analysis.pooledRateB * 100,
                color: analysis.diffPooled < 0 ? 'var(--accent-warning)' : 'var(--ink-muted)',
                subLabel: `N=${analysis.nBTotal}`,
              },
            ]}
            yFormat={(v) => `${v.toFixed(0)}%`}
            height={245}
            ariaLabel="辛普森悖论分组胜率与汇总胜率柱状对比图"
          />
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label={group1Label}
            value={`${(analysis.rateAMild * 100).toFixed(1)}% vs ${(analysis.rateBMild * 100).toFixed(1)}%`}
            hint={`${aLabel} 领先 ${analysis.diffMild >= 0 ? '+' : ''}${(analysis.diffMild * 100).toFixed(1)} 个百分点`}
            tone={analysis.diffMild > 0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label={group2Label}
            value={`${(analysis.rateASevere * 100).toFixed(1)}% vs ${(analysis.rateBSevere * 100).toFixed(1)}%`}
            hint={`${aLabel} 领先 ${analysis.diffSevere >= 0 ? '+' : ''}${(analysis.diffSevere * 100).toFixed(1)} 个百分点`}
            tone={analysis.diffSevere > 0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="盲目合并总计对比"
            value={`${(analysis.pooledRateA * 100).toFixed(1)}% vs ${(analysis.pooledRateB * 100).toFixed(1)}%`}
            hint={`${aLabel} 净差 ${analysis.diffPooled >= 0 ? '+' : ''}${(analysis.diffPooled * 100).toFixed(1)} 个百分点`}
            tone={analysis.isSimpsonReversal ? 'danger' : analysis.diffPooled > 0 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="重症难度占比 (A vs B)"
            value={`${(analysis.shareASevere * 100).toFixed(0)}% vs ${(analysis.shareBSevere * 100).toFixed(0)}%`}
            hint={analysis.isRctBalanced ? '50/50 完美随机均衡' : '混杂权重严重失衡！'}
            tone={analysis.isRctBalanced ? 'positive' : 'warning'}
          />
        </div>

        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          合并总成绩本质上是一个<strong>加权平均数</strong>：谁接手的“重症/高难活”比例高，谁的总分就被向下狠狠拽低。在医生把疑难杂症全都转诊给王牌疗法 A、把简单轻症留给疗法 B 时，哪怕疗法 A 面对每一类病人都更厉害，盲目合并总榜也一定会变成“B 胜 A 败”的假象——唯一能斩断混杂因子的手术刀，就是<strong>分层控制变量或随机对照试验（RCT）</strong>！
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-05-simpson-paradox"
          challengeId="ch-05-trigger-and-cure-simpson"
          title="两阶段闯关：先亲手制造“辛普森反转”，再用 RCT 治好它"
          goal="阶段 1：通过拖动样本量滑块（不改变亚组真实疗效，让 A 接大量重症、B 接大量轻症）触发强辛普森反转（A 两亚组均胜 ≥ 5 个百分点，但总计输 B ≥ 5 个百分点）；阶段 2：点击「阶段 2：执行 RCT 50/50 随机均衡对照」彻底消除反转并恢复总计 A > B。"
          isSolved={challengeEval.isSolved}
          hint={
            !phase1ReversedObserved
              ? '第一步先别急着点 RCT！试着把「疗法 A · 轻症/常规组样本量」拉低到 20、「疗法 A · 重症/高难组样本量」拉高到 180，同时把「疗法 B · 轻症/常规组样本量」拉高到 180、「疗法 B · 重症/高难组样本量」拉低到 20（或点击「阶段 1 快捷：倾斜人数权重制造反转」按钮），亲眼看着总榜反转！'
              : '漂亮，阶段 1 反转已记录！现在点击「阶段 2：执行 RCT 50/50 随机均衡对照」，把两组轻重症比例拉平，恢复因果真相！'
          }
          insightSummary="辛普森悖论证明了一件事：永远不要单凭一张“汇总总表”下因果结论！如果不搞清楚数据背后的分配机制（谁拿了硬骨头、谁拿了软柿子），两张完全真实的报表可以得出方向完全相反的结论。分层比较或随机对照试验（RCT），正是把“混杂权重”归零的科学照妖镜。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
