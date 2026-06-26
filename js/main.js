(function () {
  const GAME_WIDTH = 540;
  const GAME_HEIGHT = 960;

  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#f6c987',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT
    },
    input: {
      activePointers: 3
    },
    scene: [
      BootScene,
      PreloadScene,
      MenuScene,
      GameScene,
      UIScene,
      WinScene
    ]
  };

  window.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('touchmove', (event) => event.preventDefault(), { passive: false });

  new Phaser.Game(config);
}());
