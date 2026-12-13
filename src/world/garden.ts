import * as T from "three";

// Paint only two small atlases at load. Canopies share one instanced pass, even
// when the player circles the garden or sees the trees from above.
function painted(draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  draw(c.getContext("2d")!);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function garden(scene: T.Scene) {
  let seed = 976;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const texture = painted((c) => {
    for (let b = 0; b < 2; b++) {
      const ramp = b
        ? ["#154151", "#155d59", "#298456", "#66ab4c", "#aad954", "#edff8f"]
        : ["#833668", "#ba3f77", "#e85d89", "#ff8faa", "#ffbfd0", "#fff2e4"];
      c.save();
      c.translate(128 + 256 * b, 256);
      c.scale(1, 1.95);
      for (let i = 0; i < 190; i++) {
        const angle = rand() * Math.PI * 2,
          radius = Math.sqrt(rand()) * 96;
        const x = Math.cos(angle) * radius,
          y = Math.sin(angle) * radius * 0.87;
        const light = Math.max(
          0,
          Math.min(
            4,
            Math.floor(2.4 - y * 0.018 + x * 0.008 + rand() * 1.5 - 0.8),
          ),
        );
        c.fillStyle = ramp[light];
        c.beginPath();
        c.arc(x, y, 11 + rand() * 9, 0, Math.PI * 2);
        c.fill();
        for (let j = 0; j < 68; j++) {
          const a = rand() * Math.PI * 2,
            r = rand() * 23;
          const X = x + Math.sin(a) * r,
            Y = y + Math.cos(a) * r;
          c.fillStyle =
            ramp[
              Math.max(
                0,
                Math.min(5, light + Math.round((y - Y) / 25 + rand() - 0.5)),
              )
            ];
          c.beginPath();
          c.ellipse(
            X,
            Y,
            1.8 + rand() * 3.2,
            1.1 + rand() * 2.2,
            a,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
      }
      c.restore();
    }
  });
  const layers: number[][] = [];
  const time = { value: 0 };
  function cluster(
    x: number,
    y: number,
    z: number,
    r: number,
    pink: boolean,
    light: number,
  ) {
    layers.push([x, y, z, r, pink ? 0 : 1, light, rand() * 6.28]);
  }
  function finish() {
    const geo = new T.PlaneGeometry(1, 1);
    const mat = new T.MeshBasicMaterial({ map: texture, alphaTest: 0.47 });
    const tree = new T.InstancedMesh(geo, mat, layers.length);
    layers.forEach(([x, y, z, scale, type, light, phase], i) => {
      tree.setMatrixAt(
        i,
        new T.Matrix4().makeScale(scale, scale * 0.79, 1).setPosition(x, y, z),
      );
      tree.setColorAt(i, new T.Color(type, light, phase));
    });
    mat.onBeforeCompile = (s) => {
      s.uniforms.clock = time;
      s.vertexShader =
        "uniform float clock;\n" +
        s.vertexShader.replace(
          "#include <project_vertex>",
          `
        vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        vec2 leaf=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        leaf.x+=.085*sin(clock*1.72+instanceColor.b+uv.y);
        mvPosition.xy+=leaf;
        mvPosition.z+=instanceMatrix[0].x*.295;
        vMapUv.x=.5*(uv.x+instanceColor.r);
        vColor.rgb=vec3(instanceColor.g);
        gl_Position=projectionMatrix*mvPosition;
      `,
        );
    };
    scene.add(tree);
  }
  const petals = new T.InstancedMesh(
    new T.CircleGeometry(1, 5),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    112,
  );
  petals.frustumCulled = false;
  const drifting = Array.from({ length: petals.count }, (_, i) => {
    petals.setColorAt(i, new T.Color([0xff84aa, 0xffd5ec, 0xfff1de][i % 3]));
    return [
      rand() * 35 - 17,
      rand() * 12,
      rand() * 36 - 18,
      rand() * 6,
      0.02 + rand() * 0.046,
    ];
  });
  scene.add(petals);
  const leaf = new T.Object3D();
  function tick(t: number, quality: number) {
    time.value = t;
    petals.count = quality === 0 ? 0 : quality === 1 ? 38 : drifting.length;
    for (let i = 0; i < petals.count; i++) {
      const [x, y, z, a, r] = drifting[i];
      const k = t + a;
      leaf.position.set(
        ((x + t * 0.87 + 54) % 36) - 18 + 0.58 * Math.sin(k),
        12 - ((y + t * 0.83) % 12),
        z + 0.87 * Math.cos(k),
      );
      leaf.rotation.set(k * 2, a + k * 1.2, k * 0.74);
      leaf.scale.set(r * 1.25, r * 0.56, r);
      leaf.updateMatrix();
      petals.setMatrixAt(i, leaf.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
  }
  return { cluster, finish, tick };
}

export function pennant() {
  const map = painted((c) => {
    const grad = c.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#15356e");
    grad.addColorStop(0.4, "#147bb4");
    grad.addColorStop(1, "#12204b");
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 512);
    for (const [color, y] of [
      ["#6aeaff", 18],
      ["#fabb46", 30],
      ["#fff6bf", 454],
      ["#f0aa3a", 467],
    ] as const) {
      c.fillStyle = color;
      c.fillRect(0, y, 512, 7);
    }
    c.fillStyle = "#ffcc58";
    c.fillRect(18, 0, 7, 512);
    c.fillRect(487, 0, 7, 512);
    c.translate(256, 218);
    c.scale(1, 0.51);
    c.strokeStyle = "#ffeeba";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 0, 148, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#63fbff" : "#fff7dd";
      c.beginPath();
      c.moveTo(0, i % 2 ? 108 : 198);
      c.lineTo(-27, 35);
      c.lineTo(0, 65);
      c.lineTo(27, 35);
      c.fill();
      c.rotate(Math.PI / 4);
    }
  });
  const geo = new T.PlaneGeometry(1, 1, 6, 16);
  const p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++)
    p.setY(i, p.getY(i) + Math.abs(p.getX(i)) * 0.42 * (0.5 - p.getY(i)));
  const material = new T.MeshBasicMaterial({ map, side: T.DoubleSide });
  const time = { value: 0 };
  material.onBeforeCompile = (s) => {
    s.uniforms.time = time;
    s.vertexShader =
      "uniform float time;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
    vec3 transformed=position;
    transformed.z+=(.5-position.y)*(.24*sin(9.*position.y+time*3.+position.x*2.)+.3);
    transformed.x+=(.5-position.y)*.12*cos(time*2.+position.y*4.);
   `,
      );
  };
  return { geo, material, time };
}
