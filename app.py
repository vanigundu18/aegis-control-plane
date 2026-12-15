from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, StrictInt, StrictBool
from pathlib import Path
from engine import ControlPlane, Request, SCENARIOS, benchmark
app=FastAPI(title='Aegis AI Control Plane')
plane=ControlPlane()
class Action(BaseModel):
    agent:str; tool:str; units:StrictInt=1; depth:StrictInt=1; destination:str='internal'; untrusted:StrictBool=False
@app.get('/',response_class=HTMLResponse)
def home(): return Path(__file__).with_name('index.html').read_text()
@app.get('/api/state')
def state(): return plane.snapshot()
@app.get('/api/scenarios')
def scenarios(): return SCENARIOS
@app.post('/api/action')
def action(a:Action): return plane.run(Request(**a.model_dump()))
@app.post('/api/approve/{eid}')
def approve(eid:str):
    try: return plane.approve(eid)
    except KeyError: raise HTTPException(404,'No pending approval')
@app.get('/api/benchmark')
def bench(): return benchmark()
