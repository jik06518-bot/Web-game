#!/usr/bin/env python3
"""Offline, read-only catalog lookup. Results are candidates, never license approval."""
import argparse,csv,hashlib,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
 p=argparse.ArgumentParser(description=__doc__); p.add_argument('--route'); p.add_argument('--query'); p.add_argument('--id'); p.add_argument('--category'); p.add_argument('--limit',type=int,default=3); p.add_argument('--list-routes',action='store_true'); p.add_argument('--compact',action='store_true',help='Return only decision-critical fields'); a=p.parse_args()
 routes=json.loads((ROOT/'references/route-index.json').read_text(encoding='utf-8'))
 if a.list_routes: print(', '.join(routes)); return
 if a.route and a.route not in routes: p.error('Unknown route; use --list-routes')
 if not any((a.route,a.query,a.id,a.category)): p.error('Supply a filter or --list-routes')
 with (ROOT/'references/source-catalog.csv').open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
 if not 1<=a.limit<=len(rows): p.error(f'limit must be 1..{len(rows)}')
 result=[]
 for r in rows:
  if a.id and a.id.casefold() not in [x.strip().casefold() for x in r['source_id'].split('/')]: continue
  if a.category and a.category!=r['category']: continue
  if a.query and not all(q.casefold() in ' '.join(r.values()).casefold() for q in a.query.split()): continue
  rank=0
  if a.route:
   m=[i for i,s in enumerate(routes[a.route]) if s.casefold() in r['url'].casefold()]
   if not m: continue
   rank=min(m)
  r['key']=hashlib.sha256(r['url'].encode()).hexdigest()[:16]
  result.append((rank,r))
 result.sort(key=lambda t:(t[0],{'P0':0,'P1':1,'P2':2,'P3-R':3}.get(t[1]['priority_initial'],4)))
 if a.route=='2d': print('Use the existing 2D runtime or references/playbooks/2d.md; no dedicated source row. See routes.md.',file=sys.stderr)
 candidates=[r for _,r in result[:a.limit]]
 if a.compact:
  keys=('key','source_id','name','url','priority_initial','reuse_target','exclude','license_status')
  candidates=[{k:r[k] for k in keys} for r in candidates]
 print(json.dumps({'matched':len(result),'returned':len(candidates),'candidates':candidates},ensure_ascii=False,indent=None if a.compact else 2))
if __name__=='__main__': main()
