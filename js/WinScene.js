class WinScene extends Phaser.Scene {
  constructor() {
    super('WinScene');
  }

  create(data) {
    const title = data.winner ? `${data.winner.name} wins!` : 'Bakery draw!';
    this.add.rectangle(270, 480, 540, 960, 0x5d2d1d, 0.34);
    const card = this.add.graphics();
    card.fillStyle(0xfff1cf, 0.97);
    card.fillRoundedRect(55, 305, 430, 330, 30);
    card.lineStyle(6, 0x7b3f2f, 1);
    card.strokeRoundedRect(55, 305, 430, 330, 30);

    if (data.winner) {
      this.add.image(270, 354, data.winner.texture).setScale(0.84);
      this.createConfetti();
    }

    this.add.text(270, 464, title, {
      fontFamily: 'Arial',
      fontSize: '42px',
      color: '#5d2d1d',
      fontStyle: '900',
      align: 'center'
    }).setOrigin(0.5);

    this.createButton(270, 574, 'Play Again', () => {
      this.scene.get('GameScene').restartGame();
    });
  }

  createButton(x, y, label, callback) {
    const button = this.add.container(x, y);
    const bg = this.add.image(0, 0, 'button-brown').setDisplaySize(320, 82);
    const text = this.add.text(0, -2, label, {
      fontFamily: 'Arial',
      fontSize: '30px',
      color: '#fff6de',
      fontStyle: '900'
    }).setOrigin(0.5);

    button.add([bg, text]);
    button.setSize(320, 82);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => button.setScale(0.96));
    button.on('pointerup', () => {
      button.setScale(1);
      callback();
    });
    button.on('pointerout', () => button.setScale(1));
  }

  createConfetti() {
    const colors = [0xf94144, 0xf9c74f, 0x43aa8b, 0x577590, 0xffd6dc, 0xffffff];
    for (let i = 0; i < 70; i += 1) {
      const piece = this.add.rectangle(
        Phaser.Math.Between(30, 510),
        Phaser.Math.Between(-80, 120),
        Phaser.Math.Between(7, 14),
        Phaser.Math.Between(12, 24),
        colors[i % colors.length],
        1
      );
      piece.setAngle(Phaser.Math.Between(0, 180));
      this.tweens.add({
        targets: piece,
        y: Phaser.Math.Between(640, 940),
        x: piece.x + Phaser.Math.Between(-90, 90),
        angle: piece.angle + Phaser.Math.Between(180, 540),
        duration: Phaser.Math.Between(1500, 2800),
        delay: Phaser.Math.Between(0, 500),
        ease: 'Cubic.easeOut'
      });
    }
  }
}
