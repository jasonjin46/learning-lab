# 精读笔记：《An Introduction to Statistical Learning with Applications in Python (ISLP)》 | chunk_0059 | p.496-505（书页 490-499）

- **来源文档**：`sources/ml-tree-models/public_sources/01_islp_complete.pdf` (`doc_id=public_sources_01_islp_complete_a672ba`)
- **分块编号**：`chunk_0059` (59/71)
- **位置锚点**：`p.496-505`（对应原书第 11 章 *Survival Analysis and Censored Data*，印刷页码 `490-499`，覆盖 §11.8.1 续、§11.8.2、§11.8.3 及 §11.9 Conceptual Exercises 1–4(a)）

---

## 1. 本块核心论点与完整逻辑链

本块完整呈现了第 11 章 Python 生存分析实验（使用 `lifelines` 与 `ISLP` 包）的三组完整工作流——从真实临床数据 `BrainCancer` 的编码核查、KM 估计、log-rank 检验与多变量 Cox 生存曲线预测，到 `Publication` 数据中剔除高基数资助变量 `mech` 后重现混杂调整效应，再到借助累计风险函数 $S(t)=\exp(-H(t))$ 逆向仿真 2,000 条呼叫中心等待时间数据并验证 Cox 模型准确恢复真实参数；随后进入第 11 章概念习题（§11.9），通过 9 个生活与科研场景系统辨析**独立删失 vs 信息性删失**，并训练删失符号 $(t_i, c_i, y_i, \delta_i)$ 与风险集 $(K, d_k, r_k, q_k)$ 的精确计算 `[p.496-505]`。

### 1.1 `BrainCancer` 完整 Python 工作流（§11.8.1 续）`[p.496-499]`
1. **数据探索与状态变量编码核查**：先查看 `diagnosis`（共 87 个非空值，意味着 88 例中有 1 例缺失）与 `status` 分布（`0` 有 53 例、`1` 有 35 例）。作者特别提醒：在运行任何生存模型前必须核对 `status` 的 0/1 语义——大多数软件约定 `1` 表示未删失事件（如死亡）、`0` 表示删失，但部分研究者可能采用相反编码 `[p.496]`。
2. **Kaplan–Meier 曲线与分层绘图**：用 `KaplanMeierFitter().fit(time, status)` 拟合整体曲线并调用 `.plot()` 绘制带逐点置信区间（默认为 90% 置信区间，可通过 `alpha` 调整为 $1-\text{置信水平}$）的曲线；随后用 DataFrame 的 `.groupby('sex')` 生成器循环与字符串插值（string interpolation `'Sex=%s' % sex`）分层绘图，并缓存 `by_sex` 字典供检验使用 `[p.496]`。
3. **Log-Rank 检验与单变量 Cox 模型的数值一致性验证**：调用 `lifelines.statistics.logrank_test()` 得到卡方统计量 `1.44`（$df=1, p=0.23$）。接着用 `ModelSpec(['time', 'status', 'sex'], intercept=False)` 去除截距项并拟合 `CoxPHFitter`，得到 `sex[Male]` 系数 `0.407667`（$p=0.233263$），且其 `log_likelihood_ratio_test()` 同样给出 `1.44`（$p=0.23$），从实操层面印证了前文“单二元协变量下 Cox 得分检验精确等于 log-rank 检验”的结论 `[p.497-498]`。
4. **多变量 Cox 拟合与调整后个体生存曲线预测**：先用 `BrainCancer.dropna()` 删除 1 条缺失 `diagnosis` 的样本，用 `MS(cleaned.columns, intercept=False)` 拟合全特征 Cox 模型。由于默认按字母顺序编码，`HG glioma` 成为基线，结果清晰显示 `HG glioma` 的死亡风险是 `Meningioma` 的 $e^{2.15}=8.62$ 倍（`diagnosis[Meningioma]` 系数为 `-2.154566`, $p=2\times 10^{-6}$），且 `ki` 越高风险越低。为绘制各诊断类别的调整后生存曲线，作者构造 `modal_df`（定量特征取均值、分类特征取众数，借助 `hasattr(series.dtype, 'categories')` 判定），经 `all_MS.transform()` 编码后调用 `fit_all.predict_survival_function(modal_X)` 得到 85 个时间点 × 4 类诊断的预测生存概率矩阵并绘图 `[p.498-499]`。

