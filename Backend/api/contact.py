from datetime import datetime
import logging

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from core import models, schemas
from core.config import settings
from core.database import get_db
from core.rate_limit import limiter
from core.security import get_current_admin
from services.location import LocationLookupError, reverse_geocode_location
from services.notifications import (
    queue_contact_notification,
    send_test_notification,
    smtp_config_status,
    smtp_error_detail,
    smtp_notifications_enabled,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/api/location/reverse")
@limiter.limit("10/minute")
def get_location_name(
    request: Request,
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
):
    if not settings.LOCATION_LOOKUP_ENABLED:
        raise HTTPException(status_code=503, detail="Location lookup is disabled")
    try:
        return reverse_geocode_location(latitude, longitude)
    except LocationLookupError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


@router.get("/api/smtp/status")
def get_smtp_status(_: bool = Depends(get_current_admin)):
    return smtp_config_status()


@router.post("/api/smtp/test")
def send_smtp_test(_: bool = Depends(get_current_admin)):
    config_status = smtp_config_status()
    if not smtp_notifications_enabled():
        raise HTTPException(
            status_code=503,
            detail={
                "message": "SMTP notifications are not fully configured.",
                "config": config_status,
            },
        )

    try:
        send_test_notification()
    except Exception as error:
        error_detail = smtp_error_detail(error)
        logger.exception("SMTP test failed: %s", error_detail)
        raise HTTPException(
            status_code=502,
            detail={
                "message": "SMTP test failed.",
                "error": error_detail,
                "config": config_status,
            },
        ) from error

    return {
        "ok": True,
        "message": "SMTP test email sent.",
        "to": config_status["notification_email"],
        "config": config_status,
    }


@router.get("/api/messages", response_model=list[schemas.MessageResponse])
def get_messages(db: Session = Depends(get_db), _: bool = Depends(get_current_admin)):
    return db.query(models.Message).order_by(models.Message.id.desc()).all()


@router.post("/api/messages", response_model=schemas.MessageResponse)
@limiter.limit("3/minute")
def create_message(
    item: schemas.MessageCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    created_at = datetime.utcnow().isoformat()
    notification_payload = item.model_dump()
    db_item = models.Message(
        **item.model_dump(exclude={"visitor_context"}),
        created_at=created_at,
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    queue_contact_notification(
        db_item.id,
        notification_payload,
        db_item.created_at,
    )
    return db_item


@router.delete("/api/messages/{item_id}")
def delete_message(
    item_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    db_item = db.query(models.Message).filter(models.Message.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404)
    db.delete(db_item)
    db.commit()
    return {"ok": True}
