# Official CEX USDT Perpetual Futures Specification (Bybit Official Help Center)

> Retrieved verbatim from Bybit official Help Center specification articles (USDT Perpetual Contracts: Mark Price, Funding Fee Calculation, Risk Limit / Maintenance Margin Tiers, and Liquidation Price / Process). Binance.com returned HTTP 503 under the local network proxy; these official USDT-M linear perpetual exchange specifications cover the identical industry-standard CEX perpetual mechanics and exact formulas.


---
## funding_fee
<!-- SOURCE URL: https://www.bybit.com/en/help-center/article/Funding-Fee-Calculation -->

This article explains how funding fees work on Bybit, including how they are calculated, charged, and displayed, as well as how to view your records and manage notifications.
What Is Funding Fee
When Is Funding Fee Charged
How Is Funding Fee Deducted
How Is Funding Fee Calculated
USDT Perpetual Contracts
USDC Perpetual Contracts
Inverse Perpetual Contracts
How to View Your Funding Fee Records
How to Subscribe to and Manage Funding Fee Reminders
How to Subscribe to Funding Fee Limit Notifications
What Is Funding Fee
Funding is a mechanism designed to keep the price of Bybit Perpetual Contracts closely aligned with the global spot price. It works similarly to the cost of holding a leveraged position, comparable to interest in Spot Margin Trading.
Funding fees are exchanged directly between long and short position holders at each funding time. Traders will only pay or receive funding fees if they hold positions at that time.
During periods of high market volatility, Bybit may adjust funding rate limits to help stabilize the price of Perpetual Contracts.
When Is Funding Fee Charged
Each trading pair may have different funding intervals and funding rate limits.
For example, if a contract uses an 8-hour funding interval, funding will occur at:
12AM UTC
8AM UTC
4PM UTC
When the funding rate is positive, long position holders pay short position holders. When the funding rate is negative, short position holders pay long position holders.
Traders will only pay or receive funding fees if they hold positions at the funding time. If a position is fully closed before the funding time, no funding fee will be charged or received.
If a Perpetual Contract's funding rate reaches its preset upper or lower limit during settlement, the system will automatically switch the settlement frequency to once per hour to better reflect market conditions in real time. Future funding rate limits and settlement frequencies may be adjusted dynamically without separate announcements.
To view the current funding interval or funding rate limits, please visit
here
.
How Is Funding Fee Deducted
The funding fee is deducted from the trader's available balance. If the available balance is insufficient:
The funding fee will be deducted from the position's initial margin.
The
liquidation price will move closer to the mark price
, and liquidation risk may increase (applicable to Isolated Margin mode only).
Traders are advised to maintain a sufficient available balance to reduce liquidation risk.
Note:
Due to the complexity of funding fee settlement, the system may take a few seconds to complete all funding fee exchanges between buyers and sellers on the platform. As a result, opening or closing a position within 5 seconds before or after the funding time does not guarantee whether the position will be included in that funding cycle. Bybit does not provide reimbursements in such cases, as the counterparty to the trade would have also paid or received the corresponding funding fees.
How Is Funding Fee Calculated
The funding rate consists of two components: the Interest Rate (I) and the Average Premium Index (P). The resulting funding rate is then applied to the position value to determine the funding fee payable or receivable at the funding time.
For a detailed explanation of how the funding rate is calculated, refer to
Introduction to Funding Rate
.
USDT Perpetual Contracts
Using the example shown in the screenshot above, long position holders will pay a funding fee of 0.01% to short position holders.
The funding fee is calculated as follows:
Funding fee = Position value
×
Funding rate
Position value = Contract quantity
×
Mark price
Example
Trader A holds a long position of 10 BTC contracts. At the funding time, the mark price is 8,000 USDT, and the current funding rate is 0.01%.
First, calculate the position value:
Position value = 10
×
8
,
000 USDT = 80,000 USDT
Next, calculate the funding fee:
Funding fee = 80,000 USDT
×
0.01% = 8 USDT
Since the funding rate is positive (0.01%), long position holders pay short position holders. Therefore, Trader A will pay a funding fee of 8 USDT, while a short position holder with the same contract quantity will receive 8 USDT.
USDC Perpetual Contracts
Using the example shown in the screenshot above, long position holders who hold positions at the funding time will pay a funding fee of 0.01% to short position holders.
The funding fee is calculated as follows:
Funding fee = Position value × Funding rate
Position value = Contract quantity × Mark price
Example
Trader A holds a long position of 10 BTC contracts. At the funding time, the mark price is 50,000
USDC,
and the current funding rate is 0.01%.
First, calculate the position value:
Position value = 10 × 50,000
USDC
= 500,000 USDC
Next, calculate the funding fee:
Funding fee = 500,000 USDC × 0.01% = 50 USDC
Since the funding rate is positive (0.01%), long position holders pay short position holders. Therefore, Trader A will pay a funding fee of 50 USDC, while a short position holder with the same contract quantity will receive 50 USDC.
Inverse Perpetual Contracts
Using the example shown in the screenshot above, in approximately 8 hours, long position holders will pay a funding fee of 0.01% to short position holders.
The funding fee is calculated as follows:
Funding fee = Position value
×
Funding rate
Position value = Contract quantity
÷
Mark price
Example
Trader A holds a long position of 10,000 BTCUSD contracts. At the funding time, the mark price is 8,000 USD, and the current funding rate is 0.01%.
First, calculate the position value:
Position value = 10,000
÷
8,000 = 1.25 BTC
Next, calculate the funding fee:
Funding fee = 1.25 BTC × 0.01% = 0.000125 BTC
Since the funding rate is positive (0.01%), long position holders pay short position holders. Therefore, Trader A will pay a funding fee of 0.000125 BTC, while a short position holder with the same contract quantity will receive 0.000125 BTC.
How to View Your Funding Fee Records
You can view your funding fee records in the
Trade History
and
Transaction Log
of your Unified Trading Account (UTA).
Via Trade History
From the
Orders
dropdown menu in the top navigation bar, select
Unified Trading Order → Futures → Trade History
. Then, set the Filled Type column to
Funding
to view the funding fee rates and trading fees.
Please note that when the fee rate and fee are positive, it means you paid the funding fee
. When both are negative, it means you received the funding fee.
Example:
Assume Trader A holds both long and short BTCUSDT positions. The funding fee records shown in
Trade History
will appear as follows:
1. Mar 18, 2026, 8AM UTC (funding rate: 0.0010%)
－
A positive fee rate
(same direction as the funding rate) is shown for the
long position
, indicating that the trader
paid funding fees
.
－
A negative fee rate
(opposite direction to the funding rate) is shown for the
short position
, indicating that the trader
received funding fees
.
2. Mar 17, 2026, 5PM UTC (funding rate: -0.0038%)
－
A negative fee rate
(same direction as the funding rate) is shown for the
long position
, indicating that the trader
received funding fees
.
－
A positive fee rate
(opposite direction to the funding rate) is shown for the
short position
, indicating that the trader
paid funding fees
.
Please refer to the screenshot below for illustration.
Via Transaction Log
Navigate to the
UTA Transaction Log
and set the transaction type to
Funding Rate Settlement
. In the
Funding
column, you can view the funding fee paid or received at each funding cycle.
How to Subscribe to and Manage Funding Fee Reminders
You can enable the
Funding Fee Reminder
to receive a push notification of the predicted funding rate 30 minutes before the funding time. Currently, this feature is only available on the Bybit App.
To subscribe to the reminder:
Step 1:
Go to
Trade
and tap the notification icon (bell) in the top right corner.
Step 2:
On the
Strategy Alert
page, select
Funding Fee Reminder
. Choose the trading pair you would like to subscribe to, then tap
Subscribe
to complete the setup.
To manage your subscriptions:
Go to
All Alerts
in the top-right corner of the
Strategy Alert
page. Tap the trading pair to view or manage your subscribed reminders.
How to Subscribe to Funding Fee Limit Notifications
To receive a notification when the funding rate moves outside your specified range or reaches your defined upper or lower limit, follow the steps below.
Go to the trading page for your desired trading pair and click the
Funding Rate
section above the trading chart.
A pop-up window will appear with detailed funding rate information. From there, you can enable push notifications and set your preferred funding rate notification range.


