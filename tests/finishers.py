"""Finite energy, real equipment and a controlled opponent. No simulated hit callbacks."""
import os,shutil
from playwright.sync_api import sync_playwright
from combat_scene import setup

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":800,"height":420},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:550]) if m.type=="error" else None)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    setup(page)
    if os.getenv("BODY"):
        page.evaluate("""async body=>{
          const {cfg}=await import('/src/save/profile.ts');
          const {appearance}=await import('/src/save/appearance.ts');
          for(let id=0;id<10;id++)cfg.looks[id]=appearance(id,{body,coat:2,hair:3});
        }""",os.environ["BODY"])
    rows=page.evaluate("""async()=>{
      const rows=[];
      window.capture=async(foe,distance)=>{
        await begin(0,undefined,distance,foe);
        let last=0;
        for(let i=0;i<80;i++){
          if(i===7 || (b.stats.attempts===1&&b.chain.hits===1&&b.freeze<=0&&p.timer<.068))g.input.press("KeyJ");
          if(b.chain.ready&&b.freeze<=0&&p.timer<.067)g.input.press("KeyK");
          advance(1);g.input.down.clear();
          if(last===b.stats.hits)continue;
          last=b.stats.hits;
          const pos=(a,name)=>a.avatar.joint["J_Bip_"+name].getWorldPosition(p.p.clone()).sub(p.p);
          const d=v=>v.toArray().map(x=>+x.toFixed(2)).join('/');
          const chest=pos(e,"C_Chest"),upper=pos(e,"C_UpperChest"),s=p.action==="left"?"L_":"R_";
          const shoulder=pos(p,s+"UpperArm"),wrist=pos(p,s+"Hand");
          const center=wrist.clone().add(p.p);
          const surface=(actor,r)=>{
            const vertices=[],v=p.p.clone();
            actor.root.updateMatrixWorld(true);
            for (const mesh of actor.avatar.meshes) {
              if(!mesh.isSkinnedMesh||mesh.material.side===1)continue;
              for(let i=0;i<mesh.geometry.attributes.position.count;i++){
                mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
                if(v.distanceToSquared(center)<r*r)vertices.push(v.clone());
              }
            }
            return vertices;
          }
          const fist=surface(p,.245), torso=surface(e,.58);
          let min=10;
          for(const pt of fist)for(const v of torso)min=Math.min(pt.distanceToSquared(v),min);
          rows.push([foe,distance,p.action,+wrist.distanceTo(chest).toFixed(3),Math.round(1000*Math.sqrt(min))]);

        }
      };
      for(let foe of [1,5,9])await capture(foe,2.52);
      return rows;
    }""")
    assert len(rows)==9 and all(r[-1]<=45 for r in rows),rows
    print("PASS 9 fist contacts, maximum nearest vertex separation",max(r[-1] for r in rows),"mm",flush=True)
    result=page.evaluate("""async()=>{
      const {cfg}=await import('/src/save/profile.ts');
      const {finisherName}=await import('/src/config/skills.ts');
      const labels=new Set(),rows=[];
      window.pair=()=>{
        tap('J');until(()=>b.chain.hits===1);
        until(()=>!p.busy);
        tap('J');until(()=>b.chain.ready);
        check(b.stats.hits===2 && !b.finishers,'premature finish');
      };
      for(let id=0;id<10;id++){
        await begin(id,undefined,[1,2,3,4,8,9].includes(id)?7.4:2.2);
        p.meter=0;p.stamina=10;
        if(id===8)p.blink=p.dash=3;
        if(id===7)e.setForm(2);
        pair();
        labels.add(finisherName(p.finisher));
        const start=e.hp, beforeStamina=p.stamina;
        tap('K');until(()=>p.action==='finish');
        check(!b.chain.hits&&!b.finishers,'window reused');
        if(id===6){e.stun=0;e.guard=true;e.blockTime=1;e.act('block',2)}
        until(()=>b.finishers>0);
        const damage=start-e.hp;
        check(damage>15 && damage<54 && b.stats.hits===3,'damage '+damage);
        if(id===0)check(p.meter===63,'pulse meter');
        if(id===1){until(()=>b.stats.hits===4);check(!b.chain.hits,'echo primed next hit')}
        if(id===2)check(b.chaseWindow>0 && e.v.y>10,'moonrise');
        if(id===3)check(p.hp===45,'lifebloom');
        if(id===4)check(p.inv>.5,'shield');
        if(id===5)check(e.v.y>7,'aftershock');
        if(id===6)check(!e.guard&&!e.stamina&&p.stamina>=beforeStamina+24,'shield split');
        if(id===7)check(!e.energy&&e.seal>1&&!e.form,'silence');
        if(id===8)check(!p.blink&&!p.dash&&e.v.length()>18,'wind');
        if(id===9)check(e.stasis>.59&&e.v.length()===0,'clock');
        tick(122);
        check(b.finishers===1 && !b.chain.hits && !p.inv && !e.stasis && !e.seal,'effect leaked');
        rows.push(Math.round(damage));
      }
      check(labels.size===10,'duplicate name');
      return rows;
    }""")
    print("PASS ten native J J K finishers, final hit damage",result,flush=True)
    page.evaluate("""async()=>{
      await begin(4);pair();until(()=>b.freeze<=0);
      tap("K");check(b.chain.queued&&!g.input.queue.has('KeyK'),'slow weapon lost K');
      until(()=>b.finishers===1);
      await begin(0);pair();tick(70);
      check(!b.chain.hits,'expired window');tap('K');check(p.action==='launch','normal K');
      await begin(0);pair();const target=e;
      b.enemy=null;b.enemy=target;check(!b.chain.hits,'replaced target');
      await begin(0);pair();g.backpack(1);g.backpack(0);check(!b.chain.hits,'swapped back');
      await begin(0);tap('J');until(()=>b.chain.hits===1);
      until(()=>!p.busy);e.inv=1;tap('J');tick(14);
      check(!b.chain.hits,'invulnerability');
      await begin(0);e.guard=true;e.blockTime=1;e.act("block",2);
      tap('J');tick(19);check(!b.chain.hits,'guard');
      await begin(0,undefined,15);tap('J');tick(22);check(!b.chain.hits,'miss');
      await begin(3);pair();until(()=>!p.busy);e.inv=1;tap("K");tick(46);
      check(!b.finishers && p.hp===35,'miss heal');
      await begin(0);pair();until(()=>!p.busy);e.guard=true;e.blockTime=1;e.stun=0;e.act('block',2);
      tap('K');tick(35);check(!b.finishers,'blocked finisher');
      await begin(6);pair();until(()=>!p.busy);tap("K");until(()=>p.timer<p.duration-.11);
      e.guard=true;e.blockTime=0;e.stun=0;e.act('block',2);
      tick(16);check(!b.finishers && e.stamina>0,'parry must beat shield split');
      await begin(0);tap("L");tick(34);check(b.stats.hits===1 && !b.chain.hits,'L is not J');
      await begin(0);tap("E");tick(39);check(b.stats.hits===1 && !b.chain.hits,'E is not J');
      await begin(3,undefined,11);tap("J");until(()=>b.shots.length);
      g.backpack(1);g.backpack(4);tick(45);check(!b.chain.hits,'old projectile');
      await begin(2,undefined,4,4);e.special=2;tap("J");tick(55);
      check(!b.chain.hits&&p.hp<35,'reflected bolt');
      await begin(3,0);pair();tap("K");until(()=>b.finishers===1);check(p.hp===35,'custom class applied native heal');
      await begin(2);pair();tap('K');until(()=>b.finishers>0);tick(13);tap('J');until(()=>b.following);check(p.flight,'moonrise chase');
      await begin(0);g.input.press('KeyJ');until(()=>b.stats.hits===4);g.input.down.clear();
      check(!b.finishers&&b.chaseWindow>0,'held J chain changed');
      await begin(0);pair();await begin(0);check(!b.chain.hits&&!b.finishers,'round reset');
      g.stop();
    }""")
    assert not errors,errors
    print("PASS expiry, interruption, defence, misses, normal and reflected projectiles, loadout, pursuit, reset")
    browser.close()
