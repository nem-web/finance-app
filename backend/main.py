from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.models import Currency
from app.routers import auth, budgets, categories, currencies, reports, transactions, users

settings = get_settings()

SEED_CURRENCIES = [
    {"code": "USD", "symbol": "$", "name": "US Dollar"},
    {"code": "INR", "symbol": "₹", "name": "Indian Rupee"},
    {"code": "EUR", "symbol": "€", "name": "Euro"},
    {"code": "GBP", "symbol": "£", "name": "British Pound"},
    {"code": "JPY", "symbol": "¥", "name": "Japanese Yen"},
    {"code": "CAD", "symbol": "CA$", "name": "Canadian Dollar"},
    {"code": "AUD", "symbol": "A$", "name": "Australian Dollar"},
    {"code": "SGD", "symbol": "S$", "name": "Singapore Dollar"},
]


def seed_currencies(db):
    for data in SEED_CURRENCIES:
        if not db.query(Currency).filter(Currency.code == data["code"]).first():
            db.add(Currency(**data))
    db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_currencies(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Personal Finance Management API",
    version="1.0.0",
    description="Multi-currency personal finance tracker with budgets, transactions, and reports.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(currencies.router)
app.include_router(categories.router)
app.include_router(transactions.router)
app.include_router(budgets.router)
app.include_router(reports.router)


@app.get("/", tags=["health"])
def health():
    return {"status": "ok", "message": "Personal Finance API is running"}
