import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10ExtrapolationCalibration } from '../components/Sim10ExtrapolationCalibration';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-extrapolation-and-calibration',
  number: 10,
  shortTitle: '外推盲区、漂移与概率校准',
  title: '第 10 课：树模型的天生盲区——不能外推、分布漂移与概率校准生死线',
  tagline:
    '真正用透一门算法的标志，不是相信它无所不能，而是精准画清它在哪里会“撞墙失灵”、何时必须交棒给其他范式。',
  estimatedMinutes: 18,
  coreTakeaway:
    '标准决策树与 LightGBM 天生只能输出分段常数，在超出训练区间时必然呈现“平顶截断”（单调变换不变性的背面代价）；开启 linear_tree=true 虽能缓解干净趋势外推，却面临高噪边界斜率爆炸与静默破坏 monotone_constraints 等硬约束。在分类落地中，切忌迷信高 AUC——过晚早停（Friedman Table 1）与 scale_pos_weight/is_unbalance 都会在 AUC 纹丝不动的同时彻底摧毁概率校准；黄金原则是“上游保校准、下游按最优阈值 t* = 误报代价 / (误报 + 漏报) 解耦决策”。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么树模型天生“绝对不能外推”？——平顶截断的几何死穴</h2>
        <p>
          假设你在一家电商公司用 LightGBM 预测商品销售额，训练集里“推广预算”全在 <code>0 ~ 10 万元</code> 之间，规律几乎是完美直线：每多投 1 万预算，多卖 2 万元。今年大促老板拍板把预算加到 <strong>18 万元</strong>，拿训练好的 LightGBM 一预测——模型居然冷冰冰地吐出一个和 10 万元几乎一模一样的数字！
        </p>
        <p>
          这不是代码写错了，也不是样本量不够，而是<strong>所有标准树模型（CART、随机森林、XGBoost、LightGBM）与生俱来的数学死穴：零外推能力（Flat-top Clamping / 平顶截断）</strong>。
        </p>

        <CalloutBox kind="intuition" title="大白话揭秘：为什么“不怕特征缩放”的绝技，背面就是“零外推”的宿命？">
          <p>
            把决策树想象成一位只认“排队名次”、不认“实际身高差”的裁缝：他在历史数据 <code>[0, 10]</code> 之间画了一排分割线（最高一条门槛比如在 <code>x = 9.5</code>），把每个格子里的历史均值写进叶子里。
          </p>
          <p>
            Friedman 在奠基论文中把这总结为树的<strong>单调变换不变性</strong>：不管你把特征 <code>x</code> 替换成 <code>log(x)</code>、<code>eˣ</code> 还是 <code>x³</code>，只要样本的<strong>大小排序</strong>没变，树切出来的结构一模一样！这赋予了树模型“免标准化、抗特征 <code>X</code> 极端异常值”的神功——但也从根上<strong>永久剥夺了它感知“越界距离有多远”的能力</strong>。
          </p>
          <p>
            无论新样本是 <code>x = 11</code>、<code>x = 18</code> 还是 <code>x = 10,000</code>，在树眼里它们全都只是“大于 9.5”，全部滑进同一片最右边界叶子，输出<strong>纹丝不动的水平直线（外推斜率严格等于 0）</strong>！
          </p>
        </CalloutBox>

        <p>
          面对含长期单调趋势的业务（通货膨胀、持续增长的营收、创历史新高的股价），工程上有两条常见出路，但其中一条暗藏巨坑：
        </p>
        <ul>
          <li>
            <strong>首选稳健方案（去趋势 / 预测变化率）：</strong>
            不要直接让树预测绝对水平 <code>P_t</code>，而是改成预测<strong>环比增幅 / 对数收益率</strong> <code>ln(P_t / P_{'{t-1}'})</code>，或者先用简单线性趋势模型剥离主斜率，再把平稳残差交给 LightGBM 捕捉非线性波动。
          </li>
          <li>
            <strong>双刃剑方案（LightGBM <code>linear_tree=true</code>）：</strong>
            LightGBM 允许你在每片叶子内部不再填死常数，而是拟合一个局部岭回归直线（由 <code>linear_lambda</code> 控制斜率收缩）。在干净线性趋势上，它确实能漂亮地延续斜率；但一旦边界叶样本稀少或噪声偏大，<strong>局部拟合出的歪斜直线反而会在外推区炸飞到天际</strong>，比死板平顶错得更惨！
          </li>
        </ul>

        <CalloutBox kind="pitfall" title="LightGBM 开启 linear_tree=true 前必读的五大官方硬限制（极易悄悄踩雷！）">
          <p>
            依据 LightGBM 官方参数文档（<code>[Doc07-LGBM-Params, L789–811, L1050]</code>），打开 <code>linear_tree=true</code> 绝不是无痛升级，必须同时吞下五条硬约束：
          </p>
          <ol>
            <li>
              <strong>静默破坏单调约束（合规炸弹！）：</strong>
              如果你同时设了风控/定价刚需的<strong>单调性约束 <code>monotone_constraints</code></strong>（例如硬性规定“收入越高、违约分绝不能反涨”），它<strong>只在选择切分点时生效，在拟合叶子内部线性回归时完全不生效</strong>——模型可能悄悄产出违背业务单调性的逆向斜率！
            </li>
            <li>
              <strong>多项核心功能直接禁用：</strong>
              明确<strong>不支持 <code>regression_l1</code></strong>、<strong>不支持 GPU 显卡加速（CUDA）与分布式并行</strong>（仅限单机串行）、<strong>不支持内置 <code>predict_contrib</code> (SHAP)</strong>，且内存占用成倍暴增。
            </li>
            <li>
              <strong>类别特征与首树特例：</strong>
              第一棵树依然强制为常数叶；类别特征虽然参与树分裂，但<strong>不会进入叶子内部的线性方程</strong>。
            </li>
            <li>
              <strong>失去“免缩放”与零值容忍便利：</strong>
              官方明确要求<strong>禁止用 0 编码缺失值</strong>（必须传 <code>NaN</code>），并建议训练前对数值特征做尺度归一化。
            </li>
            <li>
              <strong>高噪边界叶外推发散：</strong>
              若 <code>linear_lambda</code> 过小且边缘叶噪声大，局部斜率被极端点带偏后，越往外推误差越呈几何级放大。
            </li>
          </ol>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 分布漂移（Distribution Shift）下的“静默崩溃”</h2>
        <p>
          现实世界不会永远停留在训练集拍摄的那张静态照片里。模型上线几个月后业绩悄悄下滑，通常源于两类截然不同的漂移——而最可怕的是，<strong>树模型遇到漂移不会报错，也不会自动举手说“我没见过”，只会极其自信地静默输出过时答案</strong>：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>漂移形态</th>
                <th>数学本质变化</th>
                <th>树模型失效表现</th>
                <th>典型案例与应对</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>协变量漂移</strong>
                  <br />
                  Covariate Shift
                </td>
                <td>输入分布 <code>P(X)</code> 移位，但规律 <code>P(Y | X)</code> 未变</td>
                <td>新样本跨出历史极值触发<strong>平顶截断</strong>，或落入训练极稀疏区域导致叶值极不稳</td>
                <td>通胀致房价/客单价整体抬升；需先去趋势/特征相对化并监控分布偏移指标 PSI（群体稳定性指数）与越界率</td>
              </tr>
              <tr>
                <td>
                  <strong>概念漂移</strong>
                  <br />
                  Concept Shift
                </td>
                <td>输入没变，但背后映射规律 <code>P(Y | X)</code> 发生结构变迁</td>
                <td>早期锁死在历史切分阈值上的树结构全面过时</td>
                <td>
                  ISLP <code>Smarket</code> 全样本 2001–2005 样本内拟合（52.2%）切到严格时序留出（2001–2004 训 → 2005 测）跌至 <strong>48.02%</strong>；需靠独立滚窗监控与定期全量重训
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          顺带打破一个常见幻想：<strong>LightGBM 的增量微调 <code>refit</code>（通过 <code>refit_decay_rate=0.9</code> 按新旧加权刷新叶值）并不是概念漂移的万能解药</strong>！官方文档写得清清楚楚：<code>refit</code> <strong>只更新叶子里的输出数值，完全不改变已经长死的树结构和分裂阈值</strong>；Friedman 第 10 节也警告分块续训通常不如全量重训且易遗忘旧模式。一旦业务发生了概念漂移、核心切分变量和阈值都变了，必须老老实实做<strong>滚动窗口全量重训</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 高 AUC ≠ 概率准！Boosting 过度自信与 <code>scale_pos_weight</code> 校准灾难</h2>
        <p>
          二分类树模型会给每个样本吐出一个 <code>0</code> 到 <code>1</code> 之间的小数。几乎所有新手都会理所当然地认为：“模型给张三打了 <code>0.80</code>，就说明像张三这样的 100 个人里，真的有 80 个人会违约！”——<strong>大错特错！输出在 [0, 1] 之间，和“经过校准的真实概率”之间，隔着三座大山</strong>：
        </p>

        <CalloutBox kind="case" title="Friedman (2001) Table 1 震撼发现：第 20 轮概率就过拟合了，第 436 轮准确率还在涨！">
          <p>
            在 Friedman 奠基论文的经典实验 Table 1 中（无收缩 <code>ν = 1.0</code> 的 <code>L2_TreeBoost</code>）：
          </p>
          <ul>
            <li>
              衡量概率精准度的<strong>对数似然偏差（Deviance）</strong>，在仅仅跑了 <strong>第 20 轮</strong>时就见底了（<code>0.60</code>），此后每一轮都在持续恶化；
            </li>
            <li>
              可与此同时，衡量“猜对正负类比例”的 <strong>0-1 分类错误率</strong> 却一路高歌猛进，一直下降到 <strong>第 436 轮</strong>（<code>0.111</code>）才见底！
            </li>
          </ul>
          <p>
            <strong>背后直觉极其通透：</strong>
            0-1 错误率（以及只看排序的 ROC AUC）只关心 log-odds 是正还是负、谁排在谁前面；但 Boosting 越往后迭代，为了压低训练集最后一点残差，会把 log-odds 的绝对值疯狂推向 <code>±∞</code>，把原本应该是 70% 的真实概率硬生生挤成 <strong>99.9% 或 0.1%（严重过度自信）</strong>！如果你按 Accuracy 或 AUC 在第 400 轮才早停，得到的概率早就严重失真了。
          </p>
        </CalloutBox>

        <p>
          比晚停更隐蔽、却每天都在工业界大面积发生的“概率毁容手术”，叫做<strong>盲目开启 <code>is_unbalance=true</code> 或 <code>scale_pos_weight</code></strong>！
        </p>
        <p>
          面对只有 3% 违约率或 1% 欺诈率的不平衡数据，很多教程张口就来：“样本太不平衡了，赶紧把 LightGBM 的 <code>scale_pos_weight</code> 调成 <code>10</code> 或打开 <code>is_unbalance=true</code>！”但你只要翻开 <strong>LightGBM 官方参数手册（<code>[Doc07-LGBM-Params, L1130–1148]</code>）</strong>，就会看到官方用极其直白的英文发出硬警告：这两项参数不仅<strong>彼此互斥</strong>（严禁同时设），而且一旦启用，<strong>“会导致对个体类别概率的极差估计（poor estimates of the individual class probabilities）”</strong>！
        </p>
        <p>
          数学上，给正类乘上权重 <code>w₊</code>，相当于把所有样本的 log-odds 整体向右暴力平移 <code>+ln(w₊)</code>——因为这是严格单调递增变换，<strong>ROC AUC 精确到小数点后无数位一丁点都不会变</strong>，但所有客户的预测概率全被虚高放大了好几倍！如果下游拿这个虚高概率去乘以贷款本金算“预期坏账损失（Expected Loss = p × 敞口）”或算最优仓位比例（凯利公式），整个风控定价体系会瞬间崩塌。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>概率质量标尺</th>
                <th>大白话含义</th>
                <th>核心特点与防坑要点</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>ROC AUC</strong>
                </td>
                <td>随机抽 1 个真违约和 1 个好客户，违约者得分更高的概率</td>
                <td>
                  <strong>纯排序指标！</strong>对任意单调拉伸/平移完全盲目——高 AUC 绝不证明概率准
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Log-Loss（对数损失）</strong>
                </td>
                <td>逼模型老实说真话的“诚实打分尺”（严格适当评分规则），重罚“满怀信心却猜错”的傲慢模型</td>
                <td>
                  4 个样本里哪怕只把 1 个负类误报成 <code>0.99</code>，Log-Loss 就暴涨到 <strong>1.159</strong>，比瞎猜 <code>0.5</code>（0.693）还惨得多！
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Brier Score</strong>
                </td>
                <td>预测概率与真实 0/1 标签之间的均方误差 <code>mean((p−y)²)</code></td>
                <td>有界于 <code>[0, 1]</code>（恒猜 0.5 得 0.25），数值稳健、易于横向对比</td>
              </tr>
              <tr>
                <td>
                  <strong>可靠性图 &amp; 期望校准误差 ECE</strong>
                </td>
                <td>把预测概率切成 10 箱，看每箱“自称的概率”和“实际发生率”差多少</td>
                <td>完美校准全部落在 <strong>45° 对角线</strong>上；ECE 越接近 0 越可靠</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="黄金解耦法则 + ISLP Default 信用卡经典算例：不靠重加权，靠最优阈值 t*！">
          <p>
            既然不该用 <code>scale_pos_weight</code> 污染概率，那“漏掉一个违约大雷”比“误拒一个好客户”贵得多怎么办？答案极其优雅——把<strong>上游概率估计</strong>与<strong>下游业务决策</strong>彻底解耦！
          </p>
          <p>
            假设<strong>误报代价（假阳性）为 <code>c_FP</code></strong>、<strong>漏报代价（假阴性）为 <code>c_FN</code></strong>。只要上游输出的是经过良好校准的真实后验概率 <code>p</code>，贝叶斯最小期望代价的唯一精确最优门槛就是：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            t* = c_FP / (c_FP + c_FN)
          </p>
          <p>
            直接看 ISLP 第 4 章 <strong><code>Default</code> 信用卡违约</strong>（10,000 名客户中仅 <code>333</code> 人违约，占比 <strong>3.33%</strong>）：
          </p>
          <ul>
            <li>
              死用默认对称阈值 <code>t = 0.50</code>：总错误率看似极低（<code>2.75%</code>），但 333 名真正违约者里漏掉了整整 <strong>252 人（漏报率高达 75.7%！）</strong>；
            </li>
            <li>
              若银行评估漏掉一笔坏账的损失是误拒一位好客户的 <strong>4 倍</strong>（<code>c_FP=1, c_FN=4</code>），直接代入公式得最优阈值 <code>t* = 1/(1+4) = 0.20</code>：总错误率仅微升至 <code>3.73%</code>，违约漏报率却直接腰斩至 <strong>41.4%（138/333）</strong>，多截住了 114 笔坏账！若代价悬殊到 <strong>9:1</strong>（如恶性疾病初筛或重大欺诈拦截），最优阈值自然下移到 <code>t* = 1/(1+9) = 0.10</code>。
            </li>
          </ul>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            顺带一提回归里的“隐形偏差”：如果为了抗右偏对目标做了对数变换（如 ISLP <code>Hitters</code> 预测 <code>log(Salary)</code>），直接把叶子均值做指数还原 <code>exp(mean(log Y))</code> 得到的是几何平均而非算术平均——因为指数函数向上弯曲（数学上叫 <strong>Jensen 不等式</strong> <code>E[eᶻ] &gt; e^(E[Z])</code>），直接还原求和会系统性低估总体理赔额或总营收！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 动手实验：外推平顶截断 + 概率校准与非对称成本沙盒</h2>
        <p>
          下面这个双标签压轴实验室由 100% 真实拟合的数学引擎驱动。请按这 4 步逐一亲手验证本章全部核心直觉：
        </p>
        <ol>
          <li>
            <strong>第一步（标签「1. 外推平顶截断与 linear_tree」· 亲眼看“平顶截断”）：</strong>
            保持默认「干净线性趋势（平顶截断 vs linear_tree 救场）」，看红色<strong>标准 GBDT</strong>在绿色训练区间 <code>[0, 10]</code> 内紧贴数据，一迈进右侧红色外推区 <code>x &gt; 10</code> 却瞬间锁死成一条水平死线（右外推斜率严格 <code>0.0000</code>）！
          </li>
          <li>
            <strong>第二步（标签 1 · 亲眼看 <code>linear_tree</code> 翻车）：</strong>
            点击预设「高噪边界斜率爆炸（linear_tree 翻车反例！）」，看青色 <code>linear_tree</code> 在高噪声 + 弱正则（<code>linear_lambda = 0.001</code>）下如何把边界叶斜率拟合歪、外推直接炸飞；再把「叶内岭惩罚 linear_lambda」往右拉到 <code>5~25</code> 驯服它。
          </li>
          <li>
            <strong>第三步（标签「2. 校准失真与非对称代价阈值」· 看 AUC 纹丝不动而校准崩塌）：</strong>
            切到「2. 校准失真与非对称代价阈值」，盯住下方第一张 <strong>ROC AUC 卡片</strong>，然后点击「开启 scale_pos_weight=10（AUC 纹丝不动 · 校准崩塌！）」或缓慢向右拖动「正类加权 scale_pos_weight (w₊)」——亲眼见证 <strong>AUC 精确到小数点后 4 位一动不动</strong>，而左侧可靠性曲线整条跌穿 45° 对角线、ECE 暴涨，连右侧代价曲线的最低谷也被扭曲偏移！
          </li>
          <li>
            <strong>第四步（标签 2 · 体验晚停过度自信 &amp; 最优阈值对齐）：</strong>
            先点击「晚停过拟合 Boosting（T=0.35 过度自信）」观察 S 形可靠性曲线与 Log-Loss 暴涨；再点回「校准良好但误用 t=0.50（ISLP Default 4:1 代价）」，点击右侧绿色按钮「一键对齐理论最优 t*」，亲眼看漏报率与期望业务代价瞬间大降！
          </li>
        </ol>

        <Sim10ExtrapolationCalibration />
      </section>

      <section className="lesson-section">
        <h2>5. 全课收官：树模型选型全景地图——什么时候应该果断放弃 LightGBM？</h2>
        <p>
          走完这 10 课，你已经从最底层的误差分解、CART 不纯度切分、随机森林去相关，一路打通到 Friedman 函数空间梯度下降、XGBoost 二阶分裂、LightGBM 直方图/Leaf-wise/GOSS/EFB、小样本保命正则化、时序防泄露验证、SHAP 归因与校准外推边界。在合上这门课之前，请一定带走最后这张<strong>防洗脑范式选型地图</strong>——记住统计学习的头号铁律：<strong>世上没有“免费午餐”（No Free Lunch），没有统治一切任务的单一神算法！</strong>
        </p>

        <CalloutBox kind="boundary" title="收官防洗脑指南：何时重仓 LightGBM，何时果断换模型？">
          <div className="data-table-wrap" style={{ margin: '0.5rem 0 0.75rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>数据与任务形态</th>
                  <th>更合适的首选范式</th>
                  <th>为什么不盲用纯 LightGBM（一手实证锚点）</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>小样本、强线性信号或对角倾斜边界</strong>
                  </td>
                  <td>OLS / Ridge / Lasso / Relaxed Lasso / Logistic</td>
                  <td>
                    树只能做轴对齐锯齿切分（ISLP Fig. 8.7 对角线低效）；小样本高噪极易过拟合——<code>Hitters</code>（n=263）上 4 变量 <strong>Relaxed Lasso（MAE 224.8）</strong>同时击败 OLS 与 1,345 参数神经网络（257.4）
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>需要跨区间外推的强趋势预测</strong>
                  </td>
                  <td>线性趋势模型 + 残差树混合 / 差分平稳化建模</td>
                  <td>标准树越界必然平顶截断；先去趋势或改预测变化率，慎用带硬约束的 <code>linear_tree</code></td>
                </tr>
                <tr>
                  <td>
                    <strong>原始图像、语音、长文本等非结构化感知</strong>
                  </td>
                  <td>深度学习（图像 CNN / 序列 RNN / 大模型底座 Transformer）</td>
                  <td>
                    深度学习靠空间/时间权重共享结构偏置取胜（ISLP MNIST 错分率 1.8% 碾压多项逻辑回归 7.2%）——但也别反过来迷信深度万能：IMDb 词袋上极简 <strong>Lasso（~88%）</strong>打平神经网络，NYSE 日度序列上 <strong>16 参数线性 AR(5)</strong>打平 205 参数 RNN！
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>超大规模高基数稀疏 ID（如广告点击流）</strong>
                  </td>
                  <td>深度向量嵌入（Embedding）+ 历史统计特征 + GBDT 融合</td>
                  <td>
                    XGBoost 论文在 Criteo 坦言树更擅长连续特征（需先离线做历史统计防泄露），且 2015 Kaggle 17 份 XGBoost 夺冠方案里有 9 份是与神经网络融合
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>中大规模异构表格数据、非单调特征交互、含缺失值与厚尾噪声（区间内预测）</strong>
                  </td>
                  <td>
                    <strong>LightGBM / GBDT 主场！</strong>
                  </td>
                  <td>
                    牢记本课全套护城河：<code>num_leaves &lt; 2^max_depth</code>、主动加 <code>lambda_l2</code>、严守时序 Purged Walk-Forward 折内防泄露、用 OOS Permutation + SHAP 交叉体检、上游保校准 + 下游按 <code>t*</code> 决策！
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            祝贺你通关《机器学习与树模型直觉（LightGBM 专精）· 互动实验室》全部 10 课！下次无论是面对一份嘈杂的业务表格，还是评审别人一份“AUC 0.99、SHAP 第一名”的酷炫汇报，你都已经拥有了<strong>直觉、数学底稿与红队怀疑精神</strong>三件趁手武器。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '分段常数树模型零外推定理与单调变换不变性',
      kind: '数学定理/算法定义',
      formula:
        'f̂(x) = F₀ + Σ_{m=1}^M ν · Σ_{j=1}^{J_m} w_{jm} · I(x ∈ R_{jm})\n∀ x₁, x₂ > max(x_train)：f̂(x₁) ≡ f̂(x₂)  ⇒  外推斜率 ∂f̂/∂x ≡ 0\n单调变换不变性：x_j → log(x_j), e^{x_j}, x_j^a (a>0) 产生完全相同的树分裂结构',
      summary:
        '任意标准分段常数树集成的所有切分阈值严格落在训练特征支撑区间 [x_min, x_max] 内。越界测试点一律落入同一组最边缘叶节点，输出严格平顶/平底常数，无法外推任何线性趋势。其深层代数根源在于树仅依赖特征秩次序（单调变换不变性）。',
      assumptions:
        '标准分段常数叶权决策树、随机森林与 GBDT（未启用叶内参数化线性模型）。',
      boundaries:
        '在有单调长期趋势（通胀、增长、趋势价格）的回归问题中，直接预测绝对水平将在测试期触发严重外推偏差；即使在训练区间内部，分段常数阶梯也可能错过局部清晰单调趋势（ISLP Fig. 7.2）。工程上应采用差分/收益率目标或“线性趋势 + 树残差”分解。',
      citations: [
        '[Doc01-ISLP, book p.292–293, 334, 341 / PDF p.300–301, 341, 348, Fig. 7.2, Eq. 8.9]',
        '[Doc02-Friedman2001, p.6, 18–19, 36, Eq. 15]',
        '[Doc07-LGBM-Params, L813]',
      ],
    },
    {
      title: 'LightGBM 分段线性树（linear_tree=true）与增量续训（refit）官方硬边界',
      kind: '数学定理/算法定义',
      formula:
        '叶内岭线性回归：ŷ_j(x) = β_{j,0} + β_{j,1}^T (x − x̄_j)，惩罚系数 linear_lambda（默认 0.01）\nrefit 叶值衰减更新：refit_decay_rate = 0.9（仅改叶值，树分裂结构完全锁定）',
      summary:
        'LightGBM 的 linear_tree=true 允许每个叶节点基于路径上的数值特征拟合局部线性模型以改善平滑性与外推；refit 允许用新数据按衰减率刷新既有树的叶子值以轻度适应近期数据变化。',
      assumptions:
        'linear_tree=true 要求训练区间边缘叶具有足够样本量与较高信噪比，否则局部线性斜率估计方差极大；refit 假设数据仅发生轻微均值偏移而特征交互结构未变。',
      boundaries:
        'LightGBM 官方明确列出 linear_tree=true 五大硬限制：① 破坏 monotone_constraints（仅选分裂点时生效，叶内线性模型不遵守）；② 不支持 regression_l1、CUDA、分布式并行与 predict_contrib (SHAP)；③ 类别特征不进叶内线性模型、首树为常叶；④ 禁止用 0 编码缺失值且建议特征缩放；⑤ 显著增加内存消耗。另据 Friedman §10，概念漂移改变分裂结构时仅靠增量续训/refit 无法修复结构老化。',
      citations: [
        '[Doc07-LGBM-Params, L497–499, L641–645, L789–811, L1050]',
        '[Doc02-Friedman2001, p.37]',
        '[Doc01-ISLP, book p.159–161 / PDF p.168–170]',
      ],
    },
    {
      title: 'Friedman Table 1 实证：Boosting 概率校准（Deviance）远早于 0-1 错分率过拟合',
      kind: '实证统计规律',
      formula:
        'L2_TreeBoost (ν = 1.0, [Doc02-Friedman2001, Table 1])：\nDeviance（负对数似然）最优轮数 M* = 20（最低值 0.60），此后持续恶化\n0-1 错分率最优轮数 M* = 436（最低值 0.111），比 Deviance 晚 20 倍以上！',
      summary:
        '二分类 Boosting 在持续迭代过程中会不断放大间隔、把对数几率 |F_M(x)| 推向无穷大。由于 0-1 错误率与 ROC AUC 仅依赖符号或单调排序，二者在后期依然平稳或微降，但对应的概率预测已经严重向 0/1 两端极端坍缩（过度自信），导致 Deviance / Log-Loss 早在数十轮时就发生明显过拟合。',
      assumptions:
        '基于 Friedman 模拟基准（高维非线性二分类边界，ν = 1.0）；调低学习率 ν（如 0.06）可显著推迟并改善最佳 Deviance（从 0.60 降至 0.44），但两类指标的最优轮数错位机理依然普遍存在。',
      boundaries:
        '在任何需要输出可信概率（定价、风控预期损失、多模型概率融合）的业务里，严禁仅凭验证集 Accuracy 或 ROC AUC 选择早停轮数，必须直接监控验证集 Log-Loss（Deviance）或 Brier Score。',
      citations: [
        '[Doc02-Friedman2001, p.13–15, Table 1, Fig. 1]',
        '[Doc01-ISLP, book p.451–453 / PDF p.458–460]',
      ],
    },
    {
      title: '严格适当评分规则、AUC 单调不变性与 scale_pos_weight 校准破坏警告',
      kind: '数学定理/算法定义',
      formula:
        'Log-Loss = −(1/n) Σ [y_i ln p̂_i + (1−y_i) ln(1−p̂_i)]；   Brier = (1/n) Σ (p̂_i − y_i)²\nECE = Σ_{b=1}^K (|B_b| / n) · |acc(B_b) − conf(B_b)|\n正类加权偏移：z\'_i = z_i + ln(w_+)  ⇒  ROC AUC(z\') ≡ ROC AUC(z)（严格不变），但 p̂\'_i ≠ P(Y=1 | x_i)',
      summary:
        'Log-Loss 与 Brier Score 均为严格适当评分规则（Strictly Proper Scoring Rules），当且仅当 p̂(x) ≡ P(Y=1|x) 时期望损失达到唯一全局最小。ROC AUC 对任何严格递增单调变换保持绝对不变；而 LightGBM 官方文档明确警告，开启 is_unbalance=true 或 scale_pos_weight != 1.0（二者互斥）会直接破坏个体类别后验概率估计的准确性。',
      assumptions:
        '验证集标签 y_i ∈ {0, 1} 来自真实目标总体分布（未做人工过采样/欠采样扭曲）；ECE 依赖分箱数 K（常用 K = 10）。',
      boundaries:
        '对 1 例高置信度错判（y=0, p̂=0.99），Log-Loss 单点惩罚达 −ln(0.01) = 4.605（4 样本均值 1.159 远差于恒猜 0.5 的 0.693）；若因工程原因必须使用类别重加权或重采样，上线输出概率前必须在独立校准集上做先验赔率还原或后校准。',
      citations: [
        '[Doc07-LGBM-Params, L1130–L1148]',
        '[Doc01-ISLP, book p.152–156 / PDF p.161–165]',
      ],
    },
    {
      title: '非对称错分代价贝叶斯最优阈值定理与 ISLP Default 信用卡实证',
      kind: '数学定理/算法定义',
      formula:
        '预测正类期望代价 = (1 − p)·c_FP；预测负类期望代价 = p·c_FN\n贝叶斯最优决策阈值：t* = c_FP / (c_FP + c_FN)\n基准标杆：(1, 1) → 0.50  |  (1, 4) → 0.20 (ISLP Default)  |  (1, 9) → 0.10',
      summary:
        '当上游后验概率 p = P(Y=1 | x) 经过良好校准时，令两类决策的期望代价相等即得唯一最小期望代价阈值 t* = c_FP/(c_FP + c_FN)。在 ISLP Default（333/10,000 = 3.33% 违约）中，默认 t = 0.5 造成高达 75.7%（252/333）的违约漏报率；调至 t = 0.20（4:1 代价）后总错误率仅从 2.75% 微升至 3.73%，而违约漏报率腰斩至 41.4%（138/333）。',
      assumptions:
        '模型输出的概率 p 必须经过良好校准（若开了 scale_pos_weight 扭曲了 p，则直接代入公式 t* 会错位）；单样本错分代价矩阵 (c_FP, c_FN) 相对稳定。',
      boundaries:
        '若单笔业务的敞口金额各不相同（例如每笔贷款本金从 1 万到 500 万不等），应把常量代价升级为样本级期望损失比较 p_i · LGD_i · EAD_i vs 机会成本，这更加要求上游概率 p_i 严格校准；此外，在回归中对 log(Y) 建模后直接取 exp(ŷ) 会因 Jensen 不等式 E[e^Z] > e^{E[Z]} 系统性低估条件期望。',
      citations: [
        '[Doc01-ISLP, book p.152–155, 332–333 / PDF p.161–164, 339–340, Table 4.4–4.5, Fig. 4.7]',
        '[Doc02-Friedman2001, p.9, 11–12]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-flat-extrapolation-and-linear-tree',
      prompt:
        '你在历史数据（月均通胀率 1%~4%、月营收 100~500 万）上训练了一个标准 LightGBM 预测下月销售额。今年业务爆发，新客流量冲到了历史最高值的 2 倍，结果 LightGBM 预测的营收竟然停在 500 万出头纹丝不动！最准确的成因诊断与稳健修复方案是？',
      options: [
        '树的数量不够，把 num_iterations 从 200 加到 5,000 就能让标准树学会沿直线继续往外延伸',
        '标准树模型是分段常数结构，所有越界点都会滑入同一片最右边界叶导致“平顶截断”；首选应将目标改为预测环比增幅/差分，或先用线性模型提取趋势再由树拟合残差；若改用 linear_tree=true 则须严防高噪边界叶斜率爆炸且留意它会破坏 monotone_constraints',
        '把特征取对数 log(x) 再喂给标准 LightGBM，就能彻底解决越界平顶截断问题',
        '只要打开 linear_tree=true 就能无痛解决一切外推问题，同时完全兼容 monotone_constraints、CUDA 和 SHAP',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '无论堆 5,000 棵还是 50,000 棵分段常数树，每棵树最右边界叶永远都是常数，相加之后外推斜率依然严格等于 0！',
        2: '树模型具有单调变换不变性！对输入特征取 log(x) 根本不会改变树的结构和越界平顶现象。',
        3: '踩进官方硬雷区！[Doc07-LGBM-Params, L789–811, L1050] 明确写明 linear_tree=true 会破坏叶内 monotone_constraints，且不支持 CUDA、regression_l1 和 predict_contrib (SHAP)，在高噪边界叶上还可能斜率爆炸。',
      },
      intuitionExplanation:
        '标准 GBDT 越界平顶是由分段常数表示与单调排序切分严格决定的，不是多加几棵树能解决的。最稳妥的工业解法是目标去趋势化（预测增长率/差分或线性+残差树组合）；如果确实想尝试 linear_tree=true，必须权衡它的高噪斜率发散风险与五大官方限制。',
    },
    {
      id: 'q2-scale-pos-weight-auc-trap',
      prompt:
        '风控团队处理 2% 违约率的不平衡数据集时，打开了 LightGBM 的 scale_pos_weight = 15。评估发现验证集 ROC AUC 几乎和原模型一模一样（都是 0.8624），于是放心把新模型输出概率直接乘以贷款金额，用来计算全行预期坏账拨备。上线后最可能发生什么？',
      options: [
        '因为 ROC AUC 保持 0.8624 没掉，说明概率估计依然完全准确，预期坏账拨备精确可靠',
        '开启 scale_pos_weight 相当于对 log-odds 施加单调平移 +ln(15)，ROC AUC 对单调变换完全盲目所以纹丝不动，但个体预测概率被严重系统性高估（ECE/Brier 崩塌），导致全行预期坏账拨备荒谬虚高数倍',
        'scale_pos_weight 会让预测概率整体系统性偏低，导致拨备严重不足',
        '只要同时再打开 is_unbalance = true，就能把两个参数的偏差互相抵消',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '经典陷阱！AUC 只看样本排序，把概率整体拉高或压缩完全不影响 AUC，绝不能用高 AUC 替概率校准背书。',
        2: '反了！正类权重 w_+ = 15 > 1 会加上正偏移 +ln(15) ≈ +2.71，把所有样本的预测正类概率大幅往高处推。',
        3: '千万不可！LightGBM 官方明确规定 is_unbalance 与 scale_pos_weight 互斥，严禁同时设置，两者都会破坏概率校准。',
      },
      intuitionExplanation:
        'LightGBM 官方参数文档（[Doc07-LGBM-Params, L1130–1148]）白纸黑字警告：is_unbalance / scale_pos_weight 会严重破坏个体概率校准！因为 log-odds 平移不改变排序，AUC 纹丝不动极具迷惑性——凡是下游需要真实概率算期望损失的业务，绝不能滥用类别重加权，或必须事后做严格校准还原。',
    },
    {
      id: 'q3-friedman-deviance-vs-error',
      prompt:
        '你在训练一个二分类 GBDT 模型时观察到验证集曲线出现诡异分裂：验证集 Log-Loss（Deviance）在第 45 轮达到最低点后就一路反弹变差，但验证集分类准确率（Accuracy）和 AUC 一直到第 350 轮都还在轻微上升。如果你的核心用途是“输出精准的违约概率用于精细化利率定价”，应该怎么选模型？',
      options: [
        '毫不犹豫选第 350 轮，因为准确率和 AUC 更高，Log-Loss 变差只是无伤大雅的数学细节',
        '应该在第 45 轮附近早停（或调低学习率并做概率校准）：这正是 Friedman Table 1 揭示的“概率校准远早于错分率过拟合”现象——第 350 轮的 Boosting 已经把 log-odds 推向极端过度自信，定价概率严重失真',
        '说明验证集一定发生了数据泄露，必须把树模型全部丢弃改用 KNN',
        '把分类阈值从 0.5 改到 0.9 就能直接修复第 350 轮的 Log-Loss',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '大错特错！利率定价直接依赖预测概率的数值准确度（而不是只看排在第几名）；第 350 轮的过度自信概率会让不同风险档位定价全乱套。',
        2: '这并非泄露，而是二分类 Boosting 放大边际间隔的固有数学动力学（Friedman Table 1：Deviance 第 20 轮见底 vs 错分率第 436 轮见底）。',
        3: 'Log-Loss 直接基于连续概率值计算，与二值判定阈值无关，改阈值不会改变 Log-Loss 一分一毫。',
      },
      intuitionExplanation:
        'Friedman (2001) Table 1 早就揭示过这一反直觉规律：Boosting 后期不断拉大 log-odds 幅度不会翻转正负号（所以错分率还能降），却会把预测概率推成极端的 0.001 / 0.999 过度自信。凡是需要靠谱概率输出的场景，必须盯紧“诚实概率打分尺”（Log-Loss / Brier）与可靠性图来做早停与校准！',
    },
    {
      id: 'q4-bayesian-asymmetric-threshold',
      prompt:
        '医院部署了一个经过严格验证、概率高度校准（ECE = 0.01）的早期癌症筛查 LightGBM 模型。医疗委员会评估：漏诊一名真实患者（假阴性）的综合代价是让健康人多做一次复查（假阳性）的 9 倍（c_FN = 9, c_FP = 1）。以下哪项落地策略在数学上最优？',
      options: [
        '保持上游校准模型原封不动，将下游转诊复查的决策阈值设定在 t* = c_FP / (c_FP + c_FN) = 1 / (1 + 9) = 0.10',
        '保持下游阈值死锁在 0.50，同时把训练集里的阳性样本强行复制 20 份重训模型',
        '既然成本比是 9:1，应该把判定阈值提高到 0.90，只给 90% 以上把握的病人复查',
        '因为模型已经高度校准，直接按默认 0.50 阈值判定就能自动实现最小医疗总代价',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '强行复制样本会彻底破坏已经千辛万苦做好的概率校准，而且复制 20 份还与 9:1 的真实成本比不匹配！',
        2: '方向彻底弄反！漏诊代价越惨重，门槛应该越“宁可错查、绝不漏放”（阈值更低 0.10），而不是抬高到 0.90 漏掉绝大多数病人！',
        3: '默认 0.50 阈值只在假阳性与假阴性代价严格相等（1:1）时才是最优的；在 9:1 非对称代价下用 0.50 会造成灾难性漏诊。',
      },
      intuitionExplanation:
        '这就是工业界最优雅的“概率估计与业务决策解耦”法则：上游守住未扭曲、高校准的后验概率 p（医生看到 15% 就能如实理解有 15% 患病风险）；下游直接代入贝叶斯最小期望代价公式 t* = c_FP / (c_FP + c_FN) = 1 / 10 = 0.10——当患病概率 ≥ 10% 时，不复查的期望漏诊代价 (0.10×9 = 0.9) 就已达到复查的期望误报代价 (0.90×1 = 0.9)，果断安排复查！',
    },
  ],
};
