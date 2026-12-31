# Illustrative calculation rules

All figures are fictional INR examples. There are no lender quotes, verified efficiency figures, live energy prices or trade-in offers.

## Loan

Enter whole rupees. Principal P = price + financed charges − down payment. Upfront = down payment + processing fee. The fee is never capitalised. With monthly r = annual percent / 1200 and n months, EMI = P × r / (1 − (1 + r)^−n). At zero rate use P / n. At zero principal all instalments are zero. The implementation uses an exact integer ratio equivalent to the reducing-balance formula.

The amortization ledger uses integer paise. Round the regular instalment and each month's opening balance times r to the nearest paise, half up. Subtract interest from payment to obtain principal paid, capped at the balance. The last payment clears the exact remaining principal plus that month's rounded interest. Sum actual payments, including the adjusted final payment. Total repayment = P + interest. All-in payment = upfront + repayment. Financing cost includes interest and both kinds of fee once.

Example — ₹900,000 price, ₹100,000 down, ₹10,000 financed charges, ₹2,000 processing and 0% over 60 months give ₹810,000 principal, ₹13,500 EMI, ₹102,000 upfront and ₹912,000 all-in.

## Ownership

Annual energy = annual km × (fuel share × ₹/L ÷ km/L + electric share × ₹/kWh ÷ km/kWh). Plug-in shares must add to 100%. Full hybrids use their combined liquid efficiency. Round annual energy to paise and divide by 12 for a monthly estimate. Unit and monthly averages display up to two decimals. Other money inputs are whole rupees.

Operating = years × (annual energy + maintenance + insurance + other). Depreciation = purchase − resale. Total = operating + depreciation + total loan interest. Do not add principal or purchase again. Divide by total kilometres for overall unit cost or months for monthly cost. Cumulative charts spread depreciation and interest evenly.

Example — 12,000 km/year at 15 km/L and ₹100/L costs ₹80,000/year. At 6 km/kWh and ₹9/kWh it costs ₹18,000. A 50/50 plug-in costs ₹49,000. With five years of ₹40,000 other annual expenses, ₹550,000 depreciation and ₹50,000 interest, plug-in ownership totals ₹1,045,000.

## Exchange

Round each adjustment to whole rupees. Base B = original × 0.85^age. Base depreciation = original − B. Mileage adjustment = B × clamp((12,000 × age − odometer)/500,000, −0.2, 0.2). Excellent, good, fair and poor conditions add 5%, 0%, −10% and −25% of B respectively. Each additional ownership or record completeness tier subtracts 5% of B, up to 10% per factor. Clamp the adjusted estimate and ±10% range to [0, original]. Example — ₹500,000, one year, 12,000 km, good, first owner, full records gives ₹425,000, range ₹382,500–467,500. Transfer the midpoint estimate as a down payment capped at purchase cost. No second price discount.

## Production audit notes

For an annual interest rate in hundredths of a percentage point A and term n, use B = 120000 and G = (B + A)^n. The payment in paise before rounding is principal in paise × A × G / [B × (G − B^n)]. BigInt preserves the ratio through rounding. The zero-rate division remains separate. A ₹1 loan at 6% for one month incurs exactly half a paise of interest, rounded to one paise, with ₹1.01 due. Tiny loans may round the regular instalment to zero with the remainder payable at maturity.

Energy uses integer tariffs in paise, efficiencies in tenths and whole percentage shares. Add the two unrounded weighted costs before rounding the annual amount once. For 1 km at ₹1.13/L and 2 km/L, the annual result is ₹0.57. A zero share contributes zero. Recurring expenses and interest are added only once. Exchange uses exact 85/100 powers and integer ratios. Signed half-rupee adjustments round away from zero. For example, a 10% deduction on ₹100,005 gives −₹10,001. The exchange link passes credit to the down-payment field without changing gross purchase price.