---
## risk_limit
<!-- SOURCE URL: https://www.bybit.com/en/help-center/article/Risk-Limit-USDT-Contract -->

Introduction to Risk Limit
How to View Risk Limit Information
How Automatic Adjustment of Risk Limit Works
Calculation for Risk Limit’s Effective Position Value
Platform Rules on Risk Parameter Adjustment
Introduction to Risk Limit
The concept of dynamic leverage plays a crucial role in Bybit's Risk Limit system. This means that as traders hold larger contract values, the maximum allowable leverage decreases. In simpler terms, the initial margin requirement gradually increases by a fixed percentage as the contract value rises to a specific level. Each trading pair has its own maintenance margin base rate, and margin requirements adapt in response to changes in the risk limit.
The risk limit is a vital risk management tool designed to curb traders' exposure to risks. In highly volatile markets, substantial positions with high leverage can lead to significant contract losses once liquidated. Contract losses occur when a position is liquidated below the bankruptcy price. If the insurance fund cannot fully cover these losses, it triggers the Auto Deleveraging (ADL) system. Large positions with high leverage increase the risk of ADL for other traders on the exchange. To mitigate the risk of triggering ADL, Bybit imposes risk limits on all trading accounts based on their total contract value.
As the position value increases, the system will automatically adjust the user's risk limit based on both the position value and the active order value. Consequently, the requirements for maintenance margin and initial margin will also change accordingly. In cases where users have no active orders or positions, the risk limit will default to the lowest tier.
For traders with higher risk limits, Bybit employs a laddered liquidation process in the event of liquidation. It automatically reduces the maintenance margin level, striving to lower the risk limit levels to the minimum possible level. This approach prevents an immediate full liquidation of the trader's position.
For more comprehensive information on the Liquidation process, please refer to
Trading Rules: Liquidation Process (Unified Trading Account)
.
How to View Risk Limit Information
To view the Risk Limit information for all trading pairs, you can click on the
Derivatives Info → Derivatives Trading Rules → Margin Data
or visit
this page
.
Select the trading pair you would like to view, and you can see the complete Risk Limit information.
Please note that the risk limit information only applies to the Isolated and Cross Margin Mode. Under the Portfolio Margin in the Unified Trading Account, traders are not able to adjust or view the risk limit, as the risk in the Portfolio Margin is calculated based on the overall portfolio in the Unified Trading Account.
How Automatic Adjustment of Risk Limit Works
Your chosen leverage determines the maximum allowable position value that can be opened. The automatic adjustment of risk limit tiers doesn't alter your leverage directly. Instead, it dynamically increases or decreases the risk limit tiers within the allowable range of the maximum position value. This adjustment is based on each of your open active orders and positions, ensuring your position consistently aligns with the most suitable risk limit tier while maintaining the security of your account.
Note:
The system will conduct a trial calculation before automatically adjusting the risk limit tier to ensure that immediate liquidation will not be triggered. If the immediate liquidation occurs due to the adjustment of the risk limit tier, the risk limit tier will remain unchanged.
Example
Let’s consider Bob, who sets the leverage for the BTCUSDT contract to 90x. According to the risk limit tier table, the maximum allowable position value for 90x leverage is 2.6 million.
Suppose Bob currently holds a long position in BTCUSDT contracts with a value of 1 million. Now, Bob has placed an additional long order for 1 million in BTCUSDT contracts, the risk limit tier will move from the first tier to the second tier.
However, if Bob attempts to place another long order for 1 million in BTCUSDT contracts, the system will block the order. This happens because the total value of 3 million in positions and active orders exceeds the 90x maximum allowable position value of 2.6 million. If Bob intends to open a position exceeding 2.6 million, he must manually reduce the leverage to a maximum of 80x. This adjustment will raise the maximum allowable position value to 3.2 million.
Calculation for Risk Limit’s Effective Position Value
For One-way position mode:
Effective Position Value
= Max (Long Open Position Value + Long Order Value, Short Open Position Value + Short Order Value)
Examples
If Bob holds 1 BTC of BTCUSDT long position with a position value of $40,000 and simultaneously has a 0.5 BTC long order with an order value of $15,000, the risk limit value is calculated as Max (40,000 + 15,000 , 0 + 0) = $55,000.
If Bob holds 1 BTC of BTCUSDT long position with a position value of $40,000, along with a 0.5 BTC long order with an order value of $15,000 and 3 BTC short order with an order value of $150,000, the risk limit value is calculated as Max (40,000 + 15,000 , 0 + 150,000) = $150,000.
For Hedge (Two-way) position mode:
Effective Position Value
= Max (Long Open Position Value + Long Open Order Value, Short Open Position Value + Short Open Order Value)
Examples
If Bob holds a 1 BTC of BTCUSDT long position with a position value of $40,000 and simultaneously has a 0.5 BTC long order with an order value of $15,000 and a 1 BTC close long order with an order value of $50,000 in BTCUSDT contracts, the risk limit value is calculated as max (40,000 + 15,000 , 0 + 0) = $55,000.
If Bob holds a 1 BTC long position with a position value of $40,000 and a 1 BTC short position with a position value of $50,000 in BTCUSDT contracts, simultaneously has a 0.5 BTC with an order value of $15,000 long open order, a 1 BTC with an order value of $60,000 short open order in BTCUSDT contracts, the risk limit value is calculated as max (40,000 + 15,000 , 50,000 + 60,000) = $110,000.
Notes:
USDT and USDC contracts:
Position Value = Contract Size x Mark Price
Order Value = Contract Size x Mark Price
Inverse contracts:
Position Value = Contract Size ÷ Mark Price
Order Value = Contract Size ÷ Mark Price
Reduce Only
orders and
Close on Trigger
orders are excluded from the effective position value calculation for risk limit purposes.
In both One-Way and Hedge (Two-Way) Position modes, once the effective position value on either side reaches the risk limit cap, the system will only accept
Reduce Only
and
Close on Trigger
orders. Any order that may increase the position value will be rejected.
Since the mark price can keep changing, the position value will also change accordingly. As a result, your risk limit tier adjusts in real time, which in turn affects the required maintenance margin rate (MMR). For example, if the mark price increases and causes your position value to rise, your risk limit tier may move from Tier 2 to Tier 3, resulting in a higher MMR requirement and increased account risk.
Platform Rules on Risk Parameter Adjustment
Bybit conducts routine assessments of market liquidity. In the event of significant changes in market conditions, the Risk Limit may undergo adjustments, and the specific risk parameters below will be affected:
Initial Margin rate (IMR)
Maintenance Margin rate (MMR)
Maximum Leverage Allowed
Position Limit
Bybit's email notifications are triggered only for large-scale adjustments and are not sent for risk limit adjustments. During the adjustment, the system will perform a trial calculation of your account’s risk. If the post-adjustment risk is deemed to be low (Account MMR < 75%), the system will implement the new adjustment to your account. As a result, the margin requirements for your position may change.
If the system deems that the post-adjustment risk is higher, the new risk parameters will fail to apply to your account immediately. In this case, a 10-day buffer period will be given, during which you will only be allowed to place orders with a Reduce-only nature or cancel orders for the specific trading pair in question. You won’t be able to place new markets or limit orders that would increase your position size (conditional orders remain unaffected) until you add more margin to your account or position to accommodate the new risk limit tier. Any existing orders will be retained.
When the 10-day buffer period ends, the system will automatically apply the new risk parameters to the trading pair, allowing you to open positions again. However, please be aware that your position may be exposed to liquidation risk after the adjustment. Therefore,
you are advised to manage your position or account risk by transferring additional funds to align with the new risk parameters within the 10-day buffer period, reducing any potential liquidation risk.
If you have already taken the above measures, you can try to click on the
Lift Restriction
to remove restrictions.
Notes:
When your risk parameters are adjusted, it may affect your trading strategies executed via trading tools such as Trading Bot, TWAP, Webhook Signal Trading, and others. New orders will not be placed if you have insufficient margin. You can deposit or transfer more funds to your Unified Trading Account or reset your strategies.
If you have no position or active orders, and the existing leverage used is higher than the newly adjusted maximum leverage allowed, you may encounter an error message restricting you from placing an order. Please manually adjust the leverage to align with the adjusted maximum leverage allowed.
During the 10-day buffer period:
Any running strategies such as TWAP, Chase Order, Webhook or Iceberg Order will not be terminated but only reduce-only order will be placed. Any open orders will be rejected until the 10-day buffer period is due.
Existing perpetual positions held by the trading bot will not be closed, and no new orders will be placed. The bot will not be terminated. It is recommended to manually terminate the bot during the 10-day buffer period or add more investment to your bot to align with the new risk parameters when the 10-day buffer period ends.


