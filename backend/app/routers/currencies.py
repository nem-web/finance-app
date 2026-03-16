from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Currency
from app.schemas import CurrencyOut

router = APIRouter(prefix="/api/currencies", tags=["currencies"])


@router.get("", response_model=List[CurrencyOut])
def list_currencies(db: Session = Depends(get_db)):
    return db.query(Currency).filter(Currency.is_active.is_(True)).all()
