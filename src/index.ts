import { createBMP } from "./bitmap";
import * as fs from "fs";

const width = 2600;
const height = 1600;

const flatPixels: [number, number, number][] = Array.from(
  { length: width * height },
  () => [112, 112, 211],
);

// Convert flat -> 2D
const pixels2D: [number, number, number][][] = [];

for (let y = 0; y < height; y++) {
  pixels2D.push(flatPixels.slice(y * width, (y + 1) * width));
}

const bmp = createBMP(pixels2D);

fs.writeFileSync("output.bmp", bmp);

console.log("Wrote output.bmp!!!!");