---
## liq_process
<!-- SOURCE URL: https://www.bybit.com/en/help-center/article/UTA-Trading-Rules-Liquidation-Process -->

Overview
Liquidation Process
Liquidation Price Calculations
USDT Perpetual and Expiry Contracts
Inverse Perpetual and Expiry Contracts
USDC Perpetual Contracts
Overview
Bybit's Unified Trading Account (UTA) supports three margin modes: Isolated Margin, Cross Margin, and Portfolio Margin. Each mode has distinct liquidation processes that are important in managing your trading risk.
In the Isolated Margin mode, each position is managed independently, with its own allocated margin. Liquidation occurs when the Mark Price reaches the position's liquidation price.
The Isolated Margin mode supports both the One-Way mode and the Hedge mode. For more information on margin calculation methods, please refer to the
Margin Calculations Under Different Margin Modes
.
Read More
Differences Between the Margin Modes Under the Unified Trading Account
Liquidation Process
In the Isolated Margin mode, liquidation will be triggered when the
Mark Price
hits the position’s Liquidation Price. Liquidation of one position will not affect the other position.
When a position is at risk of liquidation, Bybit uses a laddered approach to reduce the required maintenance margin and avoid full liquidation. Here's how it works:
If the Risk Limit Tier is at the Lowest Tier:
1.
Cancel Active Orders:
The system cancels all orders that would increase the position size, freeing up margin to help save the position.
2.
Close Position:
If the position still doesn't meet the maintenance margin requirement, it will be liquidated and closed at the
bankruptcy price
.
If the Risk Limit Tier is Above the Lowest Tier:
1.
Cancel Active Orders:
The system cancels all orders that would increase the position size, freeing up margin while keeping the position intact.
2.
Partial Close:
The system will partially close the position by submitting a Immediate-Or-Cancelled (IOC) order of the difference between the current position value and the lower margin tier value.
3.
Close Position:
If the position still doesn't meet the maintenance margin requirement, it will be liquidated and closed at the bankruptcy price.
Important Note:
Liquidation is triggered by the Mark Price
, not the Last Traded Price (LTP). As a result, the liquidation price may not always be visible on the default candlestick chart, which displays the Last Traded Price by default.
To learn how to display the Mark Price on the chart and monitor your liquidation price more accurately, please refer to
this article
.
Liquidation Price Calculations
Below are liquidation price calculations for available Futures contracts under the Isolated Margin mode.
USDT Perpetual and Expiry Contracts
Formulas
For Buy/Long:
Liquidation Price (Long) = [(Entry Price × Position Size) − (Entry Price × Position Size ÷ Leverage) − (Extra Margin Added ÷ ( 1 − Taker Fee Rate)) − MM Deduction] ÷ [Position Size − (Position Size × MM Rate)]
For Sell/Short:
Liquidation Price (Short) = [(Entry Price × Position Size) + (Entry Price × Position Size ÷ Leverage) + (Extra Margin Added ÷ ( 1 + Taker Fee Rate)) + MM Deduction] ÷ [Position Size + (Position Size × MM Rate)]
Notes:
— The Maintenance Margin Rate (MMR) is based on the
risk limit
tier. For more details please refer to
Maintenance Margin (USDT Perpetual and Expiry Contracts)
.
— Minor differences from the actual liquidation price may arise due to the fees to close the position(s).
Example
Trader A initially placed a long entry of 1 BTC at 40,000 USDT with 50x leverage. Subsequently, he manually added 3,000 USDT more to his position margin. Assuming the maintenance margin rate is 0.5% and the taker fee rate is 0.0550%. The new Liquidation Price after the margin is added will be calculated as follows:
Position Value = 1 x 40,000 = 40,000 USDT
Fee to Close = 1 x 40,000 × (1
−
1
÷
50) × 0.055% = 21.56 USDT
Initial Margin = (40,000
÷
50) + 21.56 = 821.56 USDT
Maintenance Margin = (40,000 x 0.5%) − 0 + 21.56 = 221.56 USDT
Liquidation Price =
[(40,000 × 1) − (40,000 × 1 ÷ 50) − (3,000 ÷ ( 1 − 0.0550%)) − 0] ÷ [1 − (1 × 0.5%)] = 36,380.25 USDT
Inverse Perpetual and Expiry Contracts
Formulas
For Buy/Long:
Liquidation Price (Long) = [Position Size × (MM Rate + 1)] ÷ [(Position Size ÷ Entry Price) + (Position Size ÷ Entry Price ÷ Leverage) + (Extra Margin Added ÷ ( 1 + Taker Fee Rate)) + MM Deduction]
For Sell/Short:
Liquidation Price (Short) = [Position Size × (1 − MM Rate)] ÷ [(Position Size ÷ Entry Price) − (Position Size ÷ Entry Price ÷ Leverage) − (Extra Margin Added ÷ ( 1 − Taker Fee Rate)) − MM Deduction]
Notes:
— The Maintenance Margin Rate (MMR) is based on the
risk limit
tier. For more details please refer to
Maintenance Margin (Inverse Perpetual and Expiry Contracts)
.
— Minor differences from the actual liquidation price may arise due to the fees to close the position(s).
Example
Trader B has placed a BTCUSD short position of 30,000 USD with 10x leverage at a price of 60,000 USD. Assuming the taker fee rate is 0.0550% and the Maintenance Margin Rate (MMR) is 0.5% with no extra margin added:
Position Value = 30,000 ÷ 60,000 = 0.5 BTC
Fee to Close =
30,000
÷
60,000 × (1
−
1
÷
10) × 0.055% = 0.0002475 BTC
Initial Margin = (0.5 ÷ 10) +
0.0002475
= 0.0502475 BTC
Maintenance Margin = (0.5 x 0.5%) − 0 + 0.0002475 = 0.0027475 BTC
Liquidation Price (LP) = [30,000 × (1 − 0.5%)] ÷ [(30,000 ÷ 60,000) − (30,000 ÷ 60,000 ÷ 10) − (0 ÷ ( 1 − 0.055%)) − 0] = 66,333.33 USD
USDC Perpetual Contracts
Formulas
For Buy/Long:
Liquidation Price (Long) = [( Entry Price × Position Size) − ( Entry Price × Position Size ÷ Leverage) − (Extra Margin Added ÷ ( 1 − Taker Fee Rate)) − MM Deduction] ÷ [Position Size − (Position Size × MM Rate)]
For Sell/Short:
Liquidation Price (Short) = [( Entry Price × Position Size) + ( Entry Price × Position Size ÷ Leverage) + (Extra Margin Added ÷ ( 1 + Taker Fee Rate)) + MM Deduction] ÷ [Position Size + (Position Size × MM Rate)]
Notes:
— The Maintenance Margin Rate (MMR) is based on the
risk limit
tier. For more details please refer to
Maintenance Margin (USDC Perpetual Contracts)
.
— Minor differences from the actual liquidation price may arise due to the fees to close the position(s).
The liquidation price calculation for USDC Perpetual contracts under the
Unified Trading Account isolated margin mode
is similar to that of USDT Perpetual. However, please note that there is a
Session Settlement Mechanism
for USDC Perpetual contracts, in which the average entry price will be updated to the Mark Price at the time of settlement.
Following a session settlement, the average entry price will be updated. This new price will be used to recalculate both the fee to close and the maintenance margin. However, under the USDC Perpetual isolated margin mode, the initial margin displayed in the position tab will remain unchanged. Any difference between the old and new fee to close, as well as any session realized profit & loss (P&L), will be added to the initial margin.
Trader B has opened a 1 BTCUSDC short position with an entry price of 10,000 USDC and 10x leverage. Assuming the maintenance margin rate is 0.4% and the taker fee rate is 0.0550%. The liquidation price is calculated as follows:
Position Value = 1 x 10,000 = 10,000 USDC
Fee to Close = Position Value x (1 + 1
÷
Leverage) x Taker Fee Rate
= (1 x 10,000) x (1 + 1
÷
10) x 0.0550% = 6.05 USDC
Initial Margin = Position Value x (1
÷
Leverage) + Fee to Close
= (1 x 10,000) x (1
÷
10) + 6.05 = 1,006.05 USDC
Maintenance Margin = 10,000 x 0.4% + 6.05 = 46.05 USDC
Liquidation Price =
[(10,000 × 1) + (10,000 × 1 ÷ 10) + (0 ÷ ( 1 + 0.0550%)) + 0] ÷ [1 + (1 × 0.4%)] = 10,956.1753 USDC
At 4PM UTC settlement time, the mark price at settlement time is 9,900 USDC and the realized P&L for the current settlement cycle is 100 USDC [(10,000 USDC − 9,900 USDC) x 1].
During this time, the new average entry price will be updated to 9,900 USDC and used to calculate the new fee to close and maintenance margin. However, the initial margin needed is still calculated using the initial position entry price of 10,000 USDC.
The liquidation price as of 4PM UTC is calculated as follows:
Fee to Close = New Position Value x (1 + 1
÷
Leverage) x Taker Fee Rate
= (1 x 9,900) x (1 + 1
÷
10) x 0.0550% = 5.9895 USDC
Initial Margin = Initial Position Value x (1
÷
Leverage) + New Fee to Close
= 10,000 x (1
÷
10) + 5.9895 = 1,005.9895 USDC
Maintenance Margin = 9,900 x 0.4% + 5.9895 = 45.5895 USDC
Liquidation Price =
[(9,900 × 1) + (9,900 × 1 ÷ 10) + (100 ÷ ( 1 + 0.055%)) + 0] ÷ [1 + (1 × 0.4%)] = 10,946.16 USDC


