// ゲーム状態
let gameState = {
    poles: {
        pole1: [],
        pole2: [],
        pole3: []
    },
    moves: 0,
    draggedDisc: null,
    difficulty: 3,
    mistakesCount: 0
};

// キャラクター状態
let characterState = {
    isHappy: true,
    currentExpression: 'happy',
    angerLevel: 0  // 怒りレベル
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
    initGame();
    updateCharacterExpression('happy', 'がんばって！');
});

// ゲーム初期化
function initGame() {
    gameState.difficulty = parseInt(document.getElementById('difficulty').value);
    gameState.moves = 0;
    gameState.mistakesCount = 0;
    gameState.poles = {
        pole1: [],
        pole2: [],
        pole3: []
    };
    characterState.angerLevel = 0;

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
    gameState.mistakesCount = 0;
    document.getElementById('moves').textContent = '0';
    initGame();
    updateCharacterExpression('happy', 'がんばって！');
}

// キャラクター表情変更
function updateCharacterExpression(expression, message) {
    characterState.currentExpression = expression;
    const character = document.getElementById('character');
    const leftEyebrow = document.getElementById('leftEyebrow');
    const rightEyebrow = document.getElementById('rightEyebrow');
    const mouth = document.getElementById('mouth');
    const speechBubble = document.getElementById('speechBubble');

    // 吹き出しを更新
    speechBubble.textContent = message;
    speechBubble.style.animation = 'none';
    setTimeout(() => {
        speechBubble.style.animation = 'popIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    }, 10);

    if (expression === 'happy') {
        // 笑顔
        character.classList.remove('sad', 'angry1', 'angry2', 'angry3');
        leftEyebrow.setAttribute('d', 'M 35 25 Q 45 20 55 18');
        rightEyebrow.setAttribute('d', 'M 65 18 Q 75 20 85 25');
        mouth.setAttribute('d', 'M 40 65 Q 60 72 80 65');
        mouth.setAttribute('stroke', '#000');
        character.classList.add('jump');
        setTimeout(() => {
            character.classList.remove('jump');
        }, 600);
    } else if (expression === 'angry1') {
        // 怒り顔レベル1（目をいからせる）
        character.classList.remove('jump', 'angry2', 'angry3');
        character.classList.add('angry1');
        leftEyebrow.setAttribute('d', 'M 35 22 Q 45 10 55 15');
        rightEyebrow.setAttribute('d', 'M 65 15 Q 75 10 85 22');
        mouth.setAttribute('d', 'M 40 68 Q 60 58 80 68');
        mouth.setAttribute('stroke', '#8B0000');
        mouth.setAttribute('stroke-width', '3');
        setTimeout(() => {
            character.classList.remove('angry1');
        }, 400);
    } else if (expression === 'angry2') {
        // 怒り顔レベル2（さらに怒る）
        character.classList.remove('jump', 'angry1', 'angry3');
        character.classList.add('angry2');
        leftEyebrow.setAttribute('d', 'M 35 20 Q 45 8 55 13');
        rightEyebrow.setAttribute('d', 'M 65 13 Q 75 8 85 20');
        mouth.setAttribute('d', 'M 40 72 Q 60 55 80 72');
        mouth.setAttribute('stroke', '#8B0000');
        mouth.setAttribute('stroke-width', '4');
        setTimeout(() => {
            character.classList.remove('angry2');
        }, 400);
    } else if (expression === 'angry3') {
        // 怒り顔レベル3（激怒）
        character.classList.remove('jump', 'angry1', 'angry2');
        character.classList.add('angry3');
        leftEyebrow.setAttribute('d', 'M 35 18 Q 45 5 55 10');
        rightEyebrow.setAttribute('d', 'M 65 10 Q 75 5 85 18');
        mouth.setAttribute('d', 'M 35 75 Q 60 50 85 75');
        mouth.setAttribute('stroke', '#FF0000');
        mouth.setAttribute('stroke-width', '5');
        setTimeout(() => {
            character.classList.remove('angry3');
        }, 400);
    }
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
            gameState.mistakesCount++;
            
            // 煽るメッセージリスト
            const tauntMessages = [
                'あ、そっちじゃないね...',
                'えっ、マジで？',
                'ちょっと何やってんの？',
                'ダメだコイツ...',
                'あほか！',
                'もう何やってるんだ！',
                'ありえねぇ！',
                '脳味噌ついてんのか？'
            ];

            let angerLevel = Math.min(Math.floor(gameState.mistakesCount / 2), 3);
            characterState.angerLevel = angerLevel;
            
            const randomMessage = tauntMessages[Math.floor(Math.random() * tauntMessages.length)];
            
            showMessage('大きい輪を小さい輪の上に置くことはできません！', 'error');
            
            if (angerLevel === 0) {
                updateCharacterExpression('angry1', randomMessage);
            } else if (angerLevel === 1) {
                updateCharacterExpression('angry2', randomMessage);
            } else {
                updateCharacterExpression('angry3', randomMessage);
            }
            
            gameState.draggedDisc = null;
            return;
        }
    }

    // 移動実行
    gameState.poles[fromPole].pop();
    gameState.poles[toPoleId].push(disc);
    gameState.moves++;

    document.getElementById('moves').textContent = gameState.moves;
    
    // ディスク移動アニメーション
    animateDiscMove(disc);
    
    updateDisplay();

    // ゲーム完成確認
    checkWinCondition();

    gameState.draggedDisc = null;
}

// ディスク移動アニメーション
function animateDiscMove(discValue) {
    const allDiscs = document.querySelectorAll('.disc');
    allDiscs.forEach(disc => {
        if (parseInt(disc.textContent) === discValue) {
            disc.classList.add('moving');
            setTimeout(() => {
                disc.classList.remove('moving');
            }, 500);
        }
    });
}

// 勝利条件確認
function checkWinCondition() {
    if (gameState.poles.pole3.length === gameState.difficulty) {
        const targetMoves = Math.pow(2, gameState.difficulty) - 1;
        showMessage(
            `🎉 すごい！クリアしました！🎉\n移動回数：${gameState.moves}回（目標：${targetMoves}回）`,
            'success'
        );
        updateCharacterExpression('happy', 'やった〜！\nすごいぞ！');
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
            updateCharacterExpression('sad', 'あ、そっちじゃないね...');
            gameState.draggedDisc = null;
            return;
        }
    }

    // 移動実行
    gameState.poles[fromPole].pop();
    gameState.poles[toPoleId].push(disc);
    gameState.moves++;

    document.getElementById('moves').textContent = gameState.moves;
    
    // ディスク移動アニメーション
    animateDiscMove(disc);
    
    updateDisplay();

    // ゲーム完成確認
    checkWinCondition();

    gameState.draggedDisc = null;
}

// ディスク移動アニメーション
function animateDiscMove(discValue) {
    const allDiscs = document.querySelectorAll('.disc');
    allDiscs.forEach(disc => {
        if (parseInt(disc.textContent) === discValue) {
            disc.classList.add('moving');
            setTimeout(() => {
                disc.classList.remove('moving');
            }, 500);
        }
    });
}

// 勝利条件確認
function checkWinCondition() {
    if (gameState.poles.pole3.length === gameState.difficulty) {
        const targetMoves = Math.pow(2, gameState.difficulty) - 1;
        showMessage(
            `🎉 すごい！クリアしました！🎉\n移動回数：${gameState.moves}回（目標：${targetMoves}回）`,
            'success'
        );
        updateCharacterExpression('happy', 'やった〜！\nすごいぞ！');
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
