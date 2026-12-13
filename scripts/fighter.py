"""Generate articulated, palette-addressable glTF fighters. Metres, +Y up, +Z forward."""
import math as m, json, struct, random, pathlib
out=pathlib.Path('public/assets')
def node(name,parent=None,x=0,y=0,z=0):
    global part
    part=len(nodes)
    nodes.append(dict(name=name,translation=[x,y,z]))
    if parent is not None: nodes[parent].setdefault('children',[]).append(part)
    data.append(([],[],[],[]))
    return part
def loft(c,sections,n=12):
    # section = y, horizontal and sagittal radii, optional lateral/forward offsets
    pos,nor,col,idx=data[part]
    n=max(4,n//2) if low else n
    base=len(pos)
    def pt(i,j):
        a,b,d,x,z=(list(sections[i])+[0,0])[:5]
        return (x+b*m.sin(j*m.tau/n),a,z+d*m.cos(j*m.tau/n))
    for i in range(len(sections)):
        for j in range(n):
            pos.append(pt(i,j)); col.append([c/32,0])
            a,b,d=[v-w for v,w in zip(pt(i,j+1),pt(i,j-1))]
            x,y,z=[v-w for v,w in zip(pt(min(i+1,len(sections)-1),j),pt(max(i-1,0),j))]
            vec=(b*z-d*y,d*x-a*z,a*y-b*x)
            le=m.hypot(*vec)
            nor.append([v/le for v in vec] if le else [0,1,0])
            if i:
                u=base+i*n+j; v=base+i*n+(j+1)%n
                idx.extend([u-n,v-n,u,v-n,v,u])
    for i in range(1,n-1):
        a=base+(len(sections)-1)*n
        idx.extend([base,base+i+1,base+i,a,a+i,a+i+1])
def ball(c,x,y,z,w,h,d,n=10):
    loft(c,[(y+h*m.sin(t),max(.0001,w*m.cos(t)),max(.0001,d*m.cos(t)),x,z) for t in [-1.56,-.88,-.43,0,.43,.88,1.56]],n)
def band(c,y,h,r,d,z=0):
    loft(c,[(y,r,d,0,z),(y+h,r,d,0,z)])
def build():
    # 0 ink 1 navy 2 jacket 3 yellow 4 skin 5 hair 6 streak 7 eyes 8 steel 9 white 10 hair light
    hips=node('Hips',None,0,1.04)
    ball(1,0,.018,0,.202,.15,.142)
    band(0,.045,.086,.19,.15)
    band(3,.065,.016,.195,.154)
    ball(8,0,.092,.148,.054,.04,.012,6)
    body=node('Spine',hips,0,.12)
    loft(1,[(-.04,.164,.13),(.13,.16,.12),(.335,.247,.155),(.438,.24,.122),(.48,.1,.086)])
    loft(2,[(.022,.215,.163),(.068,.206,.158),(.16,.18,.143),(.364,.26,.17),(.432,.26,.15),(.47,.154,.13)])
    band(1,.025,.038,.216,.164)
    for s in [-1,1]:
        loft(0,[(.035,.04,.012,s*.033,.159),(.146,.045,.014,s*.044,.141),(.364,.053,.015,s*.05,.166),(.46,.058,.022,s*.065,.124)])
        loft(1,[(.052,.035,.01,s*.108,-.14),(.16,.033,.011,s*.102,-.125),(.36,.043,.012,s*.17,-.13),(.446,.043,.011,s*.157,-.119)])
    # shooting star on jacket
    loft(1,[(.09,.006,.003,0,-.153),(.235,.134,.023,0,-.147),(.39,.115,.013,0,-.16)],6)
    for c,w,h in [(3,.11,.14),(9,.048,.075)]:
        z=-.174 if c==3 else -.18
        loft(c,[(.24-h,.001,.001,-.034,z),(.218,.026,.004,0,z),(.24,w,.004,0,z),(.26,.024,.004,0,z),(.24+h,.001,.001,.031,z)],6)
    band(4,.436,.148,.089,.092)
    loft(3,[(.404,.135,.17,0,.021),(.462,.201,.19),(.522,.178,.166),(.562,.129,.143)])
    ball(3,.083,.46,-.162,.08,.063,.071)
    tail=body
    for i in range(5):
        tail=node('Scarf'+str(i),tail,.08 if not i else 0,.46 if not i else -.183,-.18 if not i else 0)
        loft(3,[(-.2,.008 if i==4 else .076,.012,.044 if i==4 else 0),(-.116,.075,.016),(0,.073,.018)],8)
        band(1,-.162,.024,.06,.018) if i==3 else None
    head=node('Head',body,0,.562,.012)
    loft(4,[(-.024,.018,.033,0,.089),(.017,.086,.105,0,.043),(.074,.133,.137,0,.021),(.14,.143,.143,0,.011),(.215,.148,.142),(.28,.11,.116),(.31,.044,.064)],20)
    ball(4,0,.075,.155,.014,.017,.015,6)
    ball(0,0,.037,.151,.032,.0025,.002)
    for s in [-1,1]:
        ball(4,s*.142,.094,-.006,.026,.046,.023)
        ball(3,s*.15,.051,.003,.009,.019,.008,6)
        ball(9,s*.063,.114,.139,.05,.024,.016)
        ball(7,s*.055,.115,.153,.017,.022,.006)
        ball(0,s*.055,.115,.158,.008,.015,.003)
        ball(9,s*.06,.122,.161,.004,.004,.002)
        for y in [.115,.142]:
            loft(0,[(y,.004,.003,s*.013,.159),(y+.013,.033,.005,s*.054,.155),(y+.032,.018,.004,s*.101,.134),(y+.039,.001,.001,s*.125,.122)],8)
    hair=node('Hair',head,0,.158,-.01)
    ball(5,0,.044,-.029,.184,.174,.18,16)
    rng=random.Random(18)
    for i in range(20 if not low else 12):
        t=i*2.4; x=m.sin(t); z=m.cos(t)
        h=rng.uniform(.14,.27); y=.085 if i<9 else (.013 if i<15 else -.064)
        if z>.53 and y<.05:continue
        loft(10 if i%4==0 else 5,[(y-.06,.064,.066,x*.104,z*.104-.026),(y+.024,.081,.075,x*.149,z*.149-.026),(y+h*.69,.037,.045,x*.216-.051,z*.202-.084),(y+h,.001,.001,x*.293-.104,z*.25-.152)],7)
    for i in range(-3,4):
        x=i*.047
        loft(5, [(-.058-abs(i)*.02,.001,.001,x-.051,.191-abs(x)*.39),(.034,.043,.034,x,.173-abs(x)*.35),(.127,.047,.045,x+.038,.104-abs(x)*.25),(.188,.026,.02,x+.036,.031)],7)
    loft(6,[(-.092,.001,.001,.038,.178),(.03,.022,.012,.084,.182),(.118,.017,.014,.119,.124),(.193,.001,.002,.123,.039)],6)
    for s,side in [(-1,'R'),(1,'L')]:
        arm=node('Arm'+side,body,.244*s,.383)
        loft(2,[(-.241,.08,.078),(-.214,.106,.104),(-.14,.097,.1),(-.047,.118,.123),(.034,.103,.108),(.076,.046,.054)])
        band(1,-.237,.043,.102,.107)
        band(3,-.202,.013,.105,.106)
        ball(1,.099*s,-.073,0,.022,.08,.086)
        ball(3,.119*s,-.073,0,.006,.062,.025,6)
        ball(4,0,-.253,0,.073,.11,.069)
        lower=node('Elbow'+side,arm,0,-.314)
        loft(4,[(-.244,.045,.047),(-.083,.076,.073),(-.03,.074,.071),(.024,.056,.055)])
        loft(0,[(-.277,.06,.063),(-.207,.066,.071),(-.122,.086,.082)])
        band(3,-.153,.026,.086,.086)
        band(8,-.25,.012,.067,.07)
        hand=node('Hand'+side,lower,0,-.264)
        ball(1,0,-.062,.012,.065,.089,.076)
        for j in range(4 if not low else 1):
            ball(4,-.038*s,-.087,(j-1)*.029,.038,.037,.018)
        ball(0,-.044*s,-.05,.057,.032,.048,.035)
        thigh=node('Leg'+side,hips,.106*s,-.004)
        loft(1,[(-.48,.078,.09),(-.34,.101,.117),(-.211,.113,.126),(-.086,.12,.134),(.042,.101,.112)])
        band(0,-.271,.062,.117,.127)
        if s==1:
            band(3,-.249,.013,.119,.13)
            ball(0,.104,-.185,0,.041,.092,.089,6)
        calf=node('Knee'+side,thigh,0,-.461)
        loft(1,[(-.441,.067,.072),(-.311,.076,.08,0,-.021),(-.14,.104,.104,0,-.023),(-.05,.092,.103),(.039,.084,.084)])
        band(0,-.3,.082,.093,.106,-.023)
        band(2,-.37,.071,.089,.095,-.018)
        foot=node('Foot'+side,calf,0,-.466)
        loft(2,[(-.097,.094,.17,0,.052),(-.038,.091,.162,0,.053),(.018,.083,.108,0,.017),(.105,.081,.091)])
        band(0,-.111,.03,.095,.173,.052)
        band(3,-.089,.018,.096,.173,.052)
        band(1,.037,.048,.091,.101)
def save(file):
    buf=bytearray();views=[];acc=[];meshes=[]
    def add(values,d,fmt='f'):
        while len(buf)%4:buf.append(0)
        raw=b''.join(struct.pack('<'+str(d)+fmt,*v) for v in values)
        views.append(dict(buffer=0,byteLength=len(raw),byteOffset=len(buf)))
        buf.extend(raw)
        acc.append(dict(bufferView=len(views)-1,count=len(values),type={1:'SCALAR',2:'VEC2',3:'VEC3'}[d],componentType=5126 if fmt=='f' else 5123,min=list(map(min,zip(*values))),max=list(map(max,zip(*values)))))
        return len(acc)-1
    for i,(p,n,c,idx) in enumerate(data):
        nodes[i]['mesh']=len(meshes)
        meshes.append(dict(primitives=[dict(attributes=dict(POSITION=add(p,3),NORMAL=add(n,3),TEXCOORD_0=add(c,2)),indices=add([[v] for v in idx],1,'H'))]))
    while len(buf)%4:buf.append(0)
    doc=dict(asset=dict(version='2.0',generator='Astral Atelier'),scene=0,scenes=[dict(nodes=[0])],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
    js=json.dumps(doc,separators=(',',':')).encode()
    js+=b' '*(-len(js)%4)
    file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(js)+len(buf)+28,len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    print(file,sum(len(d[3])//3 for d in data),'triangles')
for low in [True,False]:
    nodes=[];data=[]
    build();save(out/('astral-low.glb' if low else 'astral.glb'))
