import calendar
from datetime import date, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Category, Transaction, User
from app.schemas import CategoryReportItem, MonthlyReportItem, SummaryReport

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/monthly", response_model=List[MonthlyReportItem])
def monthly_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return income/expense totals grouped by month for the last 12 months."""
    today = date.today()

    # Build last 12 months (year, month) pairs descending
    months = []
    y, m = today.year, today.month
    for _ in range(12):
        months.append((y, m))
        m -= 1
        if m == 0:
            m = 12
            y -= 1

    result = []
    for year, month in months:
        period_start = date(year, month, 1)
        last_day = calendar.monthrange(year, month)[1]
        period_end = date(year, month, last_day)

        rows = (
            db.query(Transaction.type, func.sum(Transaction.amount).label("total"))
            .filter(
                Transaction.user_id == current_user.id,
                Transaction.date >= period_start,
                Transaction.date <= period_end,
            )
            .group_by(Transaction.type)
            .all()
        )
        totals = {"income": 0.0, "expense": 0.0}
        for row in rows:
            totals[row.type] = float(row.total)

        result.append(
            MonthlyReportItem(
                year=year,
                month=month,
                income=totals["income"],
                expenses=totals["expense"],
                net=totals["income"] - totals["expense"],
            )
        )
    return result


@router.get("/category", response_model=List[CategoryReportItem])
def category_report(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    type: str = Query("expense"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return spending/income totals grouped by category for a date range (defaults to current month)."""
    today = date.today()
    if start_date is None:
        start_date = today.replace(day=1)
    if end_date is None:
        end_date = today

    rows = (
        db.query(
            Transaction.category_id,
            Category.name.label("category_name"),
            func.sum(Transaction.amount).label("total"),
        )
        .outerjoin(Category, Transaction.category_id == Category.id)
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == type,
            Transaction.date >= start_date,
            Transaction.date <= end_date,
        )
        .group_by(Transaction.category_id, Category.name)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    return [
        CategoryReportItem(
            category_id=row.category_id,
            category_name=row.category_name or "Uncategorized",
            total=float(row.total),
        )
        for row in rows
    ]


@router.get("/summary", response_model=SummaryReport)
def summary_report(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return total income, expenses, and net savings for a period."""
    q = db.query(Transaction.type, func.sum(Transaction.amount).label("total")).filter(
        Transaction.user_id == current_user.id
    )
    if start_date:
        q = q.filter(Transaction.date >= start_date)
    if end_date:
        q = q.filter(Transaction.date <= end_date)

    rows = q.group_by(Transaction.type).all()

    totals = {"income": 0.0, "expense": 0.0}
    for row in rows:
        totals[row.type] = float(row.total)

    return SummaryReport(
        total_income=totals["income"],
        total_expenses=totals["expense"],
        net_savings=totals["income"] - totals["expense"],
        currency=current_user.preferred_currency,
        start_date=start_date,
        end_date=end_date,
    )
