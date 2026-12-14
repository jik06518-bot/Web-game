"""Measure world-space ankle drift during support on a straight, level path."""
import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    page = browser.new_page()
    page.goto(os.getenv("DEV_URL", "http://localhost:5173/"))
    report = page.evaluate("""async () => {
      const {Fighter,fightersReady} = await import('/src/characters/fighter.ts');
      const {pose} = await import('/src/animation/pose.ts');
      const ids=[0,1,2,7,8,9], results=[];
      await fightersReady(...ids);
      for(const id of ids){
        const f=new Fighter(id);
        const feet=['L','R'].map(s=>f.avatar.joint['J_Bip_'+s+'_Foot']);
        const ankle=f.avatar.baseAnkle*f.root.scale.y;
        for(const [x,z] of [[0,2],[0,7],[0,-4],[4,0]]){
          const prev=feet.map(()=>f.p.clone()), pos=f.p.clone();
          f.v.set(x,0,z);
          let contacts=0, slip=0, min=1;
          for(let i=0;i<180;i++){
            f.p.addScaledVector(f.v,1/60);
            pose(f,i/60,1/60);
            feet.forEach((foot,k)=>{
              foot.getWorldPosition(pos);
              if(i>=60){
                min=Math.min(min,pos.y-ankle);
                if(Math.max(pos.y,prev[k].y)<ankle+.025){
                  contacts++; slip+=Math.hypot(pos.x-prev[k].x,pos.z-prev[k].z);
                }
              }
              prev[k].copy(pos)
            })
          }
          results.push([id,x,z,contacts,slip*60/Math.max(1,contacts),min]);
        }
        f.p.set(0,6,-.44);
        f.wall={normal:f.p.clone().set(0,0,-1)};
        f.ground=false;
        f.v.set(0,7,0);
        const point=f.p.clone();
        for(let i=0;i<120;i++){
          pose(f,i/60,1/60);
          if(i<30)continue;
          for(const s of ['L','R']){
            for(const bone of ['Hand','LowerLeg','Foot']){
              f.avatar.joint['J_Bip_'+s+'_'+bone].getWorldPosition(point);
              if(!(point.z<0) || (bone==='Hand' && point.z<-.16))
                throw Error([id,s,bone,point.z]);
            }
          }
        }
        f.v.setScalar(0);
        const phase=f.stride;
        for(let i=0;i<60;i++) pose(f,i/60,1/60);
        if(Math.abs(f.stride-phase)>1e-6)throw Error('stationary wall motion');
        f.avatar.dispose();
      }
      return results
    }""")
    browser.close()
    for i in range(4):
        rows=report[i::4]
        print(rows[0][1:3], 'min support frames', min(r[3] for r in rows),
              'mean drift (m/s)', round(sum(r[4] for r in rows)/len(rows),3),
              'worst ankle dip (m)',round(min(r[5] for r in rows),3))
        for row in rows:
            assert row[3] >= 60 and row[4] < .55 and row[5] > -.01, row
    print('PASS six humanoids, four directions and wall grip')
