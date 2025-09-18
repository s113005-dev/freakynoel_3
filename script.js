
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 20;

const COLORS = [
    null,
    '#FF0D72',
    '#0DC2FF',
    '#0DFF72',
    '#F538FF',
    '#FF8E0D',
    '#FFE138',
    '#3877FF',
];

const SHAPES = [
    [],
    [[1, 1, 1, 1]],
    [[2, 2, 0], [0, 2, 2]],
    [[0, 3, 3], [3, 3, 0]],
    [[4, 4, 4], [0, 4, 0]],
    [[5, 5], [5, 5]],
    [[0, 6, 0], [6, 6, 6]],
    [[7, 0, 0], [7, 7, 7]],
];

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let score = 0;

function drawBoard() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c]) {
                context.fillStyle = COLORS[board[r][c]];
                context.fillRect(c * BLOCK_SIZE, r * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

class Piece {
    constructor(shape, color) {
        this.shape = shape;
        this.color = color;
        this.x = 3;
        this.y = 0;
    }

    draw() {
        context.fillStyle = this.color;
        this.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value > 0) {
                    context.fillRect((this.x + x) * BLOCK_SIZE, (this.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            });
        });
    }

    move(p) {
        this.x = p.x;
        this.y = p.y;
        this.shape = p.shape;
    }

    rotate() {
        // Transpose the matrix
        for (let y = 0; y < this.shape.length; ++y) {
            for (let x = 0; x < y; ++x) {
                [this.shape[x][y], this.shape[y][x]] = [this.shape[y][x], this.shape[x][y]];
            }
        }

        // Reverse each row
        this.shape.forEach(row => row.reverse());
    }
}

function isValid(piece) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x] > 0) {
                let newX = piece.x + x;
                let newY = piece.y + y;
                if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && board[newY][newX])) {
                    return false;
                }
            }
        }
    }
    return true;
}

function freeze() {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value > 0) {
                board[piece.y + y][piece.x + x] = value;
            }
        });
    });
}

function clearLines() {
    let lines = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every(cell => cell > 0)) {
            lines++;
            board.splice(r, 1);
            board.unshift(Array(COLS).fill(0));
            r++;
        }
    }
    if (lines > 0) {
        score += lines * 10;
        scoreElement.innerText = score;
    }
}

function spawnNewPiece() {
    const typeId = Math.floor(Math.random() * (SHAPES.length - 1)) + 1;
    piece = new Piece(SHAPES[typeId], COLORS[typeId]);
    if (!isValid(piece)) {
        alert("Game Over");
        board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        score = 0;
        scoreElement.innerText = score;
    }
}

function drop() {
    let p = { ...piece };
    p.y++;
    if (isValid(p)) {
        piece.move(p);
    } else {
        freeze();
        clearLines();
        spawnNewPiece();
    }
    draw();
}

let piece = new Piece(SHAPES[1], COLORS[1]);

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawBoard();
    piece.draw();
}

document.addEventListener('keydown', event => {
    let p = { ...piece };
    if (event.keyCode === 37) {
        p.x--;
        if (isValid(p)) {
            piece.move(p);
        }
    } else if (event.keyCode === 39) {
        p.x++;
        if (isValid(p)) {
            piece.move(p);
        }
    } else if (event.keyCode === 40) {
        drop();
    } else if (event.keyCode === 38) {
        let p = { ...piece };
        p.rotate();
        if (isValid(p)) {
            piece.rotate();
        }
    }
    draw();
});

setInterval(drop, 1000);
