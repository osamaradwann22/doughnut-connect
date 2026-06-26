class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.scale.on('resize', this.handleResize, this);
    this.scene.start('PreloadScene');
  }

  handleResize() {
    this.game.events.emit('screen-resized');
  }
}
