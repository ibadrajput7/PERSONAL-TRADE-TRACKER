from collections import Counter
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database.models import Trade


async def get_dashboard_summary(db: AsyncSession, user_id: int) -> dict[str, Any]:
    result = await db.execute(select(Trade).where(Trade.user_id == user_id))
    trades = result.scalars().all()

    total = len(trades)
    wins = sum(1 for trade in trades if trade.outcome == "Win")
    losses = sum(1 for trade in trades if trade.outcome == "Loss")
    breakevens = sum(1 for trade in trades if trade.outcome == "Break even")
    total_pnl = sum(trade.pnl or 0 for trade in trades)
    avg_rr = round(sum((trade.planned_rr or 0) for trade in trades) / total, 2) if total else 0.0
    avg_checklist = round(sum((trade.checklist_score or 0) for trade in trades) / total, 2) if total else 0.0
    avg_risk = round(sum((trade.risk_amount or 0) for trade in trades) / total, 2) if total else 0.0
    avg_process = round(sum((trade.process_score or 0) for trade in trades) / total, 2) if total else 0.0
    win_rate = round((wins / total) * 100, 2) if total else 0.0

    strategy_counts = Counter(trade.strategy for trade in trades if trade.strategy)
    session_counts = Counter(trade.session for trade in trades if trade.session)
    setup_counts = Counter(trade.playbook_setup_id for trade in trades if trade.playbook_setup_id)
    grade_counts = Counter(trade.process_grade for trade in trades if trade.process_grade)
    source_counts = Counter(trade.trade_source for trade in trades if trade.trade_source)

    return {
        "performance": {
            "total_trades": total,
            "wins": wins,
            "losses": losses,
            "breakevens": breakevens,
            "win_rate": win_rate,
            "total_pnl": round(total_pnl, 2),
            "avg_rr": avg_rr,
            "avg_risk_amount": avg_risk,
        },
        "discipline": {
            "avg_checklist_score": avg_checklist,
            "avg_process_score": avg_process,
            "process_grade_distribution": dict(grade_counts),
        },
        "edge": {
            "strategy_counts": dict(strategy_counts),
            "session_counts": dict(session_counts),
            "setup_counts": dict(setup_counts),
            "source_counts": dict(source_counts),
        },
        "risk": {
            "average_risk_amount": avg_risk,
            "expected_reward_ratio": avg_rr,
        },
    }
