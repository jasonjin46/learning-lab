# `quant-intuition` 完整资料投放处

把你手头关于量化交易、统计防坑、仓位管理、风控与加密永续合约的**完整书籍（PDF / EPUB）**或**完整研报/论文（PDF / MD / TXT）**直接丢到这个文件夹里即可。

## 放书后怎么运作？
运行 `uv run scripts/ingest_source.py quant-intuition` 后，系统会自动把这里的每一本书和每一份报告**按页/按章完整拆块**，生成 100% 通读台账（`digests/quant-intuition/reading_ledger.json`）。AI 必须逐块读完并写出精读笔记、通过 `verify_coverage.py` 校验，绝不会只看目录和摘要就瞎编。

---

## 推荐可自行放入的经典原著（若你手头有电子版，直接放进来效果最佳）
1. **Marcos López de Prado** — *Advances in Financial Machine Learning*（金融机器学习与防过拟合、Walk-Forward、回测过拟合概率 / DSR 必读圣经）
2. **Robert Carver** — *Systematic Trading*（把波动率目标、仓位规模、多策略分散与风控讲得最通透的实战书）
3. **Ernest P. Chan** — *Quantitative Trading* 或 *Algorithmic Trading*（均值回归 vs 动量趋势、回测陷阱实战经典）
4. **Howard Bandy** 或 **Ralph Vince** — 仓位管理 / 凯利准则 / 回撤风险相关经典著作
5. **你自己的实战参考文档**（可选）：如果你想让课程案例直接对应你正在实践的永续合约规则，也可以把相关笔记复制一份放到这里（绝不影响原项目）。

---

## 如果你现在手头没有现成电子书，也完全没关系！
开跑提示词里已经配置了**「公开完整权威文献」保底方案**：AI 会先从合法公开渠道把整篇完整学术论文（如 arXiv 完整 PDF：*The Deflated Sharpe Ratio*、*The Probability of Backtest Overfitting*、*Pseudo-Mathematics and Financial Charlatanism*、凯利准则经典论文等）以及 **Binance 合约官方完整规则文档**（强平、标记价格、资金费率、维持保证金档位）完整下载落盘到本目录，再严格执行 100% 逐块通读，同样不以偏概全。
