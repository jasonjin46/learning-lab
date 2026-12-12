import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';

/**
 * Lesson 7 Static Figures:
 * 1) Four strategy validation protocols timeline (Holdout -> Walk-Forward -> CSCV 16-block -> Sequestration)
 * 2) Bailey et al. 8,800-grid empirical separation (SR=1.27 random noise vs SR=1.54 true signal)
 */
export function Fig07ValidationWalkForward() {
  // === Figure 1: Four validation protocols timeline (viewBox 720x365) ===
  const w1 = 720;
  const h1 = 365;

  // CSCV S=16 sample symmetric partition (8 IS, 8 OOS)
  const cscvIsSet = new Set([0, 2, 3, 5, 8, 10, 12, 14]);

  // === Figure 2: Bailey et al. 8,800-grid empirical separation (viewBox 720x340) ===
  const w2 = 720;
  const h2 = 340;

  // Left panel: Traditional metrics (SR, PSR z)
  const tradRows = [
    {
      label: '全样本夏普 SR',
      noise: 1.27,
      signal: 1.54,
      maxVal: 2.0,
      fmt: (v: number) => v.toFixed(2),
    },
    {
      label: 'PSR 检验统计量 z',
      noise: 2.83,
      signal: 3.3,
      maxVal: 4.0,
      fmt: (v: number) => `${v.toFixed(2)} (p<1%)`,
    },
  ];

  // Right panel: CSCV four-dimensional separation (PBO, OOS Loss, Slope β, SD2)
  const cscvPctRows = [
    { label: '过拟合概率 PBO (φ)', noise: 55, signal: 13, threshold: 5 },
    { label: '样本外亏损率 (OOS Loss)', noise: 53, signal: 13 },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 07-A · FOUR VALIDATION PROTOCOLS TIMELINE"
        title="四种策略验证协议时间轴对照：从盲考污染到模型隔离"
        caption="按时间流向从上到下对比四类验证框架：单次留出法一旦反复试探即演变为盲考污染；滚动 Walk-Forward 忠于因果但易受过度换参与二阶偷看侵蚀；CSCV 在不浪费样本前提下做 12,870 场对称审计；模型隔离则用未发生的未来实盘彻底切断记忆泄露。"
        footnote="组合数核验：CSCV 16 块对称切分精确对应 C(16, 8) = 12,870 场；Holdout 20 次独立 α=5% 筛查假阳性概率 1 − 0.95²⁰ = 64.2%。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="四种策略验证协议时间轴对照图">
          <defs>
            <marker
              id="qi-f07a-arrow-danger"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-danger)" />
            </marker>
            <marker
              id="qi-f07a-arrow-ink"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Top legend */}
          <rect x={20} y={12} width={12} height={12} rx={3} fill="var(--accent-primary)" />
          <text x={36} y={22} fontSize={11} fill="var(--ink-secondary)">
            训练集 IS（寻参）
          </text>
          <rect x={148} y={12} width={12} height={12} rx={3} fill="var(--accent-positive)" />
          <text x={164} y={22} fontSize={11} fill="var(--ink-secondary)">
            样本外 OOS（盲考）
          </text>
          <rect x={288} y={12} width={12} height={12} rx={3} fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" />
          <text x={304} y={22} fontSize={11} fill="var(--ink-secondary)">
            被污染测试集
          </text>
          <rect x={402} y={12} width={12} height={12} rx={3} fill="var(--accent-purple-soft)" stroke="var(--accent-purple)" />
          <text x={418} y={22} fontSize={11} fill="var(--ink-secondary)">
            未发生未来实盘
          </text>

          {/* === ROW 1: Holdout === */}
          <rect
            x={14}
            y={34}
            width={692}
            height={72}
            rx={9}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={56} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            ① 单次留出法 (Holdout)
          </text>
          <text x={26} y={73} fontSize={10.5} fill="var(--accent-danger)">
            反复偷看 ≈20 次即污染
          </text>
          <text x={26} y={89} fontSize={10} fill="var(--ink-muted)">
            64.2% 假阳性 · 难防大脑记忆
          </text>

          <rect x={188} y={48} width={236} height={24} rx={5} fill="var(--accent-primary)" />
          <text x={306} y={64} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--badge-solid-fg)">
            70% 训练集 (IS)
          </text>
          <rect
            x={428}
            y={48}
            width={106}
            height={24}
            rx={5}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth={1.5}
          />
          <text x={481} y={64} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            30% 留出集
          </text>
          {/* Feedback contamination arrow */}
          <path
            d="M 481 74 C 481 95, 330 95, 330 76"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={1.6}
            strokeDasharray="4 2"
            markerEnd="url(#qi-f07a-arrow-danger)"
          />
          <text x={406} y={98} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            回看 OOS 修改参数 → 沦为变相训练集
          </text>

          <rect
            x={550}
            y={52}
            width={142}
            height={32}
            rx={6}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={621} y={72} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            单次盲考才无偏
          </text>

          {/* === ROW 2: Rolling Walk-Forward === */}
          <rect
            x={14}
            y={114}
            width={692}
            height={78}
            rx={9}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={136} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            ② 滚动 Walk-Forward
          </text>
          <text x={26} y={153} fontSize={10.5} fill="var(--accent-warning)">
            因果推进 · 拼接多段 OOS
          </text>
          <text x={26} y={169} fontSize={10} fill="var(--ink-muted)">
            防过度换参与二阶偷看
          </text>

          {/* 3 staggered windows */}
          {[0, 1, 2].map((step) => {
            const sx = 188 + step * 58;
            const sy = 124 + step * 20;
            return (
              <g key={step}>
                <rect x={sx} y={sy} width={116} height={16} rx={3} fill="var(--accent-primary)" opacity={0.85} />
                <text x={sx + 58} y={sy + 12} textAnchor="middle" fontSize={9.5} fill="var(--badge-solid-fg)">
                  IS {step + 1} (6m)
                </text>
                <rect x={sx + 118} y={sy} width={56} height={16} rx={3} fill="var(--accent-positive)" />
                <text x={sx + 146} y={sy + 12} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--badge-solid-fg)">
                  OOS {step + 1}
                </text>
              </g>
            );
          })}

          <rect
            x={550}
            y={128}
            width={142}
            height={48}
            rx={6}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={621} y={147} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            仍损耗预热样本
          </text>
          <text x={621} y={164} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            5 币中 4 币输零参基准
          </text>

          {/* === ROW 3: CSCV 16-block === */}
          <rect
            x={14}
            y={200}
            width={692}
            height={74}
            rx={9}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={222} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            ③ CSCV 对称组卷
          </text>
          <text x={26} y={239} fontSize={10.5} fill="var(--accent-primary)">
            S = 16 块 · 全矩阵 T×N
          </text>
          <text x={26} y={255} fontSize={10} fill="var(--ink-muted)">
            C(16,8) = 12,870 场对称考
          </text>

          {/* 16 equal blocks */}
          {Array.from({ length: 16 }, (_, idx) => {
            const bx = 188 + idx * 21.5;
            const isTrain = cscvIsSet.has(idx);
            return (
              <g key={idx}>
                <rect
                  x={bx}
                  y={214}
                  width={19}
                  height={24}
                  rx={3}
                  fill={isTrain ? 'var(--accent-primary)' : 'var(--accent-positive)'}
                />
                <text
                  x={bx + 9.5}
                  y={230}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  fill="var(--badge-solid-fg)"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
          <text x={360} y={257} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            任选 8 块作 IS、余 8 块作 OOS，零样本浪费估计 PBO / OOS 亏损率 / β / SD2
          </text>

          <rect
            x={550}
            y={214}
            width={142}
            height={44}
            rx={6}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
          />
          <text x={621} y={233} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            仅限事后审计否决
          </text>
          <text x={621} y={249} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            禁作优化目标（Strathern）
          </text>

          {/* === ROW 4: Model Sequestration === */}
          <rect
            x={14}
            y={282}
            width={692}
            height={72}
            rx={9}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth={1.4}
          />
          <text x={26} y={304} fontSize={12} fontWeight={700} fill="var(--accent-positive)">
            ④ 模型隔离 (Sequestration)
          </text>
          <text x={26} y={321} fontSize={10.5} fill="var(--ink-secondary)">
            时间戳封印参数 · 静待未来
          </text>
          <text x={26} y={337} fontSize={10} fill="var(--ink-muted)">
            零前视 · 零大脑记忆污染
          </text>

          <rect x={188} y={300} width={170} height={26} rx={5} fill="var(--accent-primary)" />
          <text x={273} y={317} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--badge-solid-fg)">
            全部历史数据研发定稿
          </text>

          {/* Seal vertical barrier */}
          <line
            x1={374}
            y1={291}
            x2={374}
            y2={344}
            stroke="var(--accent-warning)"
            strokeWidth={2.5}
            strokeDasharray="4 2"
          />
          <rect
            x={362}
            y={303}
            width={24}
            height={20}
            rx={4}
            fill="var(--accent-warning)"
          />
          <text x={374} y={317} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--badge-solid-fg)">
            封
          </text>

          <rect
            x={392}
            y={300}
            width={142}
            height={26}
            rx={5}
            fill="var(--accent-purple-soft)"
            stroke="var(--accent-purple)"
            strokeWidth={1.6}
          />
          <text x={463} y={317} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-purple)">
            未来 6 个月未发行情
          </text>

          <line
            x1={188}
            y1={342}
            x2={530}
            y2={342}
            stroke="var(--ink-muted)"
            strokeWidth={1.1}
            markerEnd="url(#qi-f07a-arrow-ink)"
          />
          <text x={358} y={350} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            时间不可逆流向
          </text>

          <rect
            x={550}
            y={298}
            width={142}
            height={38}
            rx={6}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={621} y={315} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            实盘黄金标准
          </text>
          <text x={621} y={330} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            无法提前记住未来
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 07-B · BAILEY ET AL. 8,800-GRID EMPIRICAL SEPARATION"
        title="8,800 组网格搜索实证：传统夏普难辨真伪，CSCV 清晰分离噪声与真信号"
        caption="在 1,000 个交易日上遍历 8,800 组参数：左图显示纯随机游走暴力刷出的 SR=1.27（z=2.83）与真实信号 SR=1.54（z=3.30）肉眼极难分辨；右图显示 CSCV 将两者彻底撕开，同时也暴露即便真信号在宽网格过度寻优下仍残留 13% PBO 与 −0.41 衰减斜率。"
        footnote="实验对照数据来源：Bailey, Borwein, López de Prado & Zhu (2015/2017) [Doc02-PBO, §6, p.25–33]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="Bailey 8800 组网格搜索实证分离柱状图">
          {/* Top legend */}
          <rect x={20} y={14} width={12} height={12} rx={3} fill="var(--accent-danger)" />
          <text x={36} y={24} fontSize={11.5} fontWeight={600} fill="var(--ink-primary)">
            实验一：纯随机游走（零信号，8,800 组寻优）
          </text>
          <rect x={346} y={14} width={12} height={12} rx={3} fill="var(--accent-positive)" />
          <text x={362} y={24} fontSize={11.5} fontWeight={600} fill="var(--ink-primary)">
            实验二：月初 5 日 +0.25σ 真实信号
          </text>

          {/* Left panel: Traditional Full-Sample Metrics */}
          <rect
            x={14}
            y={38}
            width={300}
            height={288}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={28} y={62} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 传统全样本指标（真伪混同）
          </text>

          {tradRows.map((row, idx) => {
            const y0 = 86 + idx * 82;
            const maxW = 190;
            const wN = (row.noise / row.maxVal) * maxW;
            const wS = (row.signal / row.maxVal) * maxW;
            return (
              <g key={row.label}>
                <text x={28} y={y0} fontSize={11.5} fontWeight={700} fill="var(--ink-secondary)">
                  {row.label}
                </text>
                <rect x={28} y={y0 + 10} width={wN} height={18} rx={4} fill="var(--accent-danger)" />
                <text x={28 + wN + 7} y={y0 + 23} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
                  {row.fmt(row.noise)}
                </text>
                <rect x={28} y={y0 + 34} width={wS} height={18} rx={4} fill="var(--accent-positive)" />
                <text x={28 + wS + 7} y={y0 + 47} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
                  {row.fmt(row.signal)}
                </text>
              </g>
            );
          })}

          <rect
            x={26}
            y={254}
            width={276}
            height={58}
            rx={8}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={38} y={274} fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            为什么传统门槛会放行假圣杯？
          </text>
          <text x={38} y={291} fontSize={10.5} fill="var(--ink-secondary)">
            纯噪声经 8,800 次试错后 SR=1.27、z=2.83，
          </text>
          <text x={38} y={305} fontSize={10.5} fill="var(--ink-secondary)">
            按单次检验标准均以 p &lt; 1% 轻松过关。
          </text>

          {/* Right panel: CSCV Four-Dimensional Audit */}
          <rect
            x={328}
            y={38}
            width={378}
            height={288}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={344} y={62} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. CSCV 四维审计（清晰分离真伪）
          </text>

          {cscvPctRows.map((row, idx) => {
            const y0 = 84 + idx * 66;
            const maxW = 240;
            const wN = (row.noise / 70) * maxW;
            const wS = (row.signal / 70) * maxW;
            return (
              <g key={row.label}>
                <text x={344} y={y0} fontSize={11.5} fontWeight={700} fill="var(--ink-secondary)">
                  {row.label}
                </text>
                <rect x={344} y={y0 + 8} width={wN} height={15} rx={3} fill="var(--accent-danger)" />
                <text x={344 + wN + 7} y={y0 + 20} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
                  {row.noise}%（随机抛硬币水平）
                </text>
                <rect x={344} y={y0 + 27} width={wS} height={15} rx={3} fill="var(--accent-positive)" />
                <text x={344 + wS + 7} y={y0 + 39} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
                  {row.signal}%（显著压降）
                </text>
                {row.threshold !== undefined && (
                  <g>
                    <line
                      x1={344 + (row.threshold / 70) * maxW}
                      y1={y0 + 5}
                      x2={344 + (row.threshold / 70) * maxW}
                      y2={y0 + 46}
                      stroke="var(--ink-primary)"
                      strokeWidth={1.3}
                      strokeDasharray="3 2"
                    />
                    <text
                      x={344 + (row.threshold / 70) * maxW + 4}
                      y={y0 + 54}
                      fontSize={9.5}
                      fill="var(--ink-muted)"
                    >
                      5% 严苛红线（真信号宽网格仍残留局部过拟合）
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Lower two metrics: Slope β & SD2 */}
          <line x1={344} y1={216} x2={690} y2={216} stroke="var(--border-subtle)" />

          {/* Slope β card */}
          <rect
            x={344}
            y={228}
            width={166}
            height={84}
            rx={8}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={356} y={248} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            IS → OOS 衰减斜率 β
          </text>
          <text x={356} y={268} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            噪声：β = −0.61
          </text>
          <text x={356} y={286} fontSize={11.5} fontWeight={700} fill="var(--accent-warning)">
            真信号：β = −0.41
          </text>
          <text x={356} y={303} fontSize={10} fill="var(--ink-muted)">
            宽网格寻优令好逻辑也缩水
          </text>

          {/* SD2 card */}
          <rect
            x={522}
            y={228}
            width={170}
            height={84}
            rx={8}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={534} y={248} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            二阶随机占优 SD2
          </text>
          <text x={534} y={268} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            噪声：−0.085（劣于盲选）
          </text>
          <text x={534} y={286} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            真信号：+0.60（显著占优）
          </text>
          <text x={534} y={303} fontSize={10} fill="var(--ink-muted)">
            衡量择优是否胜过等权盲选
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
