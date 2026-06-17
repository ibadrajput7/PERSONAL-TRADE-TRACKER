from __future__ import annotations
from decimal import Decimal, ROUND_HALF_UP, InvalidOperation, getcontext
from typing import Literal, Optional

getcontext().prec = 12

TradeDirection = Literal["Long", "Short"]
TradeOutcome = Literal["Win", "Loss", "Break even"]
FollowedPlan = Literal["Yes", "No", "Partial"]

PIP_MULTIPLIER_JPY = Decimal("100")
PIP_MULTIPLIER_GOLD = Decimal("10")
PIP_MULTIPLIER_DEFAULT = Decimal("10000")


def _to_decimal(value: float | str | Decimal) -> Decimal:
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(f"Invalid numeric value: {value}")


def get_pip_multiplier(pair: str) -> Decimal:
    if not pair:
        return PIP_MULTIPLIER_DEFAULT
    pair = pair.upper()
    if "JPY" in pair:
        return PIP_MULTIPLIER_JPY
    if "XAU" in pair or "GOLD" in pair:
        return PIP_MULTIPLIER_GOLD
    return PIP_MULTIPLIER_DEFAULT


def calc_pips(pair: str, price_diff: Decimal | float | str) -> Decimal:
    diff = _to_decimal(price_diff)
    multiplier = get_pip_multiplier(pair)
    return (abs(diff) * multiplier).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def calc_pnl(
    pair: str,
    direction: TradeDirection,
    entry: float | str | Decimal,
    exit: float | str | Decimal,
    pip_value: float | str | Decimal,
    lots: float | str | Decimal,
    fees: float | str | Decimal = 0,
) -> Decimal:
    entry_dec = _to_decimal(entry)
    exit_dec = _to_decimal(exit)
    pip_value_dec = _to_decimal(pip_value)
    lots_dec = _to_decimal(lots)
    fees_dec = _to_decimal(fees)

    diff = exit_dec - entry_dec if direction == "Long" else entry_dec - exit_dec
    signed_pips = calc_pips(pair, diff)
    if diff < 0:
        signed_pips = -signed_pips

    pnl = signed_pips * pip_value_dec * lots_dec - fees_dec
    return pnl.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def calculate_rr(
    balance: float | str | Decimal,
    risk_pct: float | str | Decimal,
    pair: str,
    direction: TradeDirection,
    entry: float | str | Decimal,
    stop_loss: float | str | Decimal,
    take_profit: float | str | Decimal,
    pip_value: float | str | Decimal,
) -> dict[str, Optional[Decimal | float]]:
    balance_dec = _to_decimal(balance)
    risk_pct_dec = _to_decimal(risk_pct)
    entry_dec = _to_decimal(entry)
    stop_loss_dec = _to_decimal(stop_loss)
    take_profit_dec = _to_decimal(take_profit)
    pip_value_dec = _to_decimal(pip_value)

    if risk_pct_dec <= 0:
        raise ValueError("Risk percentage must be greater than zero.")
    if entry_dec == stop_loss_dec:
        raise ValueError("Entry and stop loss cannot be equal.")
    if entry_dec == take_profit_dec:
        raise ValueError("Entry and take profit cannot be equal.")

    risk_amount = (balance_dec * risk_pct_dec / Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    sl_pips = calc_pips(pair, entry_dec - stop_loss_dec)
    tp_pips = calc_pips(pair, take_profit_dec - entry_dec)

    if sl_pips <= 0:
        raise ValueError("Stop loss must produce a positive pip distance from entry.")
    if tp_pips <= 0:
        raise ValueError("Take profit must produce a positive pip distance from entry.")

    lot_size = (risk_amount / (sl_pips * pip_value_dec)).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
    reward_amount = (tp_pips * pip_value_dec * lot_size).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    rr_ratio = (tp_pips / sl_pips).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    min_win_rate = (Decimal("1") / (Decimal("1") + rr_ratio) * Decimal("100")).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)

    return {
        "risk_amount": risk_amount,
        "sl_pips": sl_pips,
        "tp_pips": tp_pips,
        "lot_size": lot_size,
        "reward_amount": reward_amount,
        "rr_ratio": rr_ratio,
        "min_win_rate": min_win_rate,
    }


def compute_process_score(
    must_adherence: Optional[bool],
    followed_plan: FollowedPlan,
    planned_rr: Optional[float | str | Decimal],
    behaviour: dict[str, bool],
) -> int:
    score = 20

    if must_adherence is True:
        score += 20
    elif must_adherence is False:
        score += 0
    else:
        score += 10

    rr_value = Decimal(str(planned_rr)) if planned_rr is not None else Decimal("0")
    if rr_value >= 2:
        score += 20
    elif rr_value >= 1.5:
        score += 15
    elif rr_value >= 1:
        score += 10
    elif rr_value > 0:
        score += int(rr_value * 10)
    else:
        score += 13

    if followed_plan == "Yes":
        score += 20
    elif followed_plan == "Partial":
        score += 10

    penalty = 0
    if behaviour.get("moved_sl"):
        penalty += 6
    if behaviour.get("added_to_loser"):
        penalty += 6
    if behaviour.get("cut_tp_short"):
        penalty += 4
    if behaviour.get("closed_early"):
        penalty += 4
    if behaviour.get("watched_ticks"):
        penalty += 2
    score += max(0, 20 - penalty)

    score = max(0, min(100, score))
    return int(score)


def score_to_grade(score: int) -> str:
    if score >= 90:
        return "A+"
    if score >= 80:
        return "A"
    if score >= 70:
        return "B"
    if score >= 55:
        return "C"
    return "D"