---
## mark_price
<!-- SOURCE URL: https://www.bybit.com/en/help-center/article/Mark-Price-Calculation-Perpetual-Expiry-Contracts -->

Bybit uses the Dual-Price mechanism to prevent traders from falling victim to market manipulations.
Due to market manipulations, the market price on a futures exchange may deviate significantly from the Spot price, resulting in a mass liquidation of traders’ positions. In addition to costing traders large amounts of their hard-earned money, market manipulations also destroy the general public’s confidence in the entire crypto exchange industry. Bybit’s top priority is to provide a fair trading environment to all traders, which is why we employ a Dual-Price mechanism to prevent market manipulations.
Perpetual Contracts
Mark Price calculation for all Perpetual contracts
Mark Price calculation for Pre-Market Perpetual contracts
Expiry Contracts
Mark Price calculation for Expiry contracts
Last Traded Price
Perpetual Contracts
For perpetual contracts, the Mark Price refers to a global Spot price index plus a decaying funding basis rate. Mark Price can be considered to reflect the real-time Spot price on the major exchanges. Bybit uses Mark Price as a trigger for liquidation and to measure unrealized profit and loss, but this doesn’t affect a trader’s actual profit & loss. Only when the Mark Price reaches a trader’s liquidation price, the trader’s position will be liquidated.
Mark Price calculation for all Perpetual co
ntracts
(including TradFi Perpetual contracts)
Mark Price = Median (Price 1, Price 2, Last Traded Price)
Price 1 = Index Price × [1 + Last Funding Rate × (Time Until Funding /8)]
Price 2 = Index Price + Moving Average (2.5-minute Basis)
Moving Average (2.5-minute Basis) = Moving Average [(Bid1 + Ask1)/2 − Index Price], which measures every second in a 2.5-minute interval.
In the following scenarios, Bybit will adjust the criteria for selecting the mark price to be used for calculation:
If the index price of any Spot exchange is abnormal or data cannot be obtained, the mark price will be calculated based on the last traded price on the Bybit platform.
Due to factors such as index price distortion, there is insufficient data to calculate the
2.5
-minute moving average. In this scenario, the mark price will be calculated by Bybit's last traded price.
Notes:
— Bybit will use the optimal mark price to reduce the risk of traders' positions being liquidated in volatile markets.
— Bybit reserves the right to update the mark price selection criteria in real time according to market conditions without prior notice.
— To understand how to check the Mark Price from our chart, please visit the guide
here
.
Mark Price calculation for Pre-Market Perpetual contracts
The calculation method for the Mark Price of pre-market perpetual contracts can be divided into two scenarios:
During the call auction period, the mark price equals the estimated opening price.
During the continuous auction period, the mark price is calculated using the same method as standard perpetual contracts.
Expiry Contracts
However, unlike Perpetual Contracts that involve a funding mechanism, the calculation methodology for the Mark Price in Expiry Contracts differs. Specifically tailored to Expiry Contracts, the Mark Price is computed by referencing a global Spot
Index Price
in combination with the basis rate. In this article, we will show the Mark Price calculation for both Inverse and USDC Expiry contracts.
Mark Price calculation for All Expiry Contracts
The mark price for Expiry Contracts is determined using the following formula:
Mark Price = Index Price x (1 + Basis Rate)
However, there's a variation within the 30 minutes leading up to delivery:
Within 30 minutes of delivery, the mark price is set to the estimated delivery price.
Here's how the components are calculated:
1. Basis Rate = 2-min Moving Average of [(Mid-price of best ask and best bid price - Index Price) / Index Price]
2. Mid-price of best ask and best bid price = (Best Ask Price + Best Bid Price) / 2
Last Traded Price
The Last Traded Price is Bybit's current market price, which is always anchored to the Spot price using the funding mechanism. This is why the price on Bybit is unlikely to deviate significantly from the Spot market price.
In summary, the Dual-Price Mechanism minimizes the price discrepancy and ensures a fairer trading environment, as well as protecting traders from malicious liquidation.
Note:
In a fluctuating market, the Last Traded Price on Bybit may temporarily deviate from the Mark Price. This may cause an immediate unrealized profit or loss right after order execution. Kindly note that this is not a real profit or loss, but please be reminded to keep an eye on the distance between Liquidation Price and Mark Price.


