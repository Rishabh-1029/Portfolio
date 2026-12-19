from sqlalchemy.orm import Session

from core import models


def ordered_items(db: Session, model):
    return db.query(model).order_by(model.order_index.asc(), model.id.asc()).all()


def serialize_project(item: models.Project):
    return {
        "id": item.id,
        "order_index": item.order_index or 0,
        "title": item.title or "",
        "period": item.period or "",
        "description": item.description or "",
        "tech": item.tech or "",
        "github": item.github,
        "live": item.live,
        "logo": item.logo,
    }


def serialize_experience(item: models.Experience):
    return {
        "id": item.id,
        "order_index": item.order_index or 0,
        "role": item.role or "",
        "company": item.company or "",
        "period": item.period or "",
        "description": item.description or "[]",
    }


def serialize_skill(item: models.Skill):
    return {
        "id": item.id,
        "order_index": item.order_index or 0,
        "category": item.category or "",
        "items": item.items or "",
    }


def serialize_blog(item: models.Blog):
    return {
        "id": item.id,
        "order_index": item.order_index or 0,
        "title": item.title or "",
        "image": item.image,
        "content_md": item.content_md or "",
        "external_url": item.external_url,
        "published_date": item.published_date or "",
    }


def public_content(db: Session):
    return {
        "projects": [serialize_project(item) for item in ordered_items(db, models.Project)],
        "experiences": [serialize_experience(item) for item in ordered_items(db, models.Experience)],
        "skills": [serialize_skill(item) for item in ordered_items(db, models.Skill)],
        "blogs": [serialize_blog(item) for item in ordered_items(db, models.Blog)],
    }


def create_item(db: Session, model, values: dict):
    item = model(**values)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update_item(db: Session, model, item_id: int, values: dict):
    item = db.get(model, item_id)
    if item is None:
        return None
    for key, value in values.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


def delete_item(db: Session, model, item_id: int):
    item = db.get(model, item_id)
    if item is None:
        return False
    db.delete(item)
    db.commit()
    return True


def update_order(db: Session, model, item_id: int, order_index: int):
    item = db.get(model, item_id)
    if item is not None:
        item.order_index = order_index
        db.commit()
