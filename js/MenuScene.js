class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.selectedMode = null;
    this.selectedDifficulty = 'medium';
    this.showModeScreen();
  }

  clearMenu() {
    this.children.removeAll();
  }

  showModeScreen() {
    this.clearMenu();
    this.drawBackground();
    this.drawTitle();

    this.add.image(210, 344, 'doughnut-glazed').setScale(1.24).setAngle(-10);
    this.add.image(330, 344, 'doughnut-chocolate').setScale(1.24).setAngle(12);

    this.add.text(270, 476, 'Choose Mode', {
      fontFamily: 'Arial',
      fontSize: '34px',
      color: '#5d2d1d',
      fontStyle: '700'
    }).setOrigin(0.5);

    this.createButton(270, 586, 'Play vs AI', () => {
      this.selectedMode = 'ai';
      this.showSetupScreen();
    });

    this.createButton(270, 704, '2 Players', () => {
      this.selectedMode = 'local';
      this.showSetupScreen();
    });
  }

  showSetupScreen() {
    this.clearMenu();
    this.drawBackground();
    this.drawTitle(0.78);

    this.add.text(270, 292, this.selectedMode === 'ai' ? 'Choose Your Doughnut' : 'Choose Player 1', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#5d2d1d',
      fontStyle: '900'
    }).setOrigin(0.5);

    this.createDoughnutChoice(160, 412, 'Glazed', 'doughnut-glazed', 1);
    this.createDoughnutChoice(380, 412, 'Chocolate', 'doughnut-chocolate', 2);

    if (this.selectedMode === 'ai') {
      this.add.text(270, 558, 'Difficulty', {
        fontFamily: 'Arial',
        fontSize: '30px',
        color: '#5d2d1d',
        fontStyle: '900'
      }).setOrigin(0.5);

      this.createDifficultyButton(128, 650, 'Easy', 'easy');
      this.createDifficultyButton(270, 650, 'Medium', 'medium');
      this.createDifficultyButton(412, 650, 'Hard', 'hard');
    }

    this.createSmallTextButton(270, 810, 'Back', () => this.showModeScreen());
  }

  drawBackground() {
    this.add.rectangle(270, 480, 540, 960, 0xf6c987);
    this.add.circle(70, 120, 96, 0xfff1cf, 0.35);
    this.add.circle(480, 780, 136, 0xd88b53, 0.18);
    this.add.rectangle(270, 850, 620, 180, 0xc8844f, 0.2).setAngle(-6);
  }

  drawTitle(scale = 1) {
    this.add.text(270, 150, 'Doughnut', {
      fontFamily: 'Arial',
      fontSize: `${Math.round(64 * scale)}px`,
      color: '#6f3d26',
      fontStyle: '900'
    }).setOrigin(0.5);

    this.add.text(270, 218, 'Connect', {
      fontFamily: 'Arial',
      fontSize: `${Math.round(72 * scale)}px`,
      color: '#ffffff',
      fontStyle: '900',
      stroke: '#7b3f2f',
      strokeThickness: 8
    }).setOrigin(0.5);
  }

  createDoughnutChoice(x, y, label, texture, playerId) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0xfff1cf, 0.92);
    bg.fillRoundedRect(-88, -104, 176, 208, 26);
    bg.lineStyle(5, 0x7b3f2f, 0.85);
    bg.strokeRoundedRect(-88, -104, 176, 208, 26);

    const doughnut = this.add.image(0, -32, texture).setScale(0.82);
    const text = this.add.text(0, 72, label, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#5d2d1d',
      fontStyle: '900'
    }).setOrigin(0.5);

    container.add([bg, doughnut, text]);
    container.setSize(176, 208);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => container.setScale(0.96));
    container.on('pointerup', () => {
      container.setScale(1);
      this.startGameWithPlayer(playerId);
    });
    container.on('pointerout', () => container.setScale(1));
  }

  createDifficultyButton(x, y, label, difficulty) {
    const button = this.add.container(x, y);
    const bg = this.add.graphics();
    const selected = difficulty === this.selectedDifficulty;
    bg.fillStyle(selected ? 0x7b3f2f : 0xfff1cf, 1);
    bg.fillRoundedRect(-58, -32, 116, 64, 20);
    bg.lineStyle(4, 0x7b3f2f, 0.9);
    bg.strokeRoundedRect(-58, -32, 116, 64, 20);

    const text = this.add.text(0, -1, label, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: selected ? '#fff6de' : '#5d2d1d',
      fontStyle: '900'
    }).setOrigin(0.5);

    button.add([bg, text]);
    button.setSize(116, 64);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerup', () => {
      this.selectedDifficulty = difficulty;
      this.showSetupScreen();
    });
  }

  createButton(x, y, label, callback) {
    const button = this.add.container(x, y);
    const image = this.add.image(0, 0, 'button-brown');
    const text = this.add.text(0, -2, label, {
      fontFamily: 'Arial',
      fontSize: '36px',
      color: '#fff6de',
      fontStyle: '900'
    }).setOrigin(0.5);

    button.add([image, text]);
    button.setSize(360, 92);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => button.setScale(0.96));
    button.on('pointerup', () => {
      button.setScale(1);
      callback();
    });
    button.on('pointerout', () => button.setScale(1));
  }

  createSmallTextButton(x, y, label, callback) {
    const button = this.add.text(x, y, label, {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#5d2d1d',
      fontStyle: '900'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on('pointerdown', () => button.setScale(0.95));
    button.on('pointerup', () => {
      button.setScale(1);
      callback();
    });
    button.on('pointerout', () => button.setScale(1));
  }

  startGameWithPlayer(playerId) {
    this.scene.start('GameScene', {
      mode: this.selectedMode,
      humanPlayerId: playerId,
      difficulty: this.selectedDifficulty
    });
  }
}
