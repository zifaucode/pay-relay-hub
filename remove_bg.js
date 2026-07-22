const Jimp = require('jimp');

async function removeWhiteBg() {
  const image = await Jimp.read('src/assets/images/logo.png');
  image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
    const red   = this.bitmap.data[idx + 0];
    const green = this.bitmap.data[idx + 1];
    const blue  = this.bitmap.data[idx + 2];
    
    const diff = ((255 - red) + (255 - green) + (255 - blue)) / 3;
    
    if (diff < 20) {
      // Smooth alpha transition to prevent jagged edges
      const alpha = Math.floor(Math.min(255, (diff / 20) * 255));
      this.bitmap.data[idx + 3] = alpha;
    }
  });
  await image.writeAsync('src/assets/images/logo_transparent.png');
  console.log("Background removed successfully!");
}

removeWhiteBg().catch(console.error);
