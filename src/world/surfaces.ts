import * as T from "three";

/** Reusable hand-drawn patterns. Generated once, mipmapped for oblique views. */
export function surfaces() {
  let seed = 804;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function map(draw: (c: CanvasRenderingContext2D) => void) {
    const bitmap = document.createElement("canvas");
    bitmap.width = bitmap.height = 512;
    draw(bitmap.getContext("2d")!);
    const texture = new T.CanvasTexture(bitmap);
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  }
  const facade = map((c) => {
    const grad = c.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#ecfbff");
    grad.addColorStop(0.57, "#7abdf0");
    grad.addColorStop(1, "#203661");
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 10; row++) {
      for (let i = 0; i < 8; i++) {
        c.fillStyle =
          random() > 0.9
            ? "#ffeac9"
            : "rgba(35,66,103," + random() * 0.46 + ")";
        c.fillRect(i * 64, row * 51, 64, 48);
        c.fillStyle = "#132f51aa";
        c.fillRect(i * 64, row * 51, 4, 50);
        c.fillRect(i * 64, row * 51, 62, 7);
        c.fillStyle = "#edfcff9c";
        c.fillRect(i * 64 + 5, row * 51, 1.5, 50);
      }
    }
    c.transform(1, 0, -0.45, 1, 0, 0);
    c.fillStyle = "#bcfaff4a";
    c.fillRect(170, 0, 54, 512);
    c.fillRect(237, 0, 14, 512);
    c.fillRect(512, 0, 85, 512);
  });
  const stone = map((c) => {
    c.fillStyle = "#f3f5ff";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.strokeStyle = "#b7c9dc";
        c.lineWidth = 1.6;
        c.strokeRect(128 * i, 128 * j, 128, 128);
        c.strokeStyle = "#ffffff";
        c.strokeRect(128 * i + 2, 128 * j + 2, 124, 124);
      }
    // Light bevels around inset stone tiles and tiny brass anchor studs.
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.save();
        c.translate(i * 128, j * 128);
        c.fillStyle = (i + j) % 3 === 1 ? "#a4bee422" : "#ffffff34";
        c.fillRect(4, 4, 120, 120);
        c.strokeStyle = "#779dcc57";
        c.lineWidth = 1.2;
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.moveTo(6, 23);
          c.lineTo(23, 6);
          c.stroke();
          c.fillStyle = "#a1885c88";
          c.fillRect(6, 6, 4, 4);
          c.translate(128, 0);
          c.rotate(Math.PI / 2);
        }
        c.restore();
      }
    for (let i = 0; i < 6900; i++) {
      c.fillStyle = i % 2 ? "#789bc72a" : "#ffffffaa";
      c.fillRect(random() * 512, random() * 512, 1 + random() * 4, 1.7);
    }
  });
  const asphalt = map((c) => {
    c.fillStyle = "#e9e9ee";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = i % 2 ? "#53688150" : "#ffffffaa";
      c.fillRect(random() * 512, random() * 512, 3, 2);
    }
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#4454714a";
      c.fillRect(97 + 160 * i, 0, 4, 512);
    }
  });
  asphalt.repeat.set(1, 20);
  return {
    glass: new T.MeshLambertMaterial({ map: facade }),
    road: new T.MeshLambertMaterial({ map: asphalt }),
    plaza: new T.MeshLambertMaterial({ map: stone, vertexColors: true }),
  };
}
