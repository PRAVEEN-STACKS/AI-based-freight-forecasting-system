"""
FreightIQ — SIH26006
Intelligent Freight Forecasting & Vessel Chartering Platform
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import dashboard, forecast, vessels, arbitrage, risk, scheduler, analyze, whatif, bdi, route_optimizer, voyage_disruption, db_api, algorithms, advanced_models_api

app = FastAPI(
    title="NayaDisha — SIH26006",
    description="AI-driven freight forecasting and vessel chartering for bulk cargo to East Coast India.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all routers
for _mod in [dashboard, forecast, vessels, arbitrage, risk, scheduler, analyze, whatif, bdi, route_optimizer, voyage_disruption, db_api, algorithms, advanced_models_api]:
    app.include_router(_mod.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "platform": "NayaDisha", "problem": "SIH26006"}
