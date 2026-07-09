"""Demo dataset and starter policies."""

from fastapi import APIRouter

from app.services.demo_data import default_policies, load_demo_summary

router = APIRouter(tags=["demo"])


@router.get("/demo")
def get_demo() -> dict:
    return load_demo_summary()


@router.get("/demo/policies")
def get_demo_policies() -> dict:
    return {"policies": default_policies()}
