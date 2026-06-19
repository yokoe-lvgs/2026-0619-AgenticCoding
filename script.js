// ゲーム状態
let gameState = {
    poles: {
        pole1: [],
        pole2: [],
        pole3: []
    },
    moves: 0,
    draggedDisc: null,
    difficulty: 3
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
    initGame();
});

// ゲーム初期化
function initGame() {
    gameState.difficulty = parseInt(document.getElementById('difficulty').value);
    gameState.moves = 0;
    gameState.poles = {
        pole1: [],
        pole2: [],
        pole3: []
    };

    // 初期状態で左の杭に円盤を積む
    for (let i = gameState.difficulty; i >= 1; i--) {
        gameState.poles.pole1.push(i);
    }

    // 目標の回数を計算（2^n - 1）
    const targetMoves = Math.pow(2, gameState.difficulty) - 1;
    document.getElementById('targetMoves').textContent = targetMoves;

    updateDisplay();
    clearMessage();
}

// 難易度変更
function changeDifficulty() {
    resetGame();
}

// ゲームリセット
function resetGame() {
    if (gameState.moves > 0) {
        if (!confirm('ゲームをリセットしますか？')) {
            return;
        }
    }
    gameState.moves = 0;
    document.getElementById('moves').textContent = '0';
    initGame();
}

// 画面更新
function updateDisplay() {
    for (let poleId in gameState.poles) {
        const discsContainer = document.getElementById('discs-' + poleId);
        discsContainer.innerHTML = '';

        // 配列を逆順で表示（下から1,2,3の順に見えるように）
        const reversedDiscs = [...gameState.poles[poleId]].reverse();
        reversedDiscs.forEach(discSize => {
            const discElement = document.createElement('div');
            discElement.className = `disc disc-${discSize}`;
            discElement.draggable = true;
            discElement.textContent = discSize;
            discElement.addEventListener('dragstart', dragStart);
            discElement.addEventListener('dragend', dragEnd);
            discsContainer.appendChild(discElement);
        });
    }
}

// ドラッグ開始
function dragStart(e) {
    const discValue = parseInt(e.target.textContent);
    
    // すべてのポールから円盤を探す
    for (let poleId in gameState.poles) {
        const discs = gameState.poles[poleId];
        if (discs.length > 0 && discs[discs.length - 1] === discValue) {
            // 一番上の円盤が一致した場合
            gameState.draggedDisc = {
                disc: discValue,
                fromPole: poleId
            };
            e.dataTransfer.effectAllowed = 'move';
            e.target.style.opacity = '0.5';
            return;
        }
    }
    // 一番上でない円盤の場合
    e.preventDefault();
}

// ドラッグ終了
function dragEnd(e) {
    e.target.style.opacity = '1';
    gameState.draggedDisc = null;
}

// ドロップ許可
function allowDrop(e) {
    if (gameState.draggedDisc) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }
}

// ドロップ実行
function drop(e, toPoleId) {
    e.preventDefault();

    if (!gameState.draggedDisc) {
        return;
    }

    const fromPole = gameState.draggedDisc.fromPole;
    const disc = gameState.draggedDisc.disc;

    // 同じ杭に落とした場合
    if (fromPole === toPoleId) {
        gameState.draggedDisc = null;
        return;
    }

    // ルールチェック：目的地の杭の一番上の円盤より小さいか確認
    const targetPole = gameState.poles[toPoleId];
    if (targetPole.length > 0) {
        const topDisc = targetPole[targetPole.length - 1];
        if (disc > topDisc) {
            showMessage('大きい輪を小さい輪の上に置くことはできません！', 'error');
            gameState.draggedDisc = null;
            return;
        }
    }

    // 移動実行
    gameState.poles[fromPole].pop();
    gameState.poles[toPoleId].push(disc);
    gameState.moves++;

    document.getElementById('moves').textContent = gameState.moves;
    updateDisplay();

    // ゲーム完成確認
    checkWinCondition();

    gameState.draggedDisc = null;
}

// 勝利条件確認
function checkWinCondition() {
    if (gameState.poles.pole3.length === gameState.difficulty) {
        const targetMoves = Math.pow(2, gameState.difficulty) - 1;
        showMessage(
            `🎉 すごい！クリアしました！🎉\n移動回数：${gameState.moves}回（目標：${targetMoves}回）`,
            'success'
        );
    }
}

// メッセージ表示
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
}

// メッセージクリア
function clearMessage() {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = '';
    messageDiv.className = 'message';
}

// ヒント表示
function showHint() {
    const hintBox = document.getElementById('hintBox');
    const hintText = document.getElementById('hintText');

    const hints = [
        '💡 一番小さい輪を動かして始めましょう。',
        '💡 目標は右の杭にすべての輪を動かすことです。',
        '💡 大きい輪を動かす前に、その上の輪をすべて他の杭に移しましょう。',
        '💡 最小の手数は' + (Math.pow(2, gameState.difficulty) - 1) + '回です。',
        '💡 難しい場合は、難易度を下げて練習してみましょう。'
    ];

    const randomHint = hints[Math.floor(Math.random() * hints.length)];
    hintText.textContent = randomHint;

    hintBox.style.display = 'block';

    setTimeout(() => {
        hintBox.style.display = 'none';
    }, 5000);
}
