import unittest
from concurrent.futures import ThreadPoolExecutor
from engine import ControlPlane,Request,benchmark
class TestPolicy(unittest.TestCase):
    def test_scenarios(self): self.assertTrue(all(x['passed'] for x in benchmark()))
    def test_approval_once(self):
        p=ControlPlane(); e=p.run(Request('finance','pay_invoice')); self.assertEqual(e['decision'],'REVIEW'); self.assertEqual(p.approve(e['id'])['decision'],'ALLOW'); self.assertRaises(KeyError,p.approve,e['id'])
    def test_concurrent_budget(self):
        p=ControlPlane()
        with ThreadPoolExecutor(max_workers=8) as ex: results=list(ex.map(lambda _:p.run(Request('support','query_warehouse')),range(20)))
        self.assertEqual(sum(x['decision']=='ALLOW' for x in results),2); self.assertEqual(p.spent['support'],50000)
    def test_denied_not_charged(self):
        p=ControlPlane(); self.assertEqual(p.run(Request('support','read_invoice'))['charged_microdollars'],0)
    def test_invalid_units(self):
        for n in [-1,0,True,1.5,101]: self.assertEqual(ControlPlane().run(Request('support','read_ticket',units=n))['decision'],'DENY')
    def test_unknown(self): self.assertEqual(ControlPlane().run(Request('unknown','read_ticket'))['decision'],'DENY')
    def test_approval_rechecks_budget(self):
        p=ControlPlane(); e=p.run(Request('finance','pay_invoice')); p.run(Request('finance','query_warehouse',units=4)); self.assertEqual(p.approve(e['id'])['decision'],'DENY')
if __name__=='__main__': unittest.main()
