from datetime import datetime
import json

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from core import models, schemas
from core.database import get_db
from core.rate_limit import limiter
from core.security import get_current_admin

router = APIRouter()


@router.get("/api/analytics", response_model=list[schemas.AnalyticEventResponse])
def get_analytics(db: Session = Depends(get_db), _: bool = Depends(get_current_admin)):
    return db.query(models.AnalyticEvent).order_by(models.AnalyticEvent.id.desc()).all()


@router.post("/api/analytics", response_model=schemas.AnalyticEventResponse)
@limiter.limit("20/minute")
def create_analytics(
    item: schemas.AnalyticEventCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    # Only use the direct peer address here. X-Forwarded-For is user-controlled
    # unless the app is configured with a trusted-proxy allowlist.
    client_ip = request.client.host if request.client else "unknown"

    # Merge IP into whatever metadata the frontend already sent
    try:
        meta = json.loads(item.metadata_json) if item.metadata_json else {}
    except Exception:
        meta = {}
    if not isinstance(meta, dict):
        meta = {}
    meta["ip"] = client_ip

    db_item = models.AnalyticEvent(
        event_type=item.event_type,
        path=item.path,
        metadata_json=json.dumps(meta),
        timestamp=datetime.utcnow().isoformat()
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item
