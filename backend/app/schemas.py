from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator


# ── Currency ──────────────────────────────────────────────────────────────────

class CurrencyOut(BaseModel):
    id: int
    code: str
    symbol: str
    name: str
    is_active: bool

    model_config = {"from_attributes": True}


# ── Auth / User ───────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    preferred_currency: str = "USD"

    @field_validator("preferred_currency")
    @classmethod
    def validate_currency(cls, v: str) -> str:
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    preferred_currency: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    name: Optional[str] = None
    preferred_currency: Optional[str] = None

    @field_validator("preferred_currency")
    @classmethod
    def validate_currency(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class PasswordChange(BaseModel):
    current_password: str
    new_password: str


class Token(BaseModel):
    access_token: str
    token_type: str


# ── Category ──────────────────────────────────────────────────────────────────

class CategoryCreate(BaseModel):
    name: str
    type: str

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: str) -> str:
        if v not in ("income", "expense"):
            raise ValueError("type must be 'income' or 'expense'")
        return v


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ("income", "expense"):
            raise ValueError("type must be 'income' or 'expense'")
        return v


class CategoryOut(BaseModel):
    id: int
    name: str
    type: str
    user_id: int
    is_default: bool

    model_config = {"from_attributes": True}


# ── Transaction ───────────────────────────────────────────────────────────────

class TransactionCreate(BaseModel):
    type: str
    amount: float
    currency: str
    category_id: Optional[int] = None
    description: Optional[str] = None
    date: date

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: str) -> str:
        if v not in ("income", "expense"):
            raise ValueError("type must be 'income' or 'expense'")
        return v

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("amount must be positive")
        return v

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, v: str) -> str:
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class TransactionUpdate(BaseModel):
    type: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
    category_id: Optional[int] = None
    description: Optional[str] = None
    date: Optional[date] = None

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in ("income", "expense"):
            raise ValueError("type must be 'income' or 'expense'")
        return v

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, v: Optional[float]) -> Optional[float]:
        if v is not None and v <= 0:
            raise ValueError("amount must be positive")
        return v

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class CategoryInfo(BaseModel):
    id: int
    name: str
    type: str

    model_config = {"from_attributes": True}


class TransactionOut(BaseModel):
    id: int
    user_id: int
    type: str
    amount: float
    currency: str
    category_id: Optional[int]
    category: Optional[CategoryInfo]
    description: Optional[str]
    date: date
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Budget ────────────────────────────────────────────────────────────────────

class BudgetCreate(BaseModel):
    category_id: int
    limit_amount: float
    currency: str
    month: int
    year: int

    @field_validator("limit_amount")
    @classmethod
    def validate_limit(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("limit_amount must be positive")
        return v

    @field_validator("month")
    @classmethod
    def validate_month(cls, v: int) -> int:
        if not 1 <= v <= 12:
            raise ValueError("month must be between 1 and 12")
        return v

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, v: str) -> str:
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class BudgetUpdate(BaseModel):
    limit_amount: Optional[float] = None
    currency: Optional[str] = None
    month: Optional[int] = None
    year: Optional[int] = None

    @field_validator("limit_amount")
    @classmethod
    def validate_limit(cls, v: Optional[float]) -> Optional[float]:
        if v is not None and v <= 0:
            raise ValueError("limit_amount must be positive")
        return v

    @field_validator("month")
    @classmethod
    def validate_month(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and not 1 <= v <= 12:
            raise ValueError("month must be between 1 and 12")
        return v

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD", "SGD"}
        v = v.upper()
        if v not in allowed:
            raise ValueError(f"Currency must be one of {allowed}")
        return v


class BudgetOut(BaseModel):
    id: int
    user_id: int
    category_id: int
    category: Optional[CategoryInfo]
    limit_amount: float
    currency: str
    month: int
    year: int

    model_config = {"from_attributes": True}


class BudgetStatusOut(BaseModel):
    id: int
    category_id: int
    category: Optional[CategoryInfo]
    limit_amount: float
    currency: str
    month: int
    year: int
    spent: float
    remaining: float
    is_over_budget: bool

    model_config = {"from_attributes": True}


# ── Reports ───────────────────────────────────────────────────────────────────

class MonthlyReportItem(BaseModel):
    year: int
    month: int
    income: float
    expenses: float
    net: float


class CategoryReportItem(BaseModel):
    category_id: Optional[int]
    category_name: str
    total: float


class SummaryReport(BaseModel):
    total_income: float
    total_expenses: float
    net_savings: float
    currency: str
    start_date: Optional[date]
    end_date: Optional[date]
