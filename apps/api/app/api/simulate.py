"""Simulation and comparison endpoints."""

from fastapi import APIRouter

from app.models.schemas import CompareRequest, CompareResult, SimulateRequest, SimulationResult
from app.services.simulator import compare_policies, simulate_policy

router = APIRouter(tags=["simulate"])


@router.post("/simulate", response_model=SimulationResult)
def simulate(body: SimulateRequest) -> SimulationResult:
    return simulate_policy(
        body.policy,
        include_audit=body.include_audit,
        sensitivity_steps=body.sensitivity_steps,
    )


@router.post("/compare", response_model=CompareResult)
def compare(body: CompareRequest) -> CompareResult:
    payload = compare_policies(body.policies)
    return CompareResult(**payload)
