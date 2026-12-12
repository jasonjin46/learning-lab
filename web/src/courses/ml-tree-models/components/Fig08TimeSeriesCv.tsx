import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { computeFwer } from '../math/timeSeriesCv';

const FWER_100 = computeFwer(0.05, 100); // 0.994079...

export function Fig08TimeSeriesCv() {
  // ===== Figure 1: Four Time-Series Splitting Protocols =====
  // Timeline spans x: 170..688 (width 518) across t = 0..100
  const tlX0 = 172;
  const tlW = 512;
  const mapT = (pct: number) => tlX0 + (pct / 100) * tlW;

  // Random K-Fold interleaved segments (10 blocks of 10%)
  const kfoldBlocks = [
    { start: 0, w: 10, val: false },
    { start: 10, w: 10, val: true },
    { start: 20, w: 10, val: false },
    { start: 30, w: 10, val: false },
    { start: 40, w: 10, val: true },
    { start: 50, w: 10, val: false },
    { start: 60, w: 10, val: true },
    { start: 70, w: 10, val: false },
    { start: 80, w: 10, val: false },
    { start: 90, w: 10, val: false },
  ];

  // ===== Figure 2: Multi-Horizon Label Overlap Anatomy (T = 100, h = 10, e = 5) =====
  // Time ticks t = 86..118 mapped to x: 82..688 (width 606)
  const zT0 = 86;
  const zT1 = 118;
  const zX0 = 82;
  const zX1 = 688;
  const mapZ = (t: number) => zX0 + ((t - zT0) / (zT1 - zT0)) * (zX1 - zX0);

  const sampleBars = [
    { t: 88, label: 't = 88', end: 98, leak: false, note: '[89, 98] 安全' },
    { t: 90, label: 't = 90', end: 100, leak: false, note: '[91, 100] 最后安全样本' },
    { t: 92, label: 't = 92', end: 102, leak: true, note: '[93, 102] 渗入 2 天' },
    { t: 96, label: 't = 96', end: 106, leak: true, note: '[97, 106] 渗入 6 天' },
    { t: 100, label: 't = 100', end: 110, leak: true, note: '[101, 110] 整段 10 天泄密' },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · TIME-SERIES SPLITTING PROTOCOLS"
        title="四种时序切分协议时间轴对照：从随机 K-Fold 穿越未来到 Purged + Embargo 隔离带"
        caption={`强自相关时间序列违背 i.i.d. 假设：随机 K-Fold 等同于用未来相邻点夹击内插；朴素顺序切分在多期标签下仍存在边界泄密；唯有 Purged + Embargo 守住不变量 max(train) + h + e ≤ min(val)。另须记录调参试探总数 m（m=100, α=0.05 时零信号撞出假阳性概率达 ${(FWER_100 * 100).toFixed(2)}%）。`}
        footnote="出处：ISLP Ch. 3.3.3, Ch. 5, Ch. 10 (NYSE), Ch. 13 (FWER)；Purge + Embargo 规程标注为[工程调参经验法则]。"
      >
        <svg
          viewBox="0 0 720 348"
          role="img"
          aria-label="四种时序交叉验证切分协议时间轴对比图：随机 K-Fold、朴素扩展窗口、滚动窗口与 Purged 加 Embargo 隔离带"
        >
          <defs>
            <marker
              id="ml-f08a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Top time axis header */}
          <line x1={tlX0} y1={24} x2={tlX0 + tlW} y2={24} stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#ml-f08a-arrow)" />
          <text x={tlX0} y={16} fontSize={11} fontWeight={600} fill="var(--ink-muted)">
            过去 t = 0
          </text>
          <text x={tlX0 + tlW / 2} y={16} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            严格因果时间轴（实盘仅可使用 ≤ t 历史信息）
          </text>
          <text x={tlX0 + tlW - 6} y={16} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--ink-muted)">
            未来 t = T
          </text>

          {/* Row 1: Random K-Fold */}
          <rect x={16} y={40} width={688} height={64} rx={8} fill="var(--bg-surface)" stroke="var(--accent-danger-border)" />
          <text x={28} y={62} fontSize={12} fontWeight={700} fill="var(--accent-danger)">
            1. 随机 K-Fold
          </text>
          <text x={28} y={80} fontSize={10.5} fill="var(--ink-muted)">
            打乱时间顺序（高危禁用）
          </text>
          <text x={28} y={95} fontSize={10.5} fill="var(--accent-danger)">
            t+1 夹击内插 t，虚构高分
          </text>

          {kfoldBlocks.map((blk, i) => (
            <rect
              key={`kf-${i}`}
              x={mapT(blk.start) + 1}
              y={50}
              width={(blk.w / 100) * tlW - 2}
              height={24}
              rx={4}
              fill={blk.val ? 'var(--accent-danger-soft)' : 'var(--accent-primary-soft)'}
              stroke={blk.val ? 'var(--accent-danger)' : 'var(--accent-primary-border)'}
            />
          ))}
          <text x={mapT(15)} y={66} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            Val
          </text>
          <text x={mapT(45)} y={66} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            Val
          </text>
          <text x={mapT(65)} y={66} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            Val
          </text>
          <text x={mapT(50)} y={93} textAnchor="middle" fontSize={10.5} fill="var(--accent-danger)">
            ← 训练块出现在验证块右侧，未来信息倒流 →
          </text>

          {/* Row 2: Naive Expanding Walk-Forward */}
          <rect x={16} y={114} width={688} height={62} rx={8} fill="var(--bg-surface)" stroke="var(--accent-warning-border)" />
          <text x={28} y={136} fontSize={12} fontWeight={700} fill="var(--accent-warning)">
            2. 朴素扩展窗口
          </text>
          <text x={28} y={154} fontSize={10.5} fill="var(--ink-muted)">
            Expanding（gap = 0）
          </text>
          <text x={28} y={168} fontSize={10.5} fill="var(--accent-warning)">
            h &gt; 1 时边界仍泄露
          </text>

          {/* Fold 1 & Fold 2 bars */}
          <rect x={mapT(0)} y={124} width={mapT(46) - mapT(0)} height={18} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={mapT(23)} y={137} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-primary)">
            Train Fold 1
          </text>
          <rect x={mapT(46)} y={124} width={mapT(64) - mapT(46)} height={18} rx={4} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={mapT(55)} y={137} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            Val 1
          </text>
          {/* Red boundary leak dot */}
          <line x1={mapT(46)} y1={122} x2={mapT(46)} y2={168} stroke="var(--accent-danger)" strokeWidth={2} />

          <rect x={mapT(0)} y={148} width={mapT(64) - mapT(0)} height={18} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={mapT(32)} y={161} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-primary)">
            Train Fold 2（累加历史）
          </text>
          <rect x={mapT(64)} y={148} width={mapT(82) - mapT(64)} height={18} rx={4} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={mapT(73)} y={161} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            Val 2
          </text>
          <line x1={mapT(64)} y1={146} x2={mapT(64)} y2={168} stroke="var(--accent-danger)" strokeWidth={2} />
          <text x={mapT(91)} y={150} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-warning)">
            紧贴零间隔
          </text>

          {/* Row 3: Rolling Window */}
          <rect x={16} y={186} width={688} height={62} rx={8} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={28} y={208} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            3. 滚动前向窗口
          </text>
          <text x={28} y={226} fontSize={10.5} fill="var(--ink-muted)">
            Rolling Walk-Forward
          </text>
          <text x={28} y={240} fontSize={10.5} fill="var(--ink-secondary)">
            淘汰过时体制，抗漂移
          </text>

          {/* Fold 1 */}
          <rect x={mapT(0)} y={196} width={mapT(44) - mapT(0)} height={18} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={mapT(22)} y={209} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-primary)">
            固定宽度窗口 Train 1
          </text>
          <rect x={mapT(46)} y={196} width={mapT(64) - mapT(46)} height={18} rx={4} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={mapT(55)} y={209} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            Val 1
          </text>

          {/* Fold 2 (dropped old regime) */}
          <rect x={mapT(0)} y={220} width={mapT(18) - mapT(0)} height={18} rx={4} fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeDasharray="3,3" />
          <text x={mapT(9)} y={233} textAnchor="middle" fontSize={9.5} fill="var(--ink-faint)">
            已淘汰旧期
          </text>
          <rect x={mapT(18)} y={220} width={mapT(62) - mapT(18)} height={18} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={mapT(40)} y={233} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-primary)">
            定宽平移 Train 2
          </text>
          <rect x={mapT(64)} y={220} width={mapT(82) - mapT(64)} height={18} rx={4} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={mapT(73)} y={233} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            Val 2
          </text>

          {/* Row 4: Purged + Embargo Walk-Forward */}
          <rect x={16} y={258} width={688} height={78} rx={8} fill="var(--bg-surface)" stroke="var(--accent-positive-border)" strokeWidth={1.6} />
          <text x={28} y={281} fontSize={12} fontWeight={700} fill="var(--accent-positive)">
            4. Purged + Embargo
          </text>
          <text x={28} y={299} fontSize={10.5} fill="var(--ink-secondary)">
            净化重叠 + 自相关缓冲
          </text>
          <text x={28} y={317} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            守住零泄露硬不变量
          </text>

          {/* Segmented safe bar */}
          <rect x={mapT(0)} y={268} width={mapT(46) - mapT(0)} height={26} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={mapT(23)} y={285} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            Train（折内独立预处理）
          </text>

          <rect x={mapT(46.5)} y={268} width={mapT(56.5) - mapT(46.5)} height={26} rx={4} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={mapT(51.5)} y={285} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            Purge h
          </text>

          <rect x={mapT(57)} y={268} width={mapT(64) - mapT(57)} height={26} rx={4} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={mapT(60.5)} y={285} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-warning)">
            Emb e
          </text>

          <rect x={mapT(64.5)} y={268} width={mapT(84) - mapT(64.5)} height={26} rx={4} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" strokeWidth={1.3} />
          <text x={mapT(74.25)} y={285} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            洁净验证集 Val
          </text>

          <rect x={mapT(85)} y={268} width={mapT(100) - mapT(85)} height={26} rx={4} fill="var(--accent-purple-soft)" stroke="var(--accent-purple)" />
          <text x={mapT(92.5)} y={285} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-purple)">
            最终留出集
          </text>

          <text x={mapT(50)} y={322} textAnchor="middle" fontSize={11.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            max(trainIdx) + h + e ≤ min(valIdx)  且  train ∩ val = ∅
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · MULTI-HORIZON OVERLAP BOUNDARY ANATOMY"
        title="多日持仓标签重叠泄露边界解剖（h = 10 交易日前瞻收益，边界 T = 100）"
        caption="当标签 y_t 汇总未来 10 日累计收益 [t+1, t+10] 时，朴素切分在 T = 100 处的训练末尾样本 y_91 至 y_100（共 h = 10 条）的前瞻区间全部跨入 t ≥ 101 验证期（其中 y_92 至 y_100 共 h − 1 = 9 条更与首个验证样本 y_101 的前瞻区间 [102, 111] 直接重叠）。按 Purge（h = 10）前移训练截止点并追加 Embargo（e = 5）隔离长记忆自相关，方能阻断未来信息渗透。"
        footnote="示例与正文完全对齐：底部剔除 t = 91..100（h = 10 条跨界样本）与 t = 101..105（e = 5 条禁运样本）后，保留训练集 t ≤ 90 与洁净验证起点 t ≥ 106 满足严格无泄漏间隔；ISLP NYSE 日度交易量在滞后 20 日时自相关仍 > 0.2。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="多日持仓标签重叠泄露解剖图：展示第 91 至 100 天的 10 日前瞻标签区间跨入验证期及 Purge 与 Embargo 隔离带"
        >
          {/* Background split regions */}
          <rect x={zX0} y={40} width={mapZ(100.5) - zX0} height={198} fill="var(--accent-primary-soft)" opacity={0.35} />
          <rect x={mapZ(100.5)} y={40} width={zX1 - mapZ(100.5)} height={198} fill="var(--accent-danger-soft)" opacity={0.35} />

          {/* Region headers */}
          <text x={(zX0 + mapZ(100.5)) / 2} y={28} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-primary)">
            朴素训练集区间（t ≤ 100）
          </text>
          <text x={(mapZ(100.5) + zX1) / 2} y={28} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-danger)">
            未来验证期区间（t ≥ 101，严禁提前偷看）
          </text>

          {/* Vertical time gridlines */}
          {[88, 90, 95, 100, 105, 110, 115].map((tick) => {
            const x = mapZ(tick);
            return (
              <g key={`zt-${tick}`}>
                <line
                  x1={x}
                  y1={40}
                  x2={x}
                  y2={238}
                  stroke={tick === 100 ? 'var(--accent-danger)' : 'var(--chart-grid)'}
                  strokeWidth={tick === 100 ? 2 : 1}
                  strokeDasharray={tick === 100 ? '5,3' : 'none'}
                />
                <text
                  x={x}
                  y={254}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={tick === 100 ? 700 : 400}
                  fill={tick === 100 ? 'var(--accent-danger)' : 'var(--chart-label)'}
                >
                  t={tick}
                </text>
              </g>
            );
          })}

          {/* Individual sample label horizon bars [t+1, t+10] */}
          {sampleBars.map((bar, idx) => {
            const y = 58 + idx * 34;
            const startX = mapZ(bar.t);
            const spanX0 = mapZ(bar.t + 1);
            const splitX = mapZ(100.5);
            const spanX1 = mapZ(bar.end);

            return (
              <g key={bar.label}>
                {/* Left label */}
                <text
                  x={zX0 - 10}
                  y={y + 13}
                  textAnchor="end"
                  fontSize={11.5}
                  fontWeight={700}
                  fontFamily="var(--font-mono)"
                  fill={bar.leak ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                >
                  {bar.label}
                </text>

                {/* Feature observation dot at t */}
                <circle
                  cx={startX}
                  cy={y + 9}
                  r={4.5}
                  fill={bar.leak ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                />

                {/* Label window bar: safe portion + leaked portion */}
                {!bar.leak ? (
                  <rect
                    x={spanX0}
                    y={y}
                    width={spanX1 - spanX0}
                    height={18}
                    rx={4}
                    fill="var(--accent-positive-soft)"
                    stroke="var(--accent-positive)"
                    strokeWidth={1.3}
                  />
                ) : (
                  <>
                    {spanX0 < splitX && (
                      <rect
                        x={spanX0}
                        y={y}
                        width={splitX - spanX0}
                        height={18}
                        rx={3}
                        fill="var(--accent-warning-soft)"
                        stroke="var(--accent-warning)"
                        strokeWidth={1.2}
                      />
                    )}
                    <rect
                      x={Math.max(spanX0, splitX)}
                      y={y}
                      width={spanX1 - Math.max(spanX0, splitX)}
                      height={18}
                      rx={3}
                      fill="var(--accent-danger)"
                      opacity={0.85}
                    />
                  </>
                )}

                {/* Safe annotations stay strictly inside safe bar; leaked annotations sit in red validation region */}
                <text
                  x={bar.leak ? spanX1 + 8 : (spanX0 + spanX1) / 2}
                  y={y + 13}
                  textAnchor={bar.leak ? 'start' : 'middle'}
                  fontSize={10.5}
                  fontWeight={bar.leak ? 700 : 600}
                  fill={bar.leak ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                >
                  {bar.note}
                </text>
              </g>
            );
          })}

          {/* Bottom Mitigation Strip: Purge + Embargo */}
          <rect x={zX0} y={268} width={mapZ(90.5) - zX0} height={32} rx={5} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={(zX0 + mapZ(90.5)) / 2} y={288} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            保留训练集（t ≤ 90）
          </text>

          <rect x={mapZ(90.7)} y={268} width={mapZ(100.5) - mapZ(90.7)} height={32} rx={5} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={(mapZ(90.7) + mapZ(100.5)) / 2} y={282} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            Purge 净化带 (h=10)
          </text>
          <text x={(mapZ(90.7) + mapZ(100.5)) / 2} y={295} textAnchor="middle" fontSize={9.5} fill="var(--ink-secondary)">
            剔除 t = 91..100 重叠样本
          </text>

          <rect x={mapZ(100.7)} y={268} width={mapZ(105.5) - mapZ(100.7)} height={32} rx={5} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={(mapZ(100.7) + mapZ(105.5)) / 2} y={282} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-warning)">
            Embargo
          </text>
          <text x={(mapZ(100.7) + mapZ(105.5)) / 2} y={295} textAnchor="middle" fontSize={9.5} fill="var(--ink-secondary)">
            e = 5 缓冲
          </text>

          <rect x={mapZ(105.7)} y={268} width={zX1 - mapZ(105.7)} height={32} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={(mapZ(105.7) + zX1) / 2} y={288} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            洁净验证起点（t ≥ 106）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
