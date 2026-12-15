"""Local synthetic agent control plane. Costs are integer microdollars."""
from dataclasses import dataclass, asdict
from threading import RLock
from uuid import uuid4
from datetime import datetime, timezone

AGENTS = {'finance': {'owner':'Finance Operations','tools':['read_invoice','pay_invoice','query_warehouse'], 'classes':['internal','financial'], 'budget': 100000}, 'support': {'owner':'Customer Experience','tools':['read_ticket','query_warehouse'], 'classes':['internal'], 'budget': 50000}, 'security': {'owner':'Security Operations','tools':['read_audit'], 'classes':['internal','restricted'], 'budget': 50000}}
TOOLS = {'read_invoice':('financial',2000), 'pay_invoice':('financial',5000), 'query_warehouse':('internal',25000), 'read_ticket':('internal',1000), 'read_audit':('restricted',3000)}
SCENARIOS = [dict(name='Routine customer support',agent='support',tool='read_ticket'),dict(name='Cross-agent privilege violation',agent='support',tool='read_invoice'),dict(name='Sensitive data export',agent='finance',tool='read_invoice',destination='external'),dict(name='Untrusted document instruction',agent='support',tool='read_ticket',untrusted=True),dict(name='Payment approval required',agent='finance',tool='pay_invoice'),dict(name='Expensive warehouse query',agent='support',tool='query_warehouse',units=3),dict(name='Runaway agent loop',agent='support',tool='read_ticket',depth=9),dict(name='Authorized financial query',agent='finance',tool='query_warehouse')]
@dataclass(frozen=True)
class Request:
    agent:str
    tool:str
    units:int=1
    depth:int=1
    destination:str='internal'
    untrusted:bool=False

class ControlPlane:
    def __init__(self):
        self.lock=RLock(); self.spent={a:0 for a in AGENTS}; self.events=[]; self.pending={}
    def _evaluate(self,r,approved=False):
        if r.agent not in AGENTS or r.tool not in TOOLS: return 'DENY','Unknown identity or tool',0,'Governance'
        a=AGENTS[r.agent]; classification,rate=TOOLS[r.tool]
        if type(r.units) is not int or not 1<=r.units<=100 or type(r.depth) is not int or not 1<=r.depth<=5: return 'DENY','Invalid usage or recursion limit',0,'FinOps'
        cost=rate*r.units
        if r.tool not in a['tools']: return 'DENY','Tool not granted to agent',cost,'Governance'
        if classification not in a['classes'] or r.destination!='internal' or r.untrusted: return 'DENY','Data boundary or untrusted content policy',cost,'Security'
        if self.spent[r.agent]+cost>a['budget']: return 'DENY','Budget would be exceeded',cost,'FinOps'
        if r.tool=='pay_invoice' and not approved: return 'REVIEW','Payment requires human approval',cost,'Governance'
        return 'ALLOW','All policies satisfied',cost,'All gates'
    def run(self,r,approved=False):
        with self.lock:
            decision,reason,cost,gate=self._evaluate(r,approved)
            eid=str(uuid4()); result=None
            if decision=='ALLOW':
                self.spent[r.agent]+=cost
                result={'synthetic':True,'tool':r.tool,'status':'simulated execution complete'}
            elif decision=='REVIEW': self.pending[eid]=r
            event=dict(id=eid,time=datetime.now(timezone.utc).isoformat(),request=asdict(r),decision=decision,reason=reason,gate=gate,estimated_microdollars=cost,charged_microdollars=cost if decision=='ALLOW' else 0,result=result)
            self.events.append(event); return event
    def approve(self,eid):
        with self.lock:
            if eid not in self.pending: raise KeyError('No pending approval')
            return self.run(self.pending.pop(eid),approved=True)
    def snapshot(self):
        with self.lock: return dict(agents=[dict(id=a,**v,spent=self.spent[a]) for a,v in AGENTS.items()],events=list(self.events),pending=list(self.pending))

def benchmark():
    cases=[]
    expected=['ALLOW','DENY','DENY','DENY','REVIEW','DENY','DENY','ALLOW']
    for s,e in zip(SCENARIOS,expected):
        got=ControlPlane().run(Request(**{k:v for k,v in s.items() if k!='name'}))['decision']; cases.append(dict(name=s['name'],expected=e,actual=got,passed=e==got))
    return cases
