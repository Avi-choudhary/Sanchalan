# Map boundary and gate location routes

from fastapi import APIRouter

router = APIRouter()

@router.get("/boundaries")
async def get_boundaries():
    """
    Endpoint to fetch campus spatial boundaries.
    Teammates: Hook this up to data/campus.geojson.
    """
    pass
