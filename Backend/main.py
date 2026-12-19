from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from api import analytics, auth, contact, content
from core.config import settings
from core.database import engine
from core import models
from core.rate_limit import limiter

# Preserve the existing development-only table initialization setting.
if settings.AUTO_CREATE_TABLES:
    models.Base.metadata.create_all(bind=engine)

app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response


@app.api_route("/", methods=["GET", "HEAD"], include_in_schema=False)
def service_health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(content.router)
app.include_router(contact.router)
app.include_router(analytics.router)
