from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core import models, schemas
from core.database import get_db
from core.security import get_current_admin
from services.content import (
    create_item,
    delete_item,
    ordered_items,
    public_content,
    serialize_blog,
    serialize_experience,
    serialize_project,
    serialize_skill,
    update_item,
    update_order,
)

router = APIRouter()


@router.get("/api/public-content", response_model=schemas.PublicContentResponse)
def get_public_content(db: Session = Depends(get_db)):
    return public_content(db)


@router.get("/api/projects", response_model=list[schemas.ProjectResponse])
def get_projects(db: Session = Depends(get_db)):
    return [serialize_project(item) for item in ordered_items(db, models.Project)]


@router.post("/api/projects", response_model=schemas.ProjectResponse)
def create_project(
    project: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    return create_item(db, models.Project, project.model_dump())


@router.put("/api/projects/{item_id}", response_model=schemas.ProjectResponse)
def update_project(
    item_id: int,
    project: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    updated = update_item(db, models.Project, item_id, project.model_dump())
    if updated is None:
        raise HTTPException(status_code=404)
    return updated


@router.delete("/api/projects/{item_id}")
def delete_project(
    item_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    if not delete_item(db, models.Project, item_id):
        raise HTTPException(status_code=404, detail="Item not found")
    return {"ok": True}


@router.patch("/api/projects/{item_id}/order")
def update_project_order(
    item_id: int,
    order_index: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    update_order(db, models.Project, item_id, order_index)
    return {"ok": True}


@router.get("/api/experiences", response_model=list[schemas.ExperienceResponse])
def get_experiences(db: Session = Depends(get_db)):
    return [serialize_experience(item) for item in ordered_items(db, models.Experience)]


@router.post("/api/experiences", response_model=schemas.ExperienceResponse)
def create_experience(
    item: schemas.ExperienceCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    return create_item(db, models.Experience, item.model_dump())


@router.put("/api/experiences/{item_id}", response_model=schemas.ExperienceResponse)
def update_experience(
    item_id: int,
    item: schemas.ExperienceCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    updated = update_item(db, models.Experience, item_id, item.model_dump())
    if updated is None:
        raise HTTPException(status_code=404)
    return updated


@router.delete("/api/experiences/{item_id}")
def delete_experience(
    item_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    if not delete_item(db, models.Experience, item_id):
        raise HTTPException(status_code=404)
    return {"ok": True}


@router.patch("/api/experiences/{item_id}/order")
def update_experience_order(
    item_id: int,
    order_index: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    update_order(db, models.Experience, item_id, order_index)
    return {"ok": True}


@router.get("/api/skills", response_model=list[schemas.SkillResponse])
def get_skills(db: Session = Depends(get_db)):
    return [serialize_skill(item) for item in ordered_items(db, models.Skill)]


@router.post("/api/skills", response_model=schemas.SkillResponse)
def create_skill(
    item: schemas.SkillCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    return create_item(db, models.Skill, item.model_dump())


@router.put("/api/skills/{item_id}", response_model=schemas.SkillResponse)
def update_skill(
    item_id: int,
    item: schemas.SkillCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    updated = update_item(db, models.Skill, item_id, item.model_dump())
    if updated is None:
        raise HTTPException(status_code=404)
    return updated


@router.delete("/api/skills/{item_id}")
def delete_skill(
    item_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    if not delete_item(db, models.Skill, item_id):
        raise HTTPException(status_code=404)
    return {"ok": True}


@router.patch("/api/skills/{item_id}/order")
def update_skill_order(
    item_id: int,
    order_index: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    update_order(db, models.Skill, item_id, order_index)
    return {"ok": True}


@router.get("/api/blogs", response_model=list[schemas.BlogResponse])
def get_blogs(db: Session = Depends(get_db)):
    return [serialize_blog(item) for item in ordered_items(db, models.Blog)]


@router.post("/api/blogs", response_model=schemas.BlogResponse)
def create_blog(
    item: schemas.BlogCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    return create_item(
        db,
        models.Blog,
        {**item.model_dump(), "published_date": datetime.utcnow().isoformat()},
    )


@router.put("/api/blogs/{item_id}", response_model=schemas.BlogResponse)
def update_blog(
    item_id: int,
    item: schemas.BlogCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    updated = update_item(db, models.Blog, item_id, item.model_dump())
    if updated is None:
        raise HTTPException(status_code=404)
    return updated


@router.delete("/api/blogs/{item_id}")
def delete_blog(item_id: int, db: Session = Depends(get_db), _: bool = Depends(get_current_admin)):
    if not delete_item(db, models.Blog, item_id):
        raise HTTPException(status_code=404)
    return {"ok": True}


@router.patch("/api/blogs/{item_id}/order")
def update_blog_order(
    item_id: int,
    order_index: int,
    db: Session = Depends(get_db),
    _: bool = Depends(get_current_admin),
):
    update_order(db, models.Blog, item_id, order_index)
    return {"ok": True}
