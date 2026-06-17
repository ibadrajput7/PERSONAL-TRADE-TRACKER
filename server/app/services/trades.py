from decimal import Decimal
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Trade, TradeChecklistAnswer
from app.repositories.trades import create_trade, get_trade, list_trades
from app.schemas.trades import TradeCreate
from app.core.utils import calc_pnl, calc_pips, compute_process_score, score_to_grade


async def get_trade_by_id(db: AsyncSession, user_id: int, trade_id: int) -> Optional[Trade]:
    return await get_trade(db, user_id, trade_id)


async def list_user_trades(db: AsyncSession, user_id: int, limit: int = 100, offset: int = 0) -> List[Trade]:
    return await list_trades(db, user_id, limit, offset)


async def create_user_trade(db: AsyncSession, user_id: int, trade_in: TradeCreate) -> Trade:
    checklist_score = None
    if trade_in.checklist_answers:
        passed = sum(1 for answer in trade_in.checklist_answers if answer.passed)
        checklist_score = float(round(passed / len(trade_in.checklist_answers) * 100, 2))

    trade = Trade(
        user_id=user_id,
        playbook_setup_id=trade_in.playbook_setup_id,
        pair=trade_in.pair,
        date=trade_in.date,
        time=trade_in.time,
        session=trade_in.session,
        direction=trade_in.direction,
        strategy=trade_in.strategy,
        timeframe=trade_in.timeframe,
        trend_state=None,
        volatility=None,
        market_bias=None,
        trade_grade=None,
        trade_source=None,
        entry=trade_in.entry,
        exit=trade_in.exit,
        sl=trade_in.sl,
        tp=trade_in.tp,
        mfe=trade_in.mfe,
        mae=trade_in.mae,
        duration_min=trade_in.duration_min,
        lots=trade_in.lots,
        pip_value=trade_in.pip_value,
        fees=trade_in.fees,
        balance=trade_in.balance,
        outcome=trade_in.outcome,
        followed_plan=trade_in.followed_plan,
        outcome_vs_plan=trade_in.outcome_vs_plan,
        mistake=trade_in.mistake,
        thesis=trade_in.thesis,
        notes=trade_in.notes,
        lesson=trade_in.lesson,
        mood=trade_in.mood,
        rating=trade_in.rating,
        conviction=trade_in.conviction,
        energy=trade_in.energy,
        risk_accepted=trade_in.risk_accepted,
        readiness_score=trade_in.readiness_score,
        post_feeling=trade_in.post_feeling,
        emotional_intensity=trade_in.emotional_intensity,
        moved_sl=trade_in.moved_sl,
        added_to_loser=trade_in.added_to_loser,
        cut_tp_short=trade_in.cut_tp_short,
        closed_early=trade_in.closed_early,
        watched_ticks=trade_in.watched_ticks,
        followed_exit=trade_in.followed_exit,
        discipline=trade_in.discipline,
        patience=trade_in.patience,
        confidence=trade_in.confidence,
        tags=trade_in.tags,
        checklist_score=checklist_score,
        shot_count=None,
    )

    trade.pnl = float(calc_pnl(
        trade_in.pair,
        trade_in.direction,
        trade_in.entry,
        trade_in.exit,
        trade_in.pip_value,
        trade_in.lots,
        trade_in.fees,
    ))

    if trade_in.sl is not None:
        sl_pips = calc_pips(trade_in.pair, trade_in.entry - trade_in.sl)
        trade.risk_amount = float(
            (sl_pips * Decimal(str(trade_in.pip_value)) * Decimal(str(trade_in.lots)))
            if sl_pips else 0
        )
    else:
        trade.risk_amount = None

    if trade_in.sl is not None and trade_in.tp is not None:
        sl_pips = calc_pips(trade_in.pair, trade_in.entry - trade_in.sl)
        tp_pips = calc_pips(trade_in.pair, trade_in.tp - trade_in.entry)
        trade.planned_rr = float(round((tp_pips / sl_pips) if sl_pips else 0, 2)) if sl_pips else None
    else:
        trade.planned_rr = None

    if trade.risk_amount and trade.risk_amount != 0:
        trade.r = float(round(trade.pnl / trade.risk_amount, 2))
    else:
        trade.r = None

    if trade_in.mfe is not None and trade_in.sl is not None:
        max_move = calc_pips(trade_in.pair, trade_in.mfe - trade_in.entry)
        actual_move = calc_pips(trade_in.pair, trade_in.exit - trade_in.entry)
        trade.exit_eff = float(round((actual_move / max_move) * 100, 0)) if max_move else None
    else:
        trade.exit_eff = None

    trade.process_score = compute_process_score(
        must_adherence=None,
        followed_plan=trade_in.followed_plan or "No",
        planned_rr=trade.planned_rr,
        behaviour={
            "moved_sl": trade_in.moved_sl,
            "added_to_loser": trade_in.added_to_loser,
            "cut_tp_short": trade_in.cut_tp_short,
            "closed_early": trade_in.closed_early,
            "watched_ticks": trade_in.watched_ticks,
        },
    )
    trade.process_grade = score_to_grade(trade.process_score)

    answers = [
        TradeChecklistAnswer(checklist_item_id=answer.checklist_item_id, passed=answer.passed)
        for answer in trade_in.checklist_answers
    ]

    return await create_trade(db, trade, answers)
