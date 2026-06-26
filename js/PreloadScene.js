class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    this.createBakeryTextures();
  }

  create() {
    this.scene.start('MenuScene');
  }

  createBakeryTextures() {
    this.createDoughnutTexture('doughnut-glazed', 0xf4a261, 0xffd6dc, 0x8c4a2f);
    this.createDoughnutTexture('doughnut-chocolate', 0xd88b53, 0x6f3d26, 0x3f2017);
    this.createButtonTexture();
    this.createRackTexture();
  }

  createDoughnutTexture(key, doughColor, icingColor, shadowColor) {
    const size = 104;
    const center = size / 2;
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });

    graphics.fillStyle(shadowColor, 0.35);
    graphics.fillCircle(center + 4, center + 7, 41);
    graphics.fillStyle(doughColor, 1);
    graphics.fillCircle(center, center, 42);

    graphics.fillStyle(icingColor, 1);
    graphics.beginPath();
    graphics.arc(center, center, 33, 0, Math.PI * 2);
    graphics.closePath();
    graphics.fillPath();

    graphics.fillStyle(0xf8d7a3, 1);
    graphics.fillCircle(center, center, 17);
    graphics.lineStyle(7, shadowColor, 0.18);
    graphics.strokeCircle(center, center, 42);
    graphics.lineStyle(4, 0xffffff, 0.35);
    graphics.strokeCircle(center - 8, center - 8, 18);

    const sprinkleColors = [0xffffff, 0xf94144, 0x43aa8b, 0x577590, 0xf9c74f];
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18;
      const radius = 22 + ((i * 7) % 13);
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      graphics.lineStyle(4, sprinkleColors[i % sprinkleColors.length], 1);
      graphics.beginPath();
      graphics.moveTo(x - 4, y);
      graphics.lineTo(x + 4, y + ((i % 2) ? 3 : -3));
      graphics.strokePath();
    }

    graphics.generateTexture(key, size, size);
    graphics.destroy();
  }

  createButtonTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0x7b3f2f, 1);
    graphics.fillRoundedRect(0, 0, 360, 92, 28);
    graphics.lineStyle(5, 0xfff1cf, 0.9);
    graphics.strokeRoundedRect(3, 3, 354, 86, 25);
    graphics.generateTexture('button-brown', 360, 92);
    graphics.destroy();
  }

  createRackTexture() {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    graphics.lineStyle(8, 0x9c6b4f, 1);
    for (let x = 14; x <= 386; x += 62) {
      graphics.beginPath();
      graphics.moveTo(x, 12);
      graphics.lineTo(x, 412);
      graphics.strokePath();
    }
    for (let y = 14; y <= 386; y += 62) {
      graphics.beginPath();
      graphics.moveTo(12, y);
      graphics.lineTo(420, y);
      graphics.strokePath();
    }
    graphics.generateTexture('cooling-rack', 432, 420);
    graphics.destroy();
  }
}