### 1.2 `Publication` 实验复现（§11.8.2）`[p.499-500]`
1. 用 `groupby('posres')` 绘制未调整 KM 曲线，并拟合仅含 `posres` 的单变量 Cox 模型（coef `0.148076`, $p=0.3596$），重现“单变量不显著”现象 `[p.499-500]`。
2. 剔除 14 水平的资助机制列 `mech`（`Publication.columns.drop('mech')`）后拟合多变量 Cox 模型，立即重现 `posres`（$p=1.18\times 10^{-3}$）、`clinend`（$p=0.0371$）与 `impact`（$p=2.43\times 10^{-18}$）的显著效应 `[p.500]`。

### 1.3 呼叫中心等待时间仿真与 Cox 参数恢复（§11.8.3）`[p.500-504]`
1. **基于累计风险的仿真数据生成过程（DGP）**：构造 $N=2,000$ 通来电，三个等概率均匀抽样的协变量：`Operators` $\in \{5,\dots,15\}$、`Center` $\in \{A, B, C\}$（基线 `A`）、`Time` $\in \{\text{Morn.}, \text{After.}, \text{Even.}\}$（字母排序后基线 `After.`）。给定真实系数向量 `true_beta = [0.04, -0.3, 0, 0.2, -0.2]` 与递增基线风险 $h_0(t) = 10^{-5}t$（对应累计基线风险 $H_0(t) = \frac{1}{2}\times 10^{-5}t^2$），利用 $S(t)=\exp(-H(t))$ 关系（引用 Exercise 8）通过 `ISLP.survival.sim_time()` 模拟等待时间（秒），并将等待时间截断在 `[0, 1000]` 秒内；再按 90% 概率独立生成事件指示 `Failed`（1 表示接听，0 表示客户挂断删失）`[p.500-502]`。
2. **多分类 Log-Rank 检验与 Cox LRT 对比**：按 `Center` 和 `Time` 分别绘制“仍在等待概率（Probability of Still Being on Hold）”KM 曲线，发现 Center B 等待更久、早晨最长而傍晚最短。使用 `multivariate_logrank_test()` 分别检验 `Center`（$\chi^2_2=20.30, p<0.005$）与 `Time`（$\chi^2_2=49.90, p<0.005$），与单因子 Cox 模型的似然比检验（`20.58` 与 `48.12`）高度吻合 `[p.502-503]`。
3. **全模型参数恢复验证**：对 `D` 全部协变量拟合 Cox PH 模型，估计系数（`0.0439, -0.2361, 0.0122, 0.2688, -0.1482`）准确贴近设定的真实参数（`0.04, -0.3, 0, 0.2, -0.2`），验证了偏似然估计的有效性 `[p.503-504]`。

### 1.4 概念习题（§11.9 Exercises 1–4(a)）的核心辨析逻辑 `[p.504-505]`
- **Exercise 1 (a)–(i)**：系统覆盖 9 类删失机制，要求判断是否为独立删失并给出理由，涵盖随机行政差错 (a)、固定上限截断/行政结束 (b, g)、转院/主动退出/异地早产/外地求学带来的信息性删失 (c, d, e, f)，以及**无质量差异 vs 有质量差异的两座工厂对比 (h, i)**——后两者精准揭示了“无条件独立删失 vs 给定协变量后的条件独立删失”之分界 `[p.504-505]`。
- **Exercise 2–4(a)**：通过 $n=4$ 的手机换新研究（2 年研究期）训练精确区分 $t_i, c_i, y_i, \delta_i$ 与构建 $K, d_k, r_k, q_k$，并开启 Exercise 4 对 Table 11.4 / Figure 11.9 生存曲线的定量解读 `[p.505]`。

