const Jimp = require('jimp');

async function createGradient() {
  const width = 1;
  const height = 200;
  const image = new Jimp(width, height);
  
  for(let y = 0; y < height; y++) {
    // Top color: #FFFFFF (255, 255, 255)
    // Bottom color: #94A3B8 (148, 163, 184) - much darker slate
    
    const ratio = y / height;
    const r = Math.round(255 - ((255 - 148) * ratio));
    const g = Math.round(255 - ((255 - 163) * ratio));
    const b = Math.round(255 - ((255 - 184) * ratio));
    
    const hex = Jimp.rgbaToInt(r, g, b, 255);
    image.setPixelColor(hex, 0, y);
  }
  
  await image.writeAsync('src/assets/images/bg_gray_gradient.png');
  console.log("Gradient updated!");
}

createGradient().catch(console.error);
