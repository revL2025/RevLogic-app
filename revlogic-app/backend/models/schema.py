from pydantic import BaseModel

class CommissionResult(BaseModel):
    rep_id: str
    name: str
    sales: float
    commission_rate: float
    commission: float