---
## liq_calc_uta
<!-- SOURCE URL: https://www.bybit.com/en/help-center/article/FAQ-USDT-Perpetual-and-Expiry-Contracts -->

What is a USDT Perpetual Contract? How does it differ from an Inverse Perpetual Contract?
A USDT Perpetual Contract is a type of Futures Contract where USDT is used as the margin, and all profits and losses (P&L) are calculated and settled in USDT.
An Inverse Perpetual Contract, on the other hand, uses the underlying cryptocurrency (such as BTC or ETH) as margin. P&L is also calculated and settled in that cryptocurrency rather than in USDT.
Key differences:
USDT Perpetual
Inverse Perpetual
Margin asset
USDT (stablecoin)
(Example: Trade BTCUSDT using USDT)
Underlying cryptocurrency (e.g., BTC, ETH)
(Example: Trade BTCUSD using BTC)
P&L settlement
USDT
(Example: If you trade 1 BTC and the price moves by 100 USDT, your P&L = 100 USDT)
Underlying cryptocurrency (e.g., BTC, ETH)
(Example: If you trade 1 BTC and the price moves by $100, your P&L will be paid in BTC, not USDT.)
Risk exposure
Using
USDT
as margin reduces exposure to asset price volatility, making it easier to manage risk and positions.
Using the
underlying cryptocurrency
as margin creates dual exposure, where both the position value and the collateral fluctuate with price. This increases risk complexity but may also amplify potential returns.
How can I deposit USDT?
You can navigate to the
Assets
page and select
Deposit
, then choose
Crypto Deposit
→
USDT
.
Bybit supports USDT deposits via multiple supported networks (e.g., ERC20, TRC20). Please refer to the
deposit page
for the full list of supported networks, and ensure that the selected network matches the one used by the sending platform.
Deposit arrival time depends on network confirmations and may vary by network.
You can also use the
Convert
feature to exchange other cryptocurrencies (such as BTC or ETH) into USDT for trading. Alternatively, you can purchase USDT via P2P Trading, bank card payments, or other supported fiat channels.
For more details, please refer to the
deposit guide
.
Can all users trade USDT Perpetual and Expiry Contracts?
To trade USDT Perpetual and Expiry Contracts, users must meet the following requirements:
Complete at least
Standard Identity Verification
. Users from certain regions may be required to complete Advanced Identity Verification before accessing Derivatives trading.
Not be located in any
service-restricted countries or regions
where Derivatives trading is unavailable.
What is the maximum leverage supported by USDT Futures Contracts?
The maximum leverage varies depending on the specific USDT contract. It is also determined by the risk limit tier.
In general, the larger the position value, the lower the maximum leverage available. This helps manage overall risk exposure.
For more details, please refer to
Risk Limit (Perpetual and Expiry Contracts)
.
What is the risk limit?
Bybit's risk limit uses a
dynamic leverage model
, where the maximum leverage decreases as position size increases. In other words, the larger the position value, the lower the maximum leverage available. At the same time, the initial margin requirement increases accordingly.
Each trading pair has its own basic maintenance margin ratio, and margin requirements adjust based on the selected risk limit tier.
For more details, please refer to
Risk Limit (Perpetual and Expiry Contracts)
.
What margin modes are supported on Bybit?
Bybit's Unified Trading A
ccount (UTA) supports three margin modes:
Isolated Margin (IM)
Cross Margin (CM)
Portfolio Margin (PM)
By default, UTA is set to Cross Margin, but you can choose the margin mode that best suits your trading strategy.
Note
: Please carefully assess the associated risks before switching margin modes, as this may affect margin requirements and liquidation risk.
For more information, please refer to
Differences Between the Margin Modes Under the Unified Trading Account
.
Why did my margin mode switch fail?
Margin mode switching may fail for the following reasons:
You have open positions or active orders.
Your long and short positions use different leverage (Hedge mode).
Your available margin is insufficient.
Your account does not meet the requirements for Portfolio Margin.
What position modes are supported for USDT Perpetual and Expiry trading?
USDT Perpetual and Expiry Contracts support the following position modes:
One-Way mode:
You can hold only one position per contract (either long or short). Opening an opposite position will reduce or close the existing position.
Hedge mode:
You can hold both long and short positions simultaneously.
What are the minimum and maximum order quantities for different trading pairs?
You can check the minimum and maximum order quantities for each trading pair on the
Contract Details
page.
If you wish to open a position larger than the maximum order quantity per order, you can do so by placing multiple orders.
What are the fees involved when trading Bybit Perpetual and Expiry Contracts?
When trading Bybit Perpetual and Expiry Contracts, the following fees may apply:
1.
Trading fees
Trading fees apply to both Perpetual and Expiry Contracts. Taking non-VIP users as an example:
Taker fee:
0.055%
Maker fee:
0.02%
2.
Funding fees
(Perpetual Contracts only)
Perpetual Contracts are subject to funding fees, which are exchanged between long and short positions at scheduled funding intervals.
3. Settlement fees (Expiry Contracts only)
Expiry Contracts are subject to a
0.05% settlement fee
when positions are automatically settled by the system on the settlement date.
For more details, please refer to
Futures Contracts: Fees Explained
.
Notes
:
－ If borrowing occurs during trading, interest will accrue on the outstanding amount based on the applicable hourly interest rate.
－ If repayment is made using a different asset, asset conversion may be required, and a conversion fee may apply based on the applicable fee rates.
What order types are supported?
USDT Perpetual and Expiry Contracts support multiple order types, including:
Market order
– Executes immediately at the best available price
Limit order
– Executes at a specified price or better
Conditional order
– Triggered when a predefined trigger price is reached
TP/SL order
– Helps manage risk by setting a profit or loss target
Trailing Stop
– Automatically adjusts the stop price based on market movements
For more details, please refer to
Types of Orders Available on Bybit
.
What order placement methods are supported?
You can place orders using the following methods:
Order by Value
– Specify the order value in USDT
Order by Quantity
– Specify the contract quantity (position size)
Order by Cost
– Specify the total cost, including margin and estimated fees to open and close the position (available in Hedge mode only)
This flexibility allows you to choose the method that best suits your trading preferences.
How is margin calculated?
The
initial margin
is calculated as:
Position value ÷ Leverage
Positions value = Quantity (size) × Mark price
As the position size increases, the required margin may also increase based on the selected risk limit tier.
The
maintenance margin
is the minimum margin required to keep a position open. If your margin falls below this level, your position may be subject to liquidation.
Do USDT Perpetual Contracts support hedging?
Yes. USDT Perpetual Contracts support Hedge mode, which allows you to hold both long and short positions simultaneously.
You can also apply different leverage levels to your long and short positions, providing greater flexibility in managing both short-term and long-term strategies.
Will a hedged position be subject to liquidation?
Under
Isolated Margin
mode, long and short positions are treated independently. Each position may be liquidated separately based on its own margin conditions.
Under
Cross Margin
mode,
the system will first close fully hedged positions in Hedge mode at the mark price to release margin.
If the account risk is not resolved, it will then continue liquidating partially hedged positions.
What are the differences between Auto-Margin Replenishment (AMR) and Cross Margin mode?
Auto-Margin Replenishment (AMR) is a feature available only under Isolated Margin mode. When AMR is triggered, the system automatically adds margin to a position using the available account balance to help reduce liquidation risk. You will also receive notifications, allowing you time to better manage your positions.
In contrast, Cross Margin mode uses all available eligible balances in the account as margin to support positions and calculate the liquidation price.
It is important to note that under Isolated Margin mode, long and short positions remain independent and may be liquidated separately based on their individual margin conditions.
Will a hedged position be subject to auto-deleveraging (ADL)?
The same general logic as liquidation applies to ADL.
Under
Isolated Margin mode
, each position may be subject to ADL individually.
Under
Cross Margin mode
, fully hedged positions will not be selected for ADL. If positions are not fully hedged, only the unhedged portion may be subject to ADL, while the hedged portion remains unaffected.
For more details, please refer to the
Auto-Deleveraging (ADL)
Mechanism
.
What is the order cost?
The order cost refers to the total margin required to open a position.
Formula:
Order cost = Initial margin + Opening fee + Closing fee
Since the closing price is unknown when opening a position, the closing fee is estimated using the
bankruptcy price
and the
non-VIP
taker fee rate
.
For more details, please refer to
Order Cost (Perpetual and Expiry Contracts)
.
Why is the order cost different for long and short orders?
Order cost may differ between long and short positions because the estimated closing fee is based on the bankruptcy price, which varies by position direction.
As the bankruptcy price depends on factors such as position direction, leverage, and margin, the estimated closing fee — and therefore the total order cost — may also differ.
Why can't I place an order even though I have a balance?
This usually occurs when your
available balance
is insufficient to place an order. Your available balance may be reduced by margin used for open positions, active orders, or unrealized losses.
Please ensure that you have sufficient available balance before placing a new order.
What is the difference between wallet balance and available balance?
Wallet balance
shows the total assets held in your account.
Available balance
shows the amount you can use to place new orders.
The available balance may be lower than the wallet balance because some funds may already be allocated to open positions or place orders.
Why did my order fail?
Your order may fail for any of the following reasons:
You do not have sufficient available balance to open the position.
Your order size exceeds the risk limit.
Your order price is outside the allowed trading range.
Your order quantity is below the minimum order size.
Your account is subject to trading restrictions (e.g., cooling-off period or risk control measures).
Why was my limit order filled at a different price than my limit price?
This usually happens when your limit order is immediately matched with better prices available in the order book. When your order is executed, it is always filled at the best available price.
Example:
Buy order
Best ask price: $67,042
Your limit price: $67,080
Execution price: $67,042 (better than your limit price)
Sell order
Best bid price: $66,943
Your limit price: $66,930
Execution price: $66,943 (better than your limit price)
Why does my position value fluctuate?
Position value is calculated based on the mark price, which changes with market conditions.
Formula:
Position value = Mark price × Position size
Since the mark price updates continuously, your position value will also fluctuate.
Can I manually add margin to my position?
Yes, you can manually add margin to your position when using
Isolated Margin mode
to help reduce liquidation risk.
On the website, go to the
Positions
tab at the bottom of the trading page, then click the
edit icon
next to
IM
.
On the Bybit App, go to the
Positions
tab at the bottom of the trading page and tap the relevant position. Once you’re on the positions details page,
tap
Margin
to open the
Adjust margin
window.
Why does ROI appear different in Hedge mode?
In Hedge mode, ROI is calculated based on the margin allocated to each individual position. Since long and short positions use separate margins, ROI may differ from what you see in One-Way mode.
Example:
Long position:
Margin = 100 USDT, Profit = 10 USDT → ROI = 10%
Short position:
Margin = 50 USDT, Profit = 10 USDT → ROI = 20%
Why does ROI change when I add margin?
ROI is calculated based on the position margin. When you add margin, the total margin increases, which may lower your ROI even if your P&L remains unchanged.
Example:
Profit = 10 USDT, Margin = 100 USDT → ROI = 10%
After adding 100 USDT to the margin:
Profit = 10 USDT, Margin = 200 USDT → ROI = 5%
ROI decreases because the margin used in the calculation has increased.
Why is my P&L different after closing a position?
Your final P&L may differ due to factors such as trading fees, funding fees, slippage, or differences between the mark price and your execution price.
Unrealized P&L
does not include trading or funding fees and fluctuates as the market price moves.
Realized P&L
is calculated after your position is closed, taking into account all applicable fees.
What are unrealized P&L and realized P&L?
Unrealized P&L
refers to the profit or loss of your open positions based on the current mark price. It changes as the market price moves.
Realized P&L
refers to the actual profit or loss after a position is closed, including trading and funding fees.
For more details, see
P&L Calculations (USDT Perpetual and Expiry Contracts)
.
Can I use unrealized profit to open a new position or withdraw it?
This depends on the margin mode:
Isolated Margin mode:
No. Unrealized profit is tied to a specific position and cannot be used to open new positions or be withdrawn before the position is closed.
Cross Margin and Portfolio Margin modes:
Yes. Unrealized profit can increase your available balance and may be used to open new positions, subject to the account's overall margin requirements. However, it cannot be withdrawn unless the position is closed and the profit is realized.
Where can I find my P&L?
You can check your P&L in the
Positions
tab and
P&L
history:
The
Positions
tab displays both:
Unrealized P&L
— profit or loss of open positions based on the mark price
Realized P&L
— P&L from partially closed positions and fees paid/received
The
P&L
history shows the final realized P&L of closed positions/orders, including entry and exit price, quantity, trading fees, and funding fees.
Where can I find my trading history?
On the website, you can view your trading history in the
Order History
and
Trade History
sections below the trading chart. Click
All Orders
to view the complete records.
On the Bybit App, tap the
history icon
below the order book to access your
Order History
and
Trade History
.
How does liquidation work under different margin modes?
Liquidation occurs when your margin falls below the required
maintenance margin
. The calculation and trigger conditions vary depending on the margin mode:
Isolated Margin (IM):
Liquidation is based on the margin allocated to a specific position. Only the margin assigned to that position is at risk, and liquidation of one position will not affect other positions.
Cross Margin (CM)
:
Margin is shared across all positions in your Unified Trading Account (UTA). Liquidation is triggered when the account's maintenance margin ratio (MMR) reaches 100%.
Portfolio Margin (PM)
: A risk-based stress testing model is used to assess overall portfolio risk, taking into account factors such as the mark price and implied volatility of the underlying asset. Liquidation occurs when the MMR reaches 100%.
For more information on liquidation, please refer to
this article
.
What is the liquidation price?
The liquidation price is the price at which your position will be automatically closed to prevent further losses when your margin falls below the required maintenance margin.
Note:
Liquidation is triggered based on the mark price, not the last traded price.
What is the bankruptcy price?
The bankruptcy price is the price at which your position margin is fully depleted, meaning your position can no longer absorb any additional losses.
To prevent losses from exceeding your margin, liquidation typically occurs before the bankruptcy price is reached.
How is the liquidation price calculated?
The liquidation price depends on several factors, including your entry price, leverage, position size, margin used, and available balance. Liquidation is generally triggered when your maintenance margin ratio reaches 100%.
For more information on liquidation, please refer to
this article
.
How can I avoid liquidation?
You can reduce your risk of liquidation by:
Lowering your leverage
Adding more margin
Reducing your position size
Partially closing your position
Monitoring your maintenance margin ratio (MMR)
Setting Take Profit/Stop Loss (TP/SL) levels
Please note that liquidation risk increases during periods of high market volatility and cannot be completely avoided. It is important to monitor your positions closely and make timely adjustments.
How can I understand my position and account risk?
You can monitor your risk level using the following indicators in the
Positions
tab:
Maintenance margin ratio
(MMR)
Liquidation price
Available balance
Position margin
Regularly reviewing these indicators can help you better manage your position risk. For more information on indicators and trading terms, please refer to
this article
.


---
