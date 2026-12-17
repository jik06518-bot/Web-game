"""Measure the skinned shoes themselves. An ankle can be level above a buried toe."""
import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
    page=browser.new_page()
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    result=page.evaluate("""async()=>{
      const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
      const {pose}=await import('/src/animation/pose.ts'),{humanoidIds}=await import('/src/config/catalog.ts');
      await fightersReady(...humanoidIds);
      const rows=[];
      for(const id of humanoidIds){
        const f=new Fighter(id),buf=f.p.clone(),shoes=[];
        f.roaming=true;
        f.root.updateMatrixWorld(true);
        for(const mesh of f.avatar.meshes){
          if(!mesh.isSkinnedMesh||mesh.material.side===1)continue;
          for(let k=0;k<mesh.geometry.attributes.position.count;k++){
            mesh.getVertexPosition(k,buf).applyMatrix4(mesh.matrixWorld);
            if(buf.y<.28)shoes.push([mesh,k]);
          }
        }
        if(!shoes.length)throw Error('Missing sole vertices');
        for(const speed of [1.7,7,23]){
          const low=[],steps=[],lift=[0,0];
          f.v.z=speed;
          for(let i=0;i<165;i++){
            f.p.addScaledVector(f.v,1/60);
            pose(f,i/60,1/60);
            if(i<40)continue;
            f.root.updateMatrixWorld(true);
            const ground=[99,99];
            for(const [mesh,k] of shoes){
              mesh.getVertexPosition(k,buf).applyMatrix4(mesh.matrixWorld);
              const idx=+(buf.x>0);
              ground[idx]=Math.min(ground[idx],buf.y);
            }
            if(f.movement.stepSide)steps.push(f.movement.stepSide);
            for(let k=0;k<2;k++)lift[k]=Math.max(lift[k],ground[k]);
            low.push(Math.min(...ground));
          }
          if(steps.length<4||steps.some((s,i)=>s===steps[i-1]))throw Error('Unpaired footfalls '+id);
          const mm=Math.round(Math.min(...low)*1000);
          rows.push({id,speed,mm,contact:Math.round(Math.max(...low)*1000),lift:Math.min(...lift),count:steps.length});
        }
        f.avatar.dispose();
      }
      return rows
    }""")
    for row in result:
        assert row['mm']>=-5 and .113<row['lift']<.62,row
        if row['speed']<2:assert row['contact']<=10,row
    print('PASS 27 walks and runs, alternating footfalls, worst toe depth',-min(row['mm'] for row in result),'mm')
    browser.close()
