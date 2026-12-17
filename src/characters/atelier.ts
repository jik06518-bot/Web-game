import * as T from "three";

// Bind each plate to its actual joint. All trim, stones and metal share one draw
// and the source skin's bone texture. Coordinates are metres in VRoid T-pose.
export function costume(
  id: number,
  skin: T.SkinnedMesh,
  hat: number,
  fabric: number,
  rig: number,
) {
  const p: number[] = [],
    colors: number[] = [],
    joints: number[] = [],
    weights: number[] = [];
  const v = new T.Vector3(),
    c = new T.Color(),
    transform = new T.Matrix4();
  const skeleton = skin.skeleton;
  const gold = 0xffba46,
    pale = 0xffedb8,
    shadow = 0x131529,
    pearl = 0xc8e3ff,
    indigo = 0x2f457a;
  function piece(
    bone: string,
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    roll = 0,
    tilt = 0,
  ) {
    const joint = skeleton.bones.findIndex((b) => b.name === "J_Bip_" + bone);
    if (joint < 0) throw new Error("Unknown costume joint " + bone);
    transform.copy(skeleton.boneInverses[joint]).invert();
    geometry.rotateX(tilt).rotateZ(roll).translate(x, y, z);
    if (bone === "C_Head" && (hat === 3 || hat === 7)) {
      // Fit the crown to the hair envelope in head-local space. Keep the
      // original brim tilt, the wizard feathers and the top-hat badge together.
      const width = [1.09, 1, 1.22, 1.09, 1, 1.2, 1.09, 1, 1.09, 1][rig];
      const lift = [0.009, 0, 0.022, 0.014, 0, 0.033, 0.019, 0, 0.013, 0][rig];
      const scale = hat === 7 ? width : 1 + (width - 1) * 0.52;
      geometry.scale(scale, 1, scale).translate(0, lift, 0);
    }
    const pos = geometry.getAttribute("position");
    c.set(color);
    if (
      fabric &&
      [
        indigo,
        0x231733,
        0x8155d4,
        0x36235d,
        0x7245ba,
        0x283151,
        0xef5525,
      ].includes(color)
    ) {
      const value = c.getHSL({ h: 0, s: 0, l: 0 }).l;
      c.set(fabric).multiplyScalar(Math.min(1, value * 2.15));
    }
    for (let i = 0; i < (geometry.index?.count ?? pos.count); i++) {
      v.fromBufferAttribute(pos, geometry.index?.getX(i) ?? i).applyMatrix4(
        transform,
      );
      p.push(v.x, v.y, v.z);
      colors.push(c.r, c.g, c.b);
      joints.push(joint, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
    geometry.dispose();
  }
  function facet(
    bone: string,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
  ) {
    piece(
      bone,
      new T.OctahedronGeometry().scale(w, h, d),
      color,
      x,
      y,
      z,
      roll,
    );
  }
  function drum(
    bone: string,
    color: number,
    top: number,
    bottom: number,
    h: number,
    x: number,
    y: number,
    z: number,
    depth = 1,
    roll = 0,
  ) {
    piece(
      bone,
      new T.CylinderGeometry(top, bottom, h, 12).scale(1, 1, depth),
      color,
      x,
      y,
      z,
      roll,
    );
  }
  const head = "C_Head",
    chest = "C_UpperChest";
  const felt = 0x36235d,
    lining = 0x7245ba,
    stone = 0x4effe4;
  const iron = 0x283151,
    copper = 0xef5525;
  if (hat === 3) {
    // Bent asymmetric felt crown, brass binding, moonstone and a pair of feathers.
    const rows = [
      [0.02, 0.162, 0],
      [0.382, 0.171, 0],
      [0.386, 0.184, 0],
      [0.351, 0.19, 0],
      [0.189, 0.222, 0],
      [0.165, 0.266, 0.007],
      [0.157, 0.283, 0.01],
      [0.105, 0.365, 0.023],
      [0.068, 0.424, 0.068],
      [0.041, 0.452, 0.128],
      [0.016, 0.435, 0.19],
      [0.001, 0.389, 0.222],
    ];
    const pos: number[] = [],
      idx: number[] = [];
    for (let i = 0; i < rows.length; i++) {
      const [r, y, x] = rows[i];
      for (let j = 0; j <= 32; j++) {
        const a = (j * Math.PI) / 16,
          side = Math.sin(a);
        pos.push(
          x + side * r,
          y + 0.24 * r * r * Math.cos(a * 2 + 0.3) - side * r * 0.15,
          -r * Math.cos(a),
        );
        const k = pos.length / 3 - 1;
        if (i && j) idx.push(k - 34, k - 1, k, k - 34, k, k - 33);
      }
      if (i) {
        const strip = new T.BufferGeometry();
        strip.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        strip.setIndex(idx.splice(0));
        piece(
          head,
          strip,
          [
            lining,
            gold,
            shadow,
            felt,
            lining,
            gold,
            felt,
            felt,
            felt,
            lining,
            gold,
          ][i - 1],
          0,
          0,
          0,
        );
      }
    }
    facet(head, lining, -0.175, 0.339, -0.04, 0.035, 0.131, 0.021, 0.52);
    facet(head, stone, -0.22, 0.311, -0.035, 0.013, 0.106, 0.012, 0.9);
    for (const s of [-1, 1]) {
      facet(
        head,
        pale,
        s * 0.058,
        0.242,
        -0.174,
        0.032,
        0.011,
        0.01,
        -s * 0.28,
      );
    }
    facet(head, gold, 0, 0.242, -0.185, 0.046, 0.059, 0.018);
    facet(head, stone, 0, 0.242, -0.197, 0.029, 0.041, 0.015);
  } else if (hat === 6) {
    for (const s of [-1, 1]) {
      facet(
        head,
        gold,
        s * 0.115,
        0.104,
        -0.06,
        0.026,
        0.117,
        0.035,
        -0.49 * s,
      );
      facet(
        head,
        pale,
        s * 0.134,
        0.13,
        -0.058,
        0.013,
        0.106,
        0.021,
        -0.49 * s,
      );
      facet(
        head,
        gold,
        s * 0.134,
        0.093,
        -0.044,
        0.022,
        0.094,
        0.026,
        -0.92 * s,
      );
      facet(head, indigo, s * 0.111, 0.043, -0.07, 0.029, 0.042, 0.04);
      facet(head, 0x66faff, s * 0.119, 0.049, -0.101, 0.017, 0.021, 0.011);
    }
  } else if (hat === 5) {
    for (const s of [-1, 1]) {
      facet(head, iron, s * 0.098, 0.029, 0.003, 0.029, 0.054, 0.035);
      facet(head, copper, s * 0.12, 0.029, 0.003, 0.011, 0.035, 0.023);
    }
  } else if (hat === 7) {
    // The investigator's tilted hat now shares the same skin and draw as the coat.
    const tip = new T.Matrix4().makeRotationFromEuler(
      new T.Euler(0.08, 0, -0.12),
    );
    for (const [top, bottom, h, y, tint] of [
      [0.203, 0.208, 0.012, 0.166, 0x231733],
      [0.209, 0.209, 0.004, 0.163, 0xffcb72],
      [0.11, 0.128, 0.112, 0.224, 0x231733],
      [0.128, 0.131, 0.035, 0.193, 0x8155d4],
    ])
      piece(
        head,
        new T.CylinderGeometry(top, bottom, h, 32)
          .translate(0, y, 0)
          .applyMatrix4(tip),
        tint,
        0,
        0,
        0,
      );
    piece(
      head,
      new T.OctahedronGeometry(0.029)
        .translate(0, 0.194, -0.131)
        .applyMatrix4(tip),
      0xffd078,
      0,
      0,
      0,
    );
  }
  if (id === 3) {
    for (const s of [-1, 1]) {
      const upper = (s > 0 ? "R" : "L") + "_UpperArm";
      drum(
        upper,
        lining,
        0.087,
        0.091,
        0.074,
        s * 0.048,
        -0.014,
        0,
        1,
        (-s * Math.PI) / 2,
      );
      drum(
        upper,
        gold,
        0.092,
        0.093,
        0.013,
        s * 0.088,
        -0.014,
        0,
        1,
        (-s * Math.PI) / 2,
      );
    }
    drum("C_Neck", felt, 0.09, 0.183, 0.073, 0, -0.024, -0.02, 0.81);
    drum("C_Neck", gold, 0.179, 0.185, 0.01, 0, -0.06, -0.02, 0.81);
    facet(chest, gold, 0, 0.035, -0.15, 0.045, 0.066, 0.02);
    facet(chest, stone, 0, 0.035, -0.167, 0.026, 0.04, 0.018);
  } else if (id === 6) {
    // Sun court. A breastplate with a raised central keel, overlapping pauldrons,
    // articulated cuffs and half greaves. The crest leaves the face open.
    drum(chest, indigo, 0.161, 0.175, 0.218, 0, -0.018, -0.014, 0.87);
    drum(chest, pearl, 0.193, 0.144, 0.195, 0, -0.012, -0.033, 0.77);
    drum(chest, gold, 0.149, 0.14, 0.016, 0, -0.108, -0.033, 0.78);
    facet(chest, indigo, 0, -0.025, -0.17, 0.119, 0.118, 0.026);
    facet(chest, gold, 0, -0.019, -0.191, 0.068, 0.103, 0.018);
    facet(chest, pale, 0, -0.014, -0.203, 0.031, 0.064, 0.016);
    drum("C_Neck", shadow, 0.115, 0.176, 0.054, 0, -0.023, -0.018, 0.86);
    drum("C_Neck", gold, 0.126, 0.146, 0.014, 0, -0.011, -0.018, 0.88);
    for (const s of [-1, 1]) {
      const side = s > 0 ? "R_" : "L_";
      const arm = side + "UpperArm",
        wrist = side + "LowerArm",
        shin = side + "LowerLeg";
      for (let k = 0; k < 3; k++) {
        const x = s * (0.114 - 0.052 * k),
          r = 0.113 + k * 0.013;
        drum(
          arm,
          pearl,
          r,
          r - 0.012,
          0.061,
          x,
          -0.012,
          0,
          0.94,
          (s * Math.PI) / 2,
        );
        drum(
          arm,
          k === 1 ? indigo : gold,
          r + 0.001,
          r + 0.002,
          0.013,
          x + s * 0.026,
          -0.012,
          0,
          0.94,
          (s * Math.PI) / 2,
        );
      }
      facet(arm, indigo, 0.014 * s, 0.061, 0, 0.114, 0.087, 0.147);
      facet(arm, gold, 0.023 * s, 0.08, 0, 0.092, 0.082, 0.092);
      drum(
        wrist,
        indigo,
        0.082,
        0.109,
        0.166,
        s * 0.137,
        -0.021,
        -0.006,
        0.94,
        (-s * Math.PI) / 2,
      );
      for (const u of [0.065, 0.19, 0.218])
        drum(
          wrist,
          gold,
          0.119 - u * 0.14,
          0.119 - u * 0.14,
          0.014,
          s * u,
          -0.021,
          -0.006,
          0.96,
          (-s * Math.PI) / 2,
        );
      facet(wrist, pearl, s * 0.133, 0.066, 0, 0.136, 0.045, 0.074);
      drum(shin, indigo, 0.081, 0.055, 0.315, -s * 0.009, -0.218, 0.02, 1.19);
      drum(shin, gold, 0.083, 0.081, 0.02, -s * 0.008, -0.061, 0.018, 1.22);
      facet(shin, pearl, -s * 0.008, -0.18, -0.066, 0.076, 0.21, 0.043);
      facet(shin, gold, 0, -0.029, -0.081, 0.042, 0.074, 0.018);
    }
  } else if (id === 5) {
    // Furnace team. Copper forearm guards, rank bands and a padded collar.
    drum("C_Neck", iron, 0.128, 0.182, 0.106, 0, -0.017, -0.018, 0.85);
    drum("C_Neck", copper, 0.128, 0.136, 0.018, 0, 0.031, -0.018, 0.85);
    for (const s of [-1, 1]) {
      const side = s > 0 ? "R_" : "L_",
        wrist = side + "LowerArm";
      drum(
        side + "UpperArm",
        iron,
        0.119,
        0.113,
        0.07,
        s * 0.123,
        -0.035,
        -0.014,
        1,
        (-s * Math.PI) / 2,
      );
      for (const t of [0.1, 0.131])
        drum(
          side + "UpperArm",
          copper,
          0.123,
          0.119,
          0.014,
          s * t,
          -0.035,
          -0.014,
          1,
          (-s * Math.PI) / 2,
        );
      drum(
        wrist,
        iron,
        0.088,
        0.104,
        0.193,
        s * 0.154,
        -0.019,
        -0.02,
        1.05,
        (-s * Math.PI) / 2,
      );
      for (const t of [0.056, 0.083, 0.207, 0.246])
        drum(
          wrist,
          t < 0.07 || t > 0.23 ? copper : gold,
          0.119 - t * 0.093,
          0.119 - t * 0.093,
          0.02,
          s * t,
          -0.019,
          -0.02,
          1.04,
          (-s * Math.PI) / 2,
        );
      facet(wrist, copper, s * 0.146, 0.085, -0.015, 0.105, 0.038, 0.083);
      facet(wrist, pale, s * 0.142, 0.115, -0.015, 0.065, 0.013, 0.029);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geo.computeVertexNormals();
  const mesh = new T.SkinnedMesh(
    geo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      metalness: id === 3 ? 0.04 : 0.24,
      roughness: id === 3 ? 0.72 : 0.38,
    }),
  );
  mesh.name = "AstralCostume";
  mesh.frustumCulled = false;
  mesh.bind(skeleton, skin.bindMatrix);
  skin.parent!.add(mesh);
  return mesh;
}
