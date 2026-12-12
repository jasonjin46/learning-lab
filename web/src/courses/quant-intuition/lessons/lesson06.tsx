import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06OverfittingDsr } from '../components/Sim06OverfittingDsr';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-overfitting-dsr',
  number: 6,
  shortTitle: '过拟合、未来函数与 DSR',
  title: '第 6 课：回测陷阱——过拟合、未来函数与去通胀夏普（DSR）',
  tagline: '电脑里平滑向上的回测曲线，为何一上线实盘便横盘甚至反向亏损？',
  estimatedMinutes: 20,
  coreTakeaway:
    '不披露后台试错次数 N 的回测毫无统计意义；在存在均值回归记忆的真实市场中，过拟合甚至会使样本外期望收益系统性翻负，必须依靠 MinBTL 与去通胀夏普（DSR）挤出水分。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 选择偏差如何制造虚假圣杯：2ⁿ 预测邮件模型</h2>
        <p>
          设想有人向 <strong>1,024</strong> 名收件人群发下月股市预测：一半写涨，一半写跌。月底结果揭晓后，他剔除猜错的 512 人，对猜对的 512 人继续对半群发。
        </p>
        <p>
          重复 10 个月后，唯一幸存的收件人亲眼目睹了<strong>连续 10 次精准预测</strong>——单次盲猜命中概率不足千分之一——却无从得知背后藏着 <strong>1,023 份被删除的失败记录</strong>。
        </p>
        <p>
          绝大多数表面平滑的量化回测，正是研究员对自己执行的 2ⁿ 筛选过程：更换均线周期、叠加过滤指标、调整止损阈值，经过上百次试错后仅保留最优曲线展示。
        </p>

        <CalloutBox kind="intuition" title="多重检验与部分报告：未披露试错次数 N 的回测无效">
          <p>
            Bailey 与 López de Prado 明确指出：<strong>在不披露全部试验次数 N 的前提下，回测表面绩效无论多高都不具备统计价值。</strong>
          </p>
          <p>
            把上百次试错中胜出的冠军，当作“仅此一次试验”来做显著性检验，等同于只看那位连续收到 10 封正确邮件的幸存者而忽略被删掉的 1,023 个失败分支。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 极值理论与最短回测年限定理（MinBTL）</h2>
        <p>
          即便全部候选策略都是零技能随机噪声，只要试错次数 <code>N</code> 足够多、样本长度足够短，样本内冠军夏普也会迅速攀升：
        </p>
        <ul>
          <li>
            在 <strong>1 年</strong>纯噪声数据上仅测试 <strong>10 次</strong>独立配置，期望最高夏普即升至 <strong>1.57</strong>；若引入 <strong>7 个二元开关</strong>构成 <code>2⁷ = 128</code> 种组合，1 年纯噪声即可刷出超过 <strong>2.6</strong> 的期望夏普。
          </li>
          <li>
            即便留出样本外测试集（Holdout）或采用 AIC 惩罚复杂度，在 95% 置信度（5% 假阳性率）下，反复对同一数据筛选约 <strong>20 次</strong>，假阳性即成为数学期望上的必然事件。
          </li>
        </ul>
        <p>
          由此导出<strong>最短回测年限定理（MinBTL）</strong>：为防止零技能策略族在样本内刷出期望夏普 <code>≥ 1.0</code>，回测跨度（严格按日历年计）至少须满足以下底线：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>独立试错次数 N</th>
                <th className="num">1 年纯噪声期望冠军 SR</th>
                <th className="num">防伪圣杯（E[max] &lt; 1）所需 MinBTL</th>
                <th>研发约束含义</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>N = 7</strong></td>
                <td className="num">1.39</td>
                <td className="num"><strong>1.92 年</strong>（≈ 2 年）</td>
                <td>2 年加密货币历史至多容忍 7 组独立构想</td>
              </tr>
              <tr>
                <td><strong>N = 45</strong></td>
                <td className="num">2.24</td>
                <td className="num"><strong>5.00 年</strong></td>
                <td>5 年数据做一次 7×7 参数网格即已触顶</td>
              </tr>
              <tr>
                <td><strong>N = 100</strong></td>
                <td className="num">2.53</td>
                <td className="num"><strong>6.40 年</strong></td>
                <td>测试 100 次至少需要 6 年半以上日历跨度</td>
              </tr>
              <tr>
                <td><strong>N = 1,000</strong></td>
                <td className="num">3.26</td>
                <td className="num"><strong>10.60 年</strong></td>
                <td>大规模自动寻参需要超过十年历史托底</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 代码级漏洞：未来函数（Look-Ahead Bias）</h2>
        <p>
          与统计层面的多重试错不同，<strong>未来函数</strong>源于代码在 <code>t</code> 时刻决策时意外混入了未来信息，常见于三类疏忽：
        </p>
        <ul>
          <li>
            <strong>收盘价触发开盘成交：</strong>用当日 16:00 收盘价计算均线信号，回测却按当日 9:30 开盘价建仓。
          </li>
          <li>
            <strong>全样本标准化：</strong>先对整段 5 年数据求全局均值与标准差再逐日归一化，相当于将未来数年的极值泄露给早期决策。严谨实证在计算当日仓位时严守 <strong>t-2 日滞后波动率</strong>，两百年趋势研究同样坚持 <strong>1 期滞后</strong>。
          </li>
          <li>
            <strong>幸存者偏差：</strong>仅以当前存活的前 50 大标的回测，剔除曾归零退市的品种（如 Luna），系统性抬高历史收益。
          </li>
        </ul>
        <p>
          <strong>DSR 与第 7 课的 CSCV 均无法识别代码里的未来函数</strong>；杜绝前视偏差只能依靠工程层的严格因果隔离——在 <code>t</code> 时刻只允许读取 <code>t-1</code> 及更早信息。
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 比收益归零更严峻：无记忆稀释 vs 有记忆反噬</h2>
        <p>
          许多研究者以为，过拟合至多令策略在实盘失去优势、期望收益退化为零。但 Bailey 等人区分了两种截然不同的样本外结局：
        </p>
        <ul>
          <li>
            <strong>无记忆世界（纯随机游走）：样本外稀释归零。</strong>底层噪声无记忆时，样本内（IS）挑出的冠军进入样本外（OOS）后优势归零，IS 与 OOS 回归斜率约为 <code>0.0</code>。
          </li>
          <li>
            <strong>有记忆世界（均值回归与拥挤补偿）：样本外条件期望翻负。</strong>哪怕底层仅存在微弱均值回归——如 <code>AR(1)</code> 参数 <code>φ = 0.995</code>、半衰期长达 <strong>138.3 步</strong>、肉眼难辨于随机游走——样本内冠军正站在均值上方最高的回落势能点。进入样本外后其条件期望夏普系统性转负，回归斜率深达 <strong>-0.85</strong>；若存在全局均值约束，样本外甚至 <strong>100% 为负</strong>，斜率达 <strong>-0.97</strong>。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>5. 互动模拟：见证有记忆反噬与 DSR 去通胀</h2>
        <p>
          同样的回测冠军，在无记忆与有记忆市场中样本外走向有何分叉？试错 100 次的美债策略能否过 DSR 关？
        </p>

        <Sim06OverfittingDsr />
      </section>

      <section className="lesson-section">
        <h2>6. 去通胀夏普比率（DSR）与美债拍卖案例</h2>
        <p>
          第 5 课的 <strong>PSR(SR*)</strong> 检验真实夏普是否高于固定门槛 <code>SR*</code>；<strong>去通胀夏普比率（DSR）</strong>则根据后台独立试错次数 <strong>N</strong> 与跨试验夏普方差 <strong>V[SR_n]</strong>，由极值理论计算动态门槛 <strong>SR₀</strong>——即零技能策略试错 <code>N</code> 次靠运气能达到的预期最高夏普——再联合偏度与原始峰度计算 <code>DSR = PSR(SR₀)</code>。
        </p>

        <CalloutBox kind="case" title="原论文真实案例：年化夏普 2.50 的美债拍卖策略被否决">
          <p>
            该策略交易美国国债拍卖前后季节性效应，覆盖 <strong>5 年日频数据（T = 1,250）</strong>并录得<strong>年化夏普 2.50</strong>。但研发日志显示，团队共测试 <strong>N = 100 种配置</strong>，年化夏普方差 <code>V = 0.5</code>，且冠军策略呈严重负偏肥尾——偏度 <code>-3</code>、原始峰度 <code>10</code>。
          </p>
          <ul>
            <li>
              100 次零技能试错直接把虚假门槛 <code>SR₀</code> 推高至<strong>年化 1.79</strong>（单期 <code>0.1132</code>）。
            </li>
            <li>
              叠加负偏 <code>-3</code> 与峰度 <code>10</code> 的标准误惩罚后，最终 <strong>DSR = 90.04% &lt; 95%</strong>，未能通过注资审核。
            </li>
            <li>
              同等非正态特征下，独立试错必须控制在 <strong>N ≤ 46 次</strong>（此时 DSR = 95.05%）方可过线；若误用正态假设，容忍上限会被错误放宽至 <code>N = 88</code> 次。
            </li>
          </ul>
        </CalloutBox>

        <p>
          鉴于每次试错都会永久推高计数器 <code>N</code>，研发流程可采用<strong>最优停止 37% 秘书法则</strong>（Bruss 1984）：对预设候选集先随机探测前 <strong>1/e ≈ 37%</strong> 建立基线，随后遇首个超越基线最优者即停止搜索，避免无止境刷参摧毁显著性。
        </p>
      </section>

      <section className="lesson-section">
        <h2>7. 审计边界：为什么不能把 DSR 当成新的优化目标？</h2>
        <CalloutBox kind="boundary" title="四条统计审计红线与 Strathern 定律">
          <ol>
            <li>
              <strong>完整记账是前提：</strong>DSR 高度依赖如实登记全部失败试验的 <code>N</code> 与 <code>V[SR_n]</code>。一旦删匿失败日志形成“文件抽屉偏差”，统计检验随即失灵。
            </li>
            <li>
              <strong>相关试错的折扣有限且高维估计易过拟合：</strong>按有效独立次数 <code>N_eff = ρ + (1 − ρ)·M</code>，即便平均相关性高达 <code>ρ = 0.50</code>，100 次试错仍剩 <strong>50.5 次</strong>独立试验；且当观测长度 <code>T &lt; M(M−1)/2</code> 时，样本相关矩阵必然奇异病态。
            </li>
            <li>
              <strong>MinBTL 仅是必要非充分底线：</strong>它仅约束零技能期望最大值，无法排除单次极值路径冲出上尾，且遇肥尾与均值回归时须更为严苛。
            </li>
            <li>
              <strong>Strathern 定律禁令：</strong><em>“当一个衡量指标变成优化目标，它就不再是一个好指标。”</em>严禁将最大化 DSR 或最小化 PBO 写入寻参目标函数，否则只会催生更隐蔽的元过拟合。
            </li>
          </ol>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '极值理论期望最大夏普 E[max_N] 与最小回测长度 MinBTL 定理',
      kind: '数学定理/交易所硬规则',
      formula:
        'E[max_N] ≈ (1 - γ)·Φ⁻¹(1 - 1/N) + γ·Φ⁻¹(1 - 1/(N·e)) < sqrt(2·ln N)   (γ ≈ 0.5772156649; N≤1 时为 0)\nMinBTL(N, E_target) ≈ (E[max_N] / E_target)² < (2·ln N) / E_target²   （单位：日历年）',
      summary:
        '由 Fisher–Tippett–Gnedenko 极值定理（正态属 Gumbel 吸引域，Resnick 1987 Prop. 2.1）导出 N 次独立零技能试验的期望最大标准化夏普，进而推得 MinBTL（Theorem 3.1）：为避免零技能策略族在样本内刷出期望夏普 ≥ 1.0，2 年数据最多试 N=7 次（1.92 年），5 年数据最多试 N=45 次（5.00 年），N=100 需 6.40 年，N=1,000 需 10.60 年。',
      assumptions:
        'N ≫ 1 次独立同分布正态试验；在 N=1 时 Φ⁻¹(0)=-∞ 奇异，代码必须特判 E[max_1]=0；10⁴ 次蒙特卡洛检验显示 N < 50 时近似式略保守高估（<0.05√V），至 N=1,000 误差收敛至 0.006√V。',
      boundaries:
        'MinBTL 仅为必要非充分条件——仅约束期望最大值而不排除单次上尾极值，且未包含非正态肥尾与序列记忆效应；单次检验与 Holdout/AIC 在 α=5% 下约经 20 次重复筛选即必然产生假阳性。',
      citations: [
        '[Doc03-Pseudo, Prop. 2.1 & Theorem 3.1, p.4-5, 9-13, 29-30]',
        '[Doc01-DSR, Eq. 1, p.6-7, 12-13, 16-19]',
      ],
    },
    {
      title: '去通胀夏普比率（DSR）与有效独立试验数 N_hat',
      kind: '数学定理/交易所硬规则',
      formula:
        'SR₀ = sqrt(V[{SR_n}]) · [(1 - γ)·Φ⁻¹(1 - 1/N) + γ·Φ⁻¹(1 - 1/(N·e))]\nDSR = PSR(SR₀) = Φ((SR - SR₀)·sqrt(T - 1) / sqrt(1 - γ₃·SR + ((γ₄ - 1)/4)·SR²))\nN_hat = ρ_hat + (1 - ρ_hat)·M   (ρ_hat ∈ [0, 1])',
      summary:
        'DSR 同时引入 5 个去通胀变量（偏度 γ₃、原始峰度 γ₄、样本量 T、跨试验方差 V[{SR_n}] 与独立试验次数 N），统一修正选择偏差与非正态分布。在美债拍卖算例（5 年日频 T=1,250, SR_ann=2.5, V_ann=0.5, γ₃=-3, γ₄=10）中：N=100 时单期 SR₀=0.1132（年化 1.79）、DSR=0.9004 < 95% 被拒；仅 N ≤ 46 过线（0.9505）；若误按正态（0, 3）则放宽至 N=88（0.9505）。',
      assumptions:
        'SR、SR₀、V[{SR_n}] 必须全部处于单期非年化尺度（日频分别除以 √250 与 250）；γ₄ 必为原始峰度（正态 = 3）；收益序列近似无自相关且所有试验（含失败项）均被完整记录。',
      boundaries:
        '（1）若 T < M(M-1)/2，样本相关矩阵必然奇异病态，直接估平均相关性 ρ_hat 会过拟合；（2）Eq.(9) 仅捕获线性相关，且 ρ_hat < 0 时须截断于 0 以防 N_hat > M；（3）文件抽屉隐瞒失败试验会彻底破坏 DSR 效力。',
      citations: ['[Doc01-DSR, Eqs. 2, 8-9, p.8-10, 14-17, 20]'],
    },
    {
      title: '无记忆稀释 vs 有记忆补偿反噬（全局均值约束与 AR(1) 逆转定理）',
      kind: '数学定理/交易所硬规则',
      formula:
        '全局均值约束 (Prop. 6.1): SR_IS^A > SR_IS^B ⇔ SR_OOS^A < SR_OOS^B\n平稳 AR(1) (Prop. 6.2-6.3): m_t = (1 - φ)μ + φ·m_{t-1} + σ·ε_t,  半衰期 τ = -ln(2) / ln(φ)\n条件期望逆转: SR_IS^A > SR_IS^B ⇔ E_{δT}[SR_OOS^A] < E_{δT}[SR_OOS^B]',
      summary:
        '无记忆随机游走下，IS 择优仅导致 OOS 均值稀释归零（回归斜率 0.0, p=0.2131）；但在仅加 1 条全局均值约束下，OOS 100% 跌为负值（斜率 -0.97, adj-R²=0.85）；在几乎不可分辨的弱平稳 AR(1)（φ=0.995, 半衰期 138.3 步）下，IS 择优同样导致条件期望 OOS 显著变负（模拟斜率 -0.85, p=0），过拟合从“无效”升级为“亏损最大化”。',
      assumptions:
        'Proposition 6.1 需等波动率与同全局均值；Proposition 6.3 需同初值 m₀^A = m₀^B、等波动率与平稳性 φ ∈ (0, 1)。',
      boundaries:
        '红队勘误与严谨边界：原论文 Eq.(6.3) 差分式多印 φ、Eq.(10.8) 半衰期漏印负号、Eq.(10.9) OOS 步数误写 φ^T 而非 φ^{(1-δ)T}；且 Prop. 6.3 证明的是条件期望逆转而非每次单样本实现必负，不可夸张成“每一次实盘 100% 必亏”。',
      citations: ['[Doc03-Pseudo, §5-6, Props. 6.1-6.3, p.14-24, 30-31]', '[Doc01-DSR, p.5-6]'],
    },
    {
      title: '2ⁿ 邮件筛选骗局、未来函数因果隔离与 Strathern 定律防元过拟合',
      kind: '实战经验法则',
      formula: '最优停止秘书法则：先随机探测前 1/e ≈ 37% 候选配置，随后遇首个破纪录者即停手',
      summary:
        '未披露 N 的回测与 Harris [8] 的 2ⁿx 邮件分半筛选骗局及药企只报喜不报忧本质同源。统计检定工具（DSR / CSCV）均无法排查代码层的未来函数（Look-Ahead Bias），工程上须像波动率目标化采用 t-2 滞后（[Doc06-VolTarget]）与趋势采用 1 期滞后（[Doc08-Trend200]）那样严格维持时间因果隔离。',
      assumptions:
        '研发流程建立不可篡改的回测实验日志，并将评估指标严格与参数搜索目标函数隔离。',
      boundaries:
        '牢记 Strathern 定律（古德哈特定律）：“When a measure becomes a target, it ceases to be a good measure.” 严禁把最大化 DSR 或最小化 PBO 作为优化器目标，否则将催生更高维度的元过拟合。',
      citations: [
        '[Doc03-Pseudo, §7, p.23]',
        '[Doc01-DSR, p.3-4, 10-11]',
        '[Doc02-PBO, p.24-25]',
        '[Doc06-VolTarget, p.4-5]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q6-1',
      prompt:
        '某团队用 3 年加密货币日线跑了 150 组参数，并在同一留出验证集（Holdout）上反复筛选 25 轮，最终选出年化夏普 1.85 的策略准备上线。哪项诊断最切中要害？',
      options: [
        '已留出 Holdout 验证集且夏普达 1.85，已排除过拟合风险',
        '3 年数据按 MinBTL 红线连 45 次独立试错都撑不住（150 次至少需约 7.1 年），且 Holdout 反复检验超 20 次已被污染，极可能是噪声刷出的假信号',
        '将 3 年日线改换为 15 分钟 K 线即可满足 MinBTL 并直接上线',
        '删掉表现最差的 130 组不汇报，余下 20 组即可顺利通过 DSR 检验',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Holdout 仅在严格单次盲考时维持 95% 显著性，反复筛选 25 轮早已超过约 20 次的假阳性击穿线。',
        2: 'MinBTL 的单位是日历年数而非 K 线根数，加密采样频率无法替代拉长历史跨度。',
        3: '隐瞒失败记录属于典型的“文件抽屉偏差”，只会欺骗审计工具而无法改善实盘表现。',
      },
      intuitionExplanation:
        '按 MinBTL 定理，5 年数据最多容忍 45 次独立试错，3 年试 150 次严重超载；同时同一 Holdout 反复查询约 20 次即会失守，须完整记账并用 DSR 或 CSCV 严格审计。',
    },
    {
      id: 'q6-2',
      prompt:
        '有交易者认为：“即便参数过拟合，实盘至多失去优势、期望收益归零。”结合 Bailey 等人关于市场记忆效应的推导，哪项反驳最准确？',
      options: [
        '正确，任何过拟合策略的样本外期望收益严格等于 0',
        '仅在无记忆随机游走中过拟合表现为稀释归零；真实市场普遍存在微弱均值回归或拥挤记忆（如半衰期 138 步的 AR(1)），样本内冠军的样本外条件期望夏普往往系统性翻负',
        '过拟合策略在样本外必然亏光 100% 本金，毫无例外',
        '只要手续费降为 0，过拟合策略的样本外夏普就不会转负',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '仅在无记忆随机游走下样本外均值归零；存在周期与均值回归张力时结果会反转。',
        2: 'AR(1) 证明的是条件期望样本外夏普系统性逆转（回归斜率约 -0.85），而非每次单样本必然归零。',
        3: '即便在零手续费纯数学模拟中，弱均值回归 AR(1) 依然导致样本外出现强烈负斜率。',
      },
      intuitionExplanation:
        '在有记忆市场中，样本内冠军正处于偏离均值最远的高位；进入样本外后均值回归叠加选择偏差，往往令其从历史第一反转为实盘垫底（回归斜率 -0.85 至 -0.97）。',
    },
    {
      id: 'q6-3',
      prompt:
        '某年化夏普 2.50 的策略因试错 100 次叠加负偏肥尾，DSR 仅 90.04% 未过 95% 线。团队提出两项方案：① 仅挑 30 次高相关试验上报，隐藏其余 70 次；② 改用遗传算法以“最大化 DSR”为优化目标。两者错在哪里？',
      options: [
        '两项方案均合乎规范，是行业标准流程',
        '方案①合法，但方案②计算开销过大',
        '方案①属于隐匿失败试验的文件抽屉作弊；方案②违背 Strathern 定律，将审计尺子当优化目标只会制造更隐蔽的元过拟合',
        '两者的唯一失误是未把年化夏普换算为月度夏普',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '两者都会彻底摧毁统计审计的独立性与公信力。',
        1: '藏匿失败记录等价于 2ⁿ 邮件筛选骗局，会虚假抬高 DSR。',
        3: '问题不在单位换算，而在违背诚实记账与审计/优化分离两项方法论底线。',
      },
      intuitionExplanation:
        'DSR 的有效性建立在完整记录全部试错历史以及评估与寻优隔离之上。按 Strathern 定律，将 DSR 设为目标函数只会迫使优化器钻公式空子，诱发更难察觉的元过拟合。',
    },
    {
      id: 'q6-4',
      prompt:
        '审查一段 Python 回测预处理代码时，以下哪一行包含致命的未来函数（Look-Ahead Bias）？',
      options: [
        '仅用截至前天（t-2 日）的指数加权波动率 σ_{t-2} 计算第 t 日目标仓位',
        '用昨日收盘价 p(t-1) 减去截至昨日的 5 个月均价，决定今日开盘方向',
        '先对整段 5 年收益率调用 full_std = returns.std()，再用每日 return / full_std 作为当日入场阈值',
        '开仓前按交易所规则冻结非 VIP 平仓手续费并计入单边滑点',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '这是 Harvey 等人波动率目标化研究采用的严格零前视 t-2 滞后写法。',
        1: '这是 CFM 两百年趋势研究的严格 1 期滞后写法。',
        3: '计入真实费率与滑点属于严谨成本建模，不含未来函数。',
      },
      intuitionExplanation:
        '用整段 5 年数据计算 full_std 再回填到第 1 年，等于把未来市场波动提前泄露给早期交易。DSR 与 CSCV 均无法查出代码级前视漏洞，必须通过严格时间因果审查杜绝。',
    },
  ],
};
