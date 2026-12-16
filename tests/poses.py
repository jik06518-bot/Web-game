"""Inspect deformed skin vertices and exercise transitions with the Vite dev server."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    page = browser.new_page()
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report = page.evaluate("""async () => {
      const {Fighter,fightersReady} = await import('/src/characters/fighter.ts');
      const {pose} = await import('/src/animation/pose.ts');
      const {attacks} = await import('/src/combat/rules.ts');
      const ids=[0,1,2,3,4,5,6,7,8,9];
      await fightersReady(...ids);
      return ids.map(id=>{
        const f=new Fighter(id,false,false,[0,2,4,1,3,5,6,6,2,1][id]);
        f.gear=[0,2,2,4,3,5,1,1,2,4][id];
        let time=0;
        if([3,5,6].includes(id) && !f.avatar.armor?.isSkinnedMesh) throw Error(id+' lost costume');
        if(id===4 && f.avatar.clips.size!==20) throw Error('Mech animation set changed');
        function advance(n){
          for(let frame=0;frame<n;frame++){
            f.tick(1/60);
            time+=1/60;
            pose(f,time,1/60);
          }
          f.root.updateMatrixWorld(true);
          if(f.gear){
            const anchor=f.avatar.kit.joint.J_Bip_R_Hand;
            const grip=anchor.getWorldPosition(f.p.clone());
            const prop=f.avatar.kit.prop.getWorldPosition(f.p.clone());
            if(grip.distanceTo(prop)>.054)throw Error(id+' gear lost wrist anchor');
          }
          f.root.traverseVisible(node=>{
            if(!node.matrixWorld.elements.every(Number.isFinite)) throw Error(id+' invalid transform '+node.name);
          });
        }
        let feet=[], height=[];
        const v=f.p.clone();
        for(let i=0;i<5;i++){
          advance(30);
          let low=Infinity,high=-Infinity;
          f.avatar.root.traverseVisible(node=>{
            if(!node.isMesh || !node.geometry.attributes.position)return;
            for(let j=0;j<node.geometry.attributes.position.count;j++){
              node.getVertexPosition(j,v).applyMatrix4(node.matrixWorld);
              low=Math.min(low,v.y);
              high=Math.max(high,v.y);
            }
          });
          feet.push(low);
          height.push(high-low);
        }
        f.guard=true;advance(10); f.guard=false;
        for(const speed of [2,8,22]) { f.v.z=speed;advance(30); }
        f.ground=false; f.v.y=8; advance(8); f.flight=true; advance(24);
        f.flight=false; f.ground=true; f.v.setScalar(0); f.act('land',.21);advance(20);
        for(const [key,[,duration,wind]] of Object.entries(attacks)){
          f.act(key,duration,wind);
          advance(Math.ceil(duration*60)+2);
        }
        f.dead=true;advance(60);f.avatar.dispose();
        return [id, Math.min(...feet), Math.max(...feet), Math.min(...height), Math.max(...height)];
      })
    }""")
    for row in report:
        print([round(x,3) for x in row])
    assert len(report)==10
    for actor, low, high, shortest, tallest in report:
        assert -.015 <= low <= high <= .015, ("foot contact", actor)
        assert 1.94 <= shortest <= tallest <= 2.4, ("idle height", actor)
    browser.close()
    print("PASS ten animated rigs, foot contact and standing height")