---

## 2. 数学公式、符号定义与成立前提/假设

本块以 Python 实验实现与概念习题为主，核心数学公式集中在 §11.8.3 仿真数据生成机制以及 `lifelines` 检验统计量关系中：

### 2.1 呼叫中心仿真的 Cox 生存生成模型 `[p.501-502]`
- **线性预测子（linear predictor）**：
  $$\eta_i = x_i^T \beta_{\text{true}} = 0.04 \cdot \text{Operators}_i - 0.3 \cdot \mathbb{I}(\text{Center}_i=\text{B}) + 0 \cdot \mathbb{I}(\text{Center}_i=\text{C}) + 0.2 \cdot \mathbb{I}(\text{Time}_i=\text{Even.}) - 0.2 \cdot \mathbb{I}(\text{Time}_i=\text{Morn.})$$
- **基线风险函数与累计基线风险函数**：
  $$h_0(t) = 10^{-5} t, \qquad H_0(t) = \int_0^t h_0(u)\,du = \frac{1}{2} \times 10^{-5} t^2$$
  （可见这是一个风险随等待时间线性递增的 Weibull/Rayleigh 型基线风险。）
- **生存函数与累计风险关系（`sim_time()` 底层原理）**：
  $$S(t \mid x_i) = \exp\big(-H(t \mid x_i)\big) = \exp\big(-H_0(t)\exp(\eta_i)\big)$$
  - 系数解释：每增加 1 名接线员，接听“风险”倍增 $e^{0.04} \approx 1.041$ 倍（等待更短）；Center B 的接听风险为基线 Center A 的 $e^{-0.3} \approx 0.74$ 倍（等待更长）`[p.501]`。
- **删失生成前提**：`Failed` 独立抽自 $\text{Bernoulli}(0.9)$，与等待时间及协变量独立，严格满足独立删失假设（除 1000 秒截断的微小边界效应外）`[p.502]`。

### 2.2 检验统计量与 `lifelines` 编码规则 `[p.496-498, p.501]`
- **两样本 Log-Rank 卡方形式**：`logrank_test()` 报告 $\chi^2_1$ 统计量（等于 §11.4 统计量 $W$ 的平方：$W^2 = 1.2^2 = 1.44$，自由度 $df=1$）`[p.497]`。
- **多样本 Log-Rank 检验**：`multivariate_logrank_test()` 对 $G$ 组生存曲线的原假设给出自由度为 $G-1$ 的卡方统计量（3 个中心或 3 个时段对应 $df = 2$）`[p.502-503]`。
- **`ModelSpec` 编码前提**：必须显式设 `intercept=False`（因 Cox 模型无截距）；对分类变量默认按字母顺序排列水平并丢弃第一个水平作为基线（如 `BrainCancer` 中 `HG glioma` 排在 `LG glioma`、`Meningioma`、`Other` 之前成为基线；`Call Center` 中 `After.` 排在 `Even.`、`Morn.` 之前成为基线）`[p.497-498, p.501]`。

### 2.3 习题 2–3 的标准符号核算（基于 §11.1 & §11.3 定义）`[p.505]`
- 手机换新研究（$n=4$，研究期 2 年）：
  - $i=1$：1.2 年换新 $\Rightarrow$ 未删失，$t_1=1.2, y_1=1.2, \delta_1=1$；
  - $i=2$：2 年期满未换新 $\Rightarrow$ 删失，$c_2=2.0, y_2=2.0, \delta_2=0$（$t_2 > 2$ 未知）；
  - $i=3$：1.5 年失访且未换新 $\Rightarrow$ 删失，$c_3=1.5, y_3=1.5, \delta_3=0$（$t_3 > 1.5$ 未知）；
  - $i=4$：0.2 年换新 $\Rightarrow$ 未删失，$t_4=0.2, y_4=0.2, \delta_4=1$。
