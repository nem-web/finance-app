import calendar
from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Budget, Category, Transaction, User
from app.schemas import BudgetCreate, BudgetOut, BudgetStatusOut, BudgetUpdate

router = APIRouter(prefix="/api/budgets", tags=["budgets"])


@router.get("/status", response_model=List[BudgetStatusOut])
def budget_status(
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    target_month = month or today.month
    target_year = year or today.year

    budgets = (
        db.query(Budget)
        .filter(Budget.user_id == current_user.id, Budget.month == target_month, Budget.year == target_year)
        .all()
    )

    result = []
    for budget in budgets:
        # Use date range filter for both SQLite and PostgreSQL compatibility
        period_start = date(target_year, target_month, 1)
        last_day = calendar.monthrange(target_year, target_month)[1]
        period_end = date(target_year, target_month, last_day)
        spent_row = (
            db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
            .filter(
                Transaction.user_id == current_user.id,
                Transaction.category_id == budget.category_id,
                Transaction.type == "expense",
                Transaction.date >= period_start,
                Transaction.date <= period_end,
            )
            .scalar()
        )
        spent = float(spent_row)
        result.append(
            BudgetStatusOut(
                id=budget.id,
                category_id=budget.category_id,
                category=budget.category,
                limit_amount=budget.limit_amount,
                currency=budget.currency,
                month=budget.month,
                year=budget.year,
                spent=spent,
                remaining=max(budget.limit_amount - spent, 0.0),
                is_over_budget=spent > budget.limit_amount,
            )
        )
    return result


@router.get("", response_model=List[BudgetOut])
def list_budgets(
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Budget).filter(Budget.user_id == current_user.id)
    if month is not None:
        q = q.filter(Budget.month == month)
    if year is not None:
        q = q.filter(Budget.year == year)
    return q.all()


@router.post("", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def create_budget(
    payload: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cat = db.query(Category).filter(
        Category.id == payload.category_id, Category.user_id == current_user.id
    ).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category_id == payload.category_id,
        Budget.month == payload.month,
        Budget.year == payload.year,
    ).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Budget already exists for this category/period")

    budget = Budget(
        user_id=current_user.id,
        category_id=payload.category_id,
        limit_amount=payload.limit_amount,
        currency=payload.currency,
        month=payload.month,
        year=payload.year,
    )
    db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget


@router.put("/{budget_id}", response_model=BudgetOut)
def update_budget(
    budget_id: int,
    payload: BudgetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == current_user.id).first()
    if not budget:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Budget not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(budget, field, value)

    db.commit()
    db.refresh(budget)
    return budget


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == current_user.id).first()
    if not budget:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Budget not found")

    db.delete(budget)
    db.commit()
