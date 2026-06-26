class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.cols = 7;
    this.rows = 6;
    this.cellSize = 66;
    this.boardOrigin = { x: (540 - this.cols * this.cellSize) / 2, y: 316 };
  }

  create(data) {
    this.mode = data.mode || 'ai';
    this.humanPlayerId = data.humanPlayerId || 1;
    this.aiDifficulty = data.difficulty || 'medium';
    this.aiPlayerId = this.humanPlayerId === 1 ? 2 : 1;
    this.players = [
      {
        id: 1,
        name: this.mode === 'ai' && this.aiPlayerId === 1 ? 'Oven Bot' : 'Glazed',
        texture: 'doughnut-glazed',
        color: '#b85772',
        isAI: this.mode === 'ai' && this.aiPlayerId === 1
      },
      {
        id: 2,
        name: this.mode === 'ai' && this.aiPlayerId === 2 ? 'Oven Bot' : 'Chocolate',
        texture: 'doughnut-chocolate',
        color: '#6f3d26',
        isAI: this.mode === 'ai' && this.aiPlayerId === 2
      }
    ];
    this.resetBoardState();
    this.drawBackground();
    this.drawBoard();
    this.createColumnHitZones();
    this.scene.launch('UIScene', {
      gameSceneKey: this.scene.key,
      mode: this.mode,
      humanPlayerId: this.humanPlayerId,
      difficulty: this.aiDifficulty
    });
    this.events.emit('turn-changed', this.getCurrentPlayer());
    this.queueAIMove();
  }

  resetBoardState() {
    this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.tokens = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    this.currentPlayerIndex = 0;
    this.isDropping = false;
    this.isGameOver = false;
  }

  drawBackground() {
    this.add.rectangle(270, 480, 540, 960, 0xf6c987);
    this.add.circle(52, 130, 92, 0xfff1cf, 0.4);
    this.add.circle(500, 230, 80, 0xe76f51, 0.14);
    this.add.circle(470, 825, 170, 0x7b3f2f, 0.12);
    this.add.text(270, 92, 'Doughnut Connect', {
      fontFamily: 'Arial',
      fontSize: '38px',
      color: '#6f3d26',
      fontStyle: '900'
    }).setOrigin(0.5);
  }

  drawBoard() {
    const boardWidth = this.cols * this.cellSize;
    const boardHeight = this.rows * this.cellSize;
    const framePadding = 18;
    const board = this.add.graphics();
    const frameX = this.boardOrigin.x - framePadding;
    const frameY = this.boardOrigin.y - framePadding;
    const frameWidth = boardWidth + framePadding * 2;
    const frameHeight = boardHeight + framePadding * 2;

    board.fillStyle(0xf3bd76, 0.62);
    board.fillRoundedRect(frameX, frameY, frameWidth, frameHeight, 20);
    board.lineStyle(9, 0x7b3f2f, 0.94);
    board.strokeRoundedRect(frameX, frameY, frameWidth, frameHeight, 20);
    board.lineStyle(3, 0xfff1cf, 0.85);
    board.strokeRoundedRect(frameX + 7, frameY + 7, frameWidth - 14, frameHeight - 14, 15);

    const grid = this.add.graphics();
    grid.lineStyle(7, 0x9c6b4f, 0.96);

    for (let col = 0; col <= this.cols; col += 1) {
      const x = this.boardOrigin.x + col * this.cellSize;
      grid.beginPath();
      grid.moveTo(x, this.boardOrigin.y);
      grid.lineTo(x, this.boardOrigin.y + boardHeight);
      grid.strokePath();
    }

    for (let row = 0; row <= this.rows; row += 1) {
      const y = this.boardOrigin.y + row * this.cellSize;
      grid.beginPath();
      grid.moveTo(this.boardOrigin.x, y);
      grid.lineTo(this.boardOrigin.x + boardWidth, y);
      grid.strokePath();
    }

    for (let row = 0; row < this.rows; row += 1) {
      for (let col = 0; col < this.cols; col += 1) {
        const position = this.getCellCenter(row, col);
        this.add.circle(position.x, position.y, 25, 0xfff1cf, 0.5);
      }
    }
  }

  createColumnHitZones() {
    const top = this.boardOrigin.y - 90;
    const height = this.rows * this.cellSize + 130;
    for (let col = 0; col < this.cols; col += 1) {
      const x = this.boardOrigin.x + col * this.cellSize;
      const zone = this.add.zone(x, top, this.cellSize, height)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true });

      zone.on('pointerdown', () => this.dropToken(col));
    }
  }

  getCellCenter(row, col) {
    return {
      x: this.boardOrigin.x + col * this.cellSize + this.cellSize / 2,
      y: this.boardOrigin.y + row * this.cellSize + this.cellSize / 2
    };
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  getAvailableRow(col) {
    for (let row = this.rows - 1; row >= 0; row -= 1) {
      if (this.board[row][col] === 0) {
        return row;
      }
    }
    return -1;
  }

  dropToken(col) {
    if (this.isDropping || this.isGameOver || this.isAITurn()) {
      return;
    }

    this.placeToken(col);
  }

  placeToken(col) {
    if (this.isDropping || this.isGameOver) {
      return;
    }

    const row = this.getAvailableRow(col);
    if (row === -1) {
      this.events.emit('column-full');
      return;
    }

    const player = this.getCurrentPlayer();
    this.isDropping = true;
    this.board[row][col] = player.id;

    const target = this.getCellCenter(row, col);
    const startY = this.boardOrigin.y - 72;
    const token = this.add.image(target.x, startY, player.texture).setScale(0.58);
    this.tokens[row][col] = token;

    this.tweens.add({
      targets: token,
      y: target.y,
      duration: 360 + row * 45,
      ease: 'Bounce.easeOut',
      onComplete: () => this.finishDrop(row, col)
    });
  }

  finishDrop(row, col) {
    const winCells = this.findWinningCells(row, col);
    if (winCells) {
      this.isGameOver = true;
      this.highlightWinningCells(winCells);
      this.events.emit('game-won', this.getCurrentPlayer());
      this.time.delayedCall(900, () => {
        this.scene.launch('WinScene', { winner: this.getCurrentPlayer() });
      });
      return;
    }

    if (this.isBoardFull()) {
      this.isGameOver = true;
      this.events.emit('game-draw');
      this.time.delayedCall(700, () => {
        this.scene.launch('WinScene', { winner: null });
      });
      return;
    }

    this.currentPlayerIndex = 1 - this.currentPlayerIndex;
    this.isDropping = false;
    this.events.emit('turn-changed', this.getCurrentPlayer());
    this.queueAIMove();
  }

  isAITurn() {
    return this.mode === 'ai' && this.getCurrentPlayer().id === this.aiPlayerId;
  }

  queueAIMove() {
    if (!this.isAITurn() || this.isGameOver) {
      return;
    }

    this.isDropping = true;
    this.events.emit('ai-thinking', this.getCurrentPlayer());
    this.time.delayedCall(520, () => {
      this.isDropping = false;
      this.placeToken(this.chooseAIMove());
    });
  }

  chooseAIMove() {
    const aiId = this.aiPlayerId;
    const humanId = this.humanPlayerId;
    const validColumns = this.getValidColumns();

    if (this.aiDifficulty === 'easy') {
      return validColumns[Math.floor(Math.random() * validColumns.length)];
    }

    if (this.aiDifficulty === 'hard') {
      return this.chooseHardAIMove(aiId, humanId, validColumns);
    }

    return (
      this.findImmediateWinningColumn(aiId, validColumns) ??
      this.findImmediateWinningColumn(humanId, validColumns) ??
      this.findBestScoredColumn(aiId, humanId, validColumns)
    );
  }

  chooseHardAIMove(aiId, humanId, validColumns) {
    const winningColumn = this.findImmediateWinningColumn(aiId, validColumns);
    if (winningColumn !== null) {
      return winningColumn;
    }

    const blockingColumn = this.findImmediateWinningColumn(humanId, validColumns);
    if (blockingColumn !== null) {
      return blockingColumn;
    }

    const columnOrder = [3, 2, 4, 1, 5, 0, 6].filter((col) => validColumns.includes(col));
    let bestColumn = columnOrder[0];
    let bestScore = -Infinity;

    for (const col of columnOrder) {
      const row = this.getAvailableRow(col);
      this.board[row][col] = aiId;
      const score = this.minimax(4, false, -Infinity, Infinity, aiId, humanId);
      this.board[row][col] = 0;

      if (score > bestScore) {
        bestScore = score;
        bestColumn = col;
      }
    }

    return bestColumn;
  }

  minimax(depth, isMaximizing, alpha, beta, aiId, humanId) {
    const winner = this.getBoardWinner();
    if (winner === aiId) {
      return 100000 + depth;
    }
    if (winner === humanId) {
      return -100000 - depth;
    }
    if (depth === 0 || this.isBoardFull()) {
      return this.scoreBoard(aiId, humanId);
    }

    const validColumns = [3, 2, 4, 1, 5, 0, 6].filter((col) => this.getAvailableRow(col) !== -1);

    if (isMaximizing) {
      let value = -Infinity;
      for (const col of validColumns) {
        const row = this.getAvailableRow(col);
        this.board[row][col] = aiId;
        value = Math.max(value, this.minimax(depth - 1, false, alpha, beta, aiId, humanId));
        this.board[row][col] = 0;
        alpha = Math.max(alpha, value);
        if (alpha >= beta) {
          break;
        }
      }
      return value;
    }

    let value = Infinity;
    for (const col of validColumns) {
      const row = this.getAvailableRow(col);
      this.board[row][col] = humanId;
      value = Math.min(value, this.minimax(depth - 1, true, alpha, beta, aiId, humanId));
      this.board[row][col] = 0;
      beta = Math.min(beta, value);
      if (alpha >= beta) {
        break;
      }
    }
    return value;
  }

  getValidColumns() {
    const columns = [];
    for (let col = 0; col < this.cols; col += 1) {
      if (this.getAvailableRow(col) !== -1) {
        columns.push(col);
      }
    }
    return columns;
  }

  findImmediateWinningColumn(playerId, validColumns) {
    for (const col of validColumns) {
      const row = this.getAvailableRow(col);
      this.board[row][col] = playerId;
      const isWinningMove = Boolean(this.findWinningCells(row, col));
      this.board[row][col] = 0;

      if (isWinningMove) {
        return col;
      }
    }

    return null;
  }

  findBestScoredColumn(aiId, humanId, validColumns) {
    const columnOrder = [3, 2, 4, 1, 5, 0, 6];
    let bestColumn = validColumns[0];
    let bestScore = -Infinity;

    for (const col of validColumns) {
      const row = this.getAvailableRow(col);
      this.board[row][col] = aiId;
      const score = this.scoreBoard(aiId, humanId) + (6 - Math.abs(3 - col)) * 4;
      this.board[row][col] = 0;

      if (
        score > bestScore ||
        (score === bestScore && columnOrder.indexOf(col) < columnOrder.indexOf(bestColumn))
      ) {
        bestScore = score;
        bestColumn = col;
      }
    }

    return bestColumn;
  }

  scoreBoard(aiId, humanId) {
    let score = 0;
    const windows = this.getAllWindows();

    for (const windowCells of windows) {
      const aiCount = windowCells.filter((cell) => cell === aiId).length;
      const humanCount = windowCells.filter((cell) => cell === humanId).length;
      const emptyCount = windowCells.filter((cell) => cell === 0).length;

      if (aiCount === 3 && emptyCount === 1) {
        score += 90;
      } else if (aiCount === 2 && emptyCount === 2) {
        score += 18;
      }

      if (humanCount === 3 && emptyCount === 1) {
        score -= 75;
      } else if (humanCount === 2 && emptyCount === 2) {
        score -= 10;
      }
    }

    return score;
  }

  getAllWindows() {
    const windows = [];

    for (let row = 0; row < this.rows; row += 1) {
      for (let col = 0; col <= this.cols - 4; col += 1) {
        windows.push([0, 1, 2, 3].map((offset) => this.board[row][col + offset]));
      }
    }

    for (let col = 0; col < this.cols; col += 1) {
      for (let row = 0; row <= this.rows - 4; row += 1) {
        windows.push([0, 1, 2, 3].map((offset) => this.board[row + offset][col]));
      }
    }

    for (let row = 0; row <= this.rows - 4; row += 1) {
      for (let col = 0; col <= this.cols - 4; col += 1) {
        windows.push([0, 1, 2, 3].map((offset) => this.board[row + offset][col + offset]));
      }
    }

    for (let row = 3; row < this.rows; row += 1) {
      for (let col = 0; col <= this.cols - 4; col += 1) {
        windows.push([0, 1, 2, 3].map((offset) => this.board[row - offset][col + offset]));
      }
    }

    return windows;
  }

  getBoardWinner() {
    for (let row = 0; row < this.rows; row += 1) {
      for (let col = 0; col < this.cols; col += 1) {
        if (this.board[row][col] !== 0 && this.findWinningCells(row, col)) {
          return this.board[row][col];
        }
      }
    }

    return 0;
  }

  findWinningCells(row, col) {
    const playerId = this.board[row][col];
    const directions = [
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: -1 }
    ];

    for (const direction of directions) {
      const cells = [{ row, col }];
      cells.push(...this.collectCells(row, col, direction.row, direction.col, playerId));
      cells.push(...this.collectCells(row, col, -direction.row, -direction.col, playerId));

      if (cells.length >= 4) {
        return cells.slice(0, 4);
      }
    }

    return null;
  }

  collectCells(startRow, startCol, rowStep, colStep, playerId) {
    const cells = [];
    let row = startRow + rowStep;
    let col = startCol + colStep;

    while (
      row >= 0 &&
      row < this.rows &&
      col >= 0 &&
      col < this.cols &&
      this.board[row][col] === playerId
    ) {
      cells.push({ row, col });
      row += rowStep;
      col += colStep;
    }

    return cells;
  }

  highlightWinningCells(cells) {
    cells.forEach(({ row, col }, index) => {
      const token = this.tokens[row][col];
      this.tweens.add({
        targets: token,
        scale: 0.73,
        angle: index % 2 === 0 ? 12 : -12,
        yoyo: true,
        repeat: -1,
        duration: 360,
        ease: 'Sine.easeInOut'
      });
    });
  }

  isBoardFull() {
    return this.board[0].every((cell) => cell !== 0);
  }

  restartGame() {
    this.scene.stop('WinScene');
    this.scene.stop('UIScene');
    this.scene.restart({
      mode: this.mode,
      humanPlayerId: this.humanPlayerId,
      difficulty: this.aiDifficulty
    });
  }

  goHome() {
    this.scene.stop('WinScene');
    this.scene.stop('UIScene');
    this.scene.start('MenuScene');
  }
}
