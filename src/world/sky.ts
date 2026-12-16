import * as T from "three";

// Share decoded pixels across journeys. Each district still owns its UV transform.
let pending: Promise<HTMLImageElement> | undefined;
export function prepareSky() {
  if (!pending) {
    pending = new T.ImageLoader()
      .loadAsync("./assets/sky.webp")
      .catch((err) => {
        pending = undefined;
        throw err;
      });
  }
  return pending;
}
export function summerSky(image: HTMLImageElement, repeats = 3) {
  const map = new T.Texture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.MirroredRepeatWrapping;
  map.repeat.x = repeats;
  map.needsUpdate = true;
  return map;
}
