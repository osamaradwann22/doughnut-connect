class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create(data) {
    this.gameScene = this.scene.get(data.gameSceneKey);
    this.mode = data.mode || 'ai';
    this.humanPlayerId = data.humanPlayerId || 1;
    this.difficulty = data.difficulty || 'medium';
    this.createTopPanel();
    this.createControls();

    this.gameScene.events.on('turn-changed', this.updateTurn, this);
    this.gameScene.events.on('ai-thinking', this.showAIThinking, this);
    this.gameScene.events.on('column-full', this.showToast, this);
    this.gameScene.events.on('game-won', this.showWinner, this);
    this.gameScene.events.on('game-draw', this.showDraw, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.removeGameListeners, this);
  }

  createTopPanel() {
    this.panel = this.add.graphics();
    this.panel.fillStyle(0xfff1cf, 0.92);
    this.panel.fillRoundedRect(55, 128, 430, 92, 28);
    this.panel.lineStyle(4, 0x7b3f2f, 0.85);
    this.panel.strokeRoundedRect(55, 128, 430, 92, 28);
    this.turnIcon = this.add.image(104, 174, 'doughnut-glazed').setScale(0.44);
    this.turnText = this.add.text(160, 174, 'Glazed turn', {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#5d2d1d',
      fontStyle: '900'
    }).setOrigin(0, 0.5);

    if (this.mode === 'ai') {
      this.add.text(270, 232, this.difficulty.toUpperCase(), {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#7b3f2f',
        fontStyle: '900'
      }).setOrigin(0.5);
    }

    this.toast = this.add.text(270, 260, '', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: '900',
      backgroundColor: '#7b3f2f',
      padding: { left: 18, right: 18, top: 10, bottom: 10 }
    }).setOrigin(0.5).setAlpha(0);
  }

  createControls() {
    this.createSmallButton(164, 824, 'Home', () => this.gameScene.goHome());
    this.createSmallButton(376, 824, 'Restart', () => this.gameScene.restartGame());
  }

  createSmallButton(x, y, label, callback) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x7b3f2f, 1);
    bg.fillRoundedRect(-88, -35, 176, 70, 22);
    bg.lineStyle(4, 0xfff1cf, 0.9);
    bg.strokeRoundedRect(-88, -35, 176, 70, 22);
    const text = this.add.text(0, -1, label, {
      fontFamily: 'Arial',
      fontSize: '26px',
      color: '#fff6de',
      fontStyle: '900'
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(176, 70);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => container.setScale(0.95));
    container.on('pointerup', () => {
      container.setScale(1);
      callback();
    });
    container.on('pointerout', () => container.setScale(1));
  }

  updateTurn(player) {
    this.turnIcon.setTexture(player.texture);
    if (this.mode === 'ai' && player.id === this.humanPlayerId) {
      this.turnText.setText('Your turn');
      return;
    }

    this.turnText.setText(`${player.name} turn`);
  }

  showAIThinking(player) {
    this.turnIcon.setTexture(player.texture);
    this.turnText.setText(`${player.name} thinking`);
  }

  showToast() {
    this.toast.setText('That column is full');
    this.tweens.killTweensOf(this.toast);
    this.toast.setAlpha(1);
    this.tweens.add({
      targets: this.toast,
      alpha: 0,
      delay: 650,
      duration: 250
    });
  }

  showWinner(player) {
    this.turnIcon.setTexture(player.texture);
    this.turnText.setText(`${player.name} wins`);
  }

  showDraw() {
    this.turnText.setText('Bakery draw');
  }

  removeGameListeners() {
    if (!this.gameScene || !this.gameScene.events) {
      return;
    }
    this.gameScene.events.off('turn-changed', this.updateTurn, this);
    this.gameScene.events.off('ai-thinking', this.showAIThinking, this);
    this.gameScene.events.off('column-full', this.showToast, this);
    this.gameScene.events.off('game-won', this.showWinner, this);
    this.gameScene.events.off('game-draw', this.showDraw, this);
  }
}