- 由此 Exercise 3 的唯一事件数与风险集为：$K = 2$；$d_1 = 0.2, r_1 = 4, q_1 = 1$；$d_2 = 1.2, r_2 = 3, q_2 = 1$（$i=3$ 在 1.5 年删失、$i=2$ 在 2.0 年删失，均晚于 $d_2=1.2$）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

| 实验 / 习题条目 | 关键输出与精确数值 | 原文位置 |
| :--- | :--- | :--- |
| **`BrainCancer` 频数分布 (`Out[5]-[6]`)** | `diagnosis`（共 87 例非缺失，缺 1 例）：`Meningioma` **42**、`HG glioma` **22**、`Other` **14**、`LG glioma` **9**；`status`：`0`（删失）**53**、`1`（死亡）**35**。 | `[p.496]` |
| **`BrainCancer` 性别检验 (`Out[9]-[11]`)** | `logrank_test`：$\chi^2_1 = \mathbf{1.44}$, $p = \mathbf{0.23}$, $-\log_2(p) = 2.12$。单变量 Cox：`sex[Male]` coef = `0.407667`, SE = `0.342004`, $p = 0.233263$；`log_likelihood_ratio_test`：$\chi^2_1 = \mathbf{1.44}$, $p = \mathbf{0.23}$。 | `[p.497]` |
| **`BrainCancer` 全变量 Cox (`Out[12]`)** | 删去 1 条缺失值（$n=87$），基线为 `HG glioma`：<br>• `sex[Male]`: `0.183748` (SE `0.360358`, p `0.610119`)<br>• `diagnosis[LG glioma]`: `-1.239541` (SE `0.579557`, p `0.032454`)<br>• `diagnosis[Meningioma]`: `-2.154566` (SE `0.450524`, p `0.000002`, 即 HG glioma 为其 $e^{2.15}=8.62$ 倍)<br>• `diagnosis[Other]`: `-1.268870` (SE `0.617672`, p `0.039949`)<br>• `loc[Supratentorial]`: `0.441195` (p `0.530664`)；`ki`: `-0.054955` (p `0.002693`)；`gtv`: `0.034293` (p `0.124660`)；`stereo[SRT]`: `0.177778` (p `0.767597`)。 | `[p.498]` |
| **`BrainCancer` 预测生存矩阵 (`Out[14], [16]`)** | 代表性协变量取值：`sex=Female`, `loc=Supratentorial`, `ki=80.920`, `gtv=8.687`, `stereo=SRT`。输出 **85 行 × 4 列**：在 $t=0.070$ 月时四类生存率分别为 `0.998 / 0.982 / 0.995 / 0.995`；至 $t=67.380$–`82.560` 月时稳定于 `Meningioma=0.689`, `HG glioma=0.040`, `LG glioma=0.394`, `Other=0.405`。 | `[p.499]` |
| **`Publication` Lab Cox 输出 (`Out[19]-[20]`)** | 单变量 `posres`：`0.148076` (SE `0.161625`, $p=0.359578$)。剔除 `mech` 后的多变量模型：`posres` `0.570774` ($p=1.18\times 10^{-3}$)、`multi` `-0.040863` ($p=0.871$)、`clinend` `0.546180` ($p=0.0371$)、`sampsize` `0.000005` ($p=0.751$)、`budget` `0.004386` ($p=0.0751$)、`impact` `0.058318` ($p=2.43\times 10^{-18}$)。 | `[p.500]` |
| **呼叫中心仿真结果 (`In[21]-Out[35]`)** | 种子 `default_rng(10)`, $N=2,000$，实测 `Failed.mean() = 0.8985`。<br>• `Center`：`multivariate_logrank_test` $\chi^2_2 = 20.30$ ($p<0.005$)，Cox LRT $= 20.58$ ($p<0.005$)。<br>• `Time`：`multivariate_logrank_test` $\chi^2_2 = 49.90$ ($p<0.005$)，Cox LRT $= 48.12$ ($p<0.005$)。<br>• 全变量 Cox 估计 vs 真实值：`Operators` `0.043934` ($p=5.14\times 10^{-9}$) vs `0.04`；`Center[B]` `-0.236059` ($p=4.86\times 10^{-5}$) vs `-0.3`；`Center[C]` `0.012231` ($p=0.832$) vs `0`；`Time[Even.]` `0.268845` ($p=3.29\times 10^{-6}$) vs `0.2`；`Time[Morn.]` `-0.148215` ($p=9.73\times 10^{-3}$) vs `-0.2`。 | `[p.500-504]` |
| **Exercises 1–4(a)** | 9 个删失独立性判断案例 (a)–(i)；4 人手机换新时间（1.2年、>2年、1.5年失访、0.2年）；Figure 11.9 / Table 11.4 50 天生存概率提问。 | `[p.504-505]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **`status` 编码反转陷阱与 `KaplanMeierFitter` 默认置信水平** `[p.496]`：
   - 切勿想当然认为 `1` 一定是死亡/事件，必须先核对数据字典与频数表；一旦 0/1 编码反了，整条 KM 曲线与所有 Cox 系数符号都会彻底错误。
   - `lifelines` 的 `km.plot()` 默认绘制的是 **90% 逐点置信区间**（而非常见的 95%），需要 95% 区间时必须手动设置 `alpha=0.05`（原文说明 `alpha` 为 $1 - \text{期望置信水平}$）。
2. **基线水平（reference level）随软件字母排序改变的解读陷阱** `[p.498, p.501]`：
   - 对比前一块 Table 11.2（以 `Meningioma` 为基线，`HG glioma` 系数 `+2.15`）与本块 `Out[12]`（`ModelSpec` 默认按字母排序丢弃第一类，以 `HG glioma` 为基线，`Meningioma` 系数 `-2.15`），虽然数学模型完全等价，但系数符号、标准误和每个哑变量的 $p$ 值都相对于基线而变（例如 `LG glioma` 相对 `Meningioma` 的 $p=0.15$ 不显著，但相对 `HG glioma` 的 $p=0.032$ 显著！）。务必像 `In[23]` 那样先打印设计矩阵 `X[:5]` 确认编码基线 `[p.501]`。
3. **遗忘 `intercept=False` 导致 Cox 模型奇异或报错** `[p.497]`：
   - Cox 比例风险模型中截距不可识别（已被 $h_0(t)$ 吸收），在 `ModelSpec` 构造特征矩阵时必须传入 `intercept=False`。
4. **缺失值静默问题与高基数分类变量剔除** `[p.498, p.500]`：
   - `BrainCancer` 有 1 行 `diagnosis` 缺失，需显式 `.dropna()` 才能完整拟合全变量模型；
   - `Publication` 实验（`In[20]`）主动 `drop('mech')`，与前一块 Table 11.3 对比可发现：剔除极度稀疏且不显著的 14 水平 `mech` 后，其余变量估计更稳健（`clinend` 的 $p$ 值从 `0.06` 变为 `0.037`）。
5. **呼叫中心仿真代码的细微近似边界** `[p.502]`：
   - 代码中先将模拟等待时间 `W` 用 `np.clip(W, 0, 1000)` 截断在 1000 秒，随后又独立以 90% 概率赋予 `Failed = 1`。严格来说，若超过 1000 秒的样本被硬截断到 1000 秒却仍标为 `Failed = 1`，会在 $t=1000$ 处造成轻微人为事件堆积（点质量）；好在 $H_0(1000) = 5$ 使绝大多数呼叫远早于 1000 秒结束，因此 Cox 仍能较好恢复真实系数。
6. **Exercise 1 (a)–(i) 中的独立删失边界与条件独立区分** `[p.504-505]`：
   - **真正独立删失**：(a) 电话号码以“2”开头被误删（与复发时间无关）；(b) 超过 99 岁格式丢失（固定常数删失点 $C=99$ 独立于 $T$）；(g) 满 5 年未复发记为治愈并在 5 年处行政删失（$C=5$ 为固定常数）；(h) 两厂质量完全相同，仅开厂年限不同（删失时间 $C \in \{2,5\}$ 独立于寿命 $T$）。
   - **典型信息性（非独立）删失反例**：(c) 重症患者转院失访（病情重 $\Rightarrow$ $T$ 小且更早删失）；(d) 更快找到工作的人懒得回访（失业时长 $T$ 短者更易删失）；(e) 早产孕妇更易在非常规医院分娩而删失（孕期 $T$ 短者更易删失）；(f) 外地读大学者更易失访且更易读研（受教育年限 $T$ 长者更易删失）。
   - **极易混淆的微妙边界——(i)**：两座工厂开厂时间不同（决定删失上限 $C$），且先开的工厂质量更高（决定寿命分布 $T$）。**如果不把“工厂”纳入模型（无条件分析），删失机制是非独立的**（因为高删失上限伴随更长寿命）；但**若以工厂作为协变量进行条件建模，则给定工厂后删失变为条件独立**！

---

## 5. 原文位置锚点索引

- `[p.496]`（书页 490）：`BrainCancer` 类别与 `status` 计数（`Out[5]-[6]`）、0/1 编码核查警示、`KaplanMeierFitter` 拟合与默认 90% 置信区间（`In[7]`）、按性别分层 KM 绘图与字符串插值（`In[8]`）。
- `[p.497]`（书页 491）：`logrank_test` 实测输出（$\chi^2=1.44, p=0.23$，`In/Out[9]`）、`CoxPHFitter` 单变量 `sex` 拟合与 `intercept=False` 要点（`In/Out[10]`）、`log_likelihood_ratio_test()` 输出（`In/Out[11]`）。
- `[p.498]`（书页 492）：删除缺失值后拟合全特征 Cox 模型（`In/Out[12]`）、`HG glioma` 为基线的风险比解读（$e^{2.15}=8.62$）、构造代表性特征向量 `representative()`（`In[13]-[14]`）。
- `[p.499]`（书页 493）：`modal_df` 展示与 `predict_survival_function()` 预测矩阵（`Out[14], In[15]-Out[16], In[17]`）；§11.8.2 `Publication` 分层 KM 绘图（`In[18]`）。
- `[p.500]`（书页 494）：`Publication` 单变量与剔除 `mech` 后的多变量 Cox 拟合（`In/Out[19]-[20]`）；§11.8.3 Call Center 仿真场景设定与协变量抽样（`In[21]`）。
- `[p.501]`（书页 495）：`ModelSpec` 构造与设计矩阵编码检查（`In[22]-Out[23]`）、设定 `true_beta` 与风险函数/累计风险函数（`In[24]-[25]`）、`sim_time()` 原理与系数风险比解读。
- `[p.502]`（书页 496）：调用 `sim_time()` 并截断至 1000 秒、独立生成 90% 事件率（`In[26]-Out[28]`）、按 `Center` 和 `Time` 绘制 KM 曲线（`In[29]-[30]`）、调用 `multivariate_logrank_test()`（`In[31]`）。
- `[p.503]`（书页 497）：`Center` 与 `Time` 的多组 Log-Rank 检验输出（`Out[31]-[32]`）及其与单因子 Cox LRT（`In/Out[33]-[34]`）的一致性验证。
- `[p.504]`（书页 498）：全变量 Cox 模型精确恢复仿真真实参数（`In/Out[35]`）；§11.9 Conceptual Exercises 1(a)–(e)。
- `[p.505]`（书页 499）：Exercises 1(f)–(i)、Exercise 2（4 人手机换新符号辨析）、Exercise 3（$K, d_k, r_k, q_k$）、Exercise 4(a)（Figure 11.9 / Table 11.4 开头）。
