const cardData = [
    { img: 'images/image_5.png', author: 'ヨウ', authorIdx: 5 },
    { img: 'images/image_6.png', author: 'アリータ', authorIdx: 0 },
    { img: 'images/image_7.png', author: 'マオ', authorIdx: 1 },
    { img: 'images/image_8.png', author: 'たいちゃん', authorIdx: 2 },
    { img: 'demotest/1-01.jpg', author: 'ナナ', authorIdx: 3 },
    { img: 'demotest/1-02.jpg', author: 'ナナ', authorIdx: 3 },
    { img: 'demotest/1-03.jpg', author: 'ナナ', authorIdx: 3 },
    { img: 'demotest/1-04.jpg', author: 'ナナ', authorIdx: 3 },
    { img: 'demotest/1-05.jpg', author: 'ナナ', authorIdx: 3 },
    { img: 'demotest/1-06.jpg', author: 'ナナ', authorIdx: 3 }
];

const playerNames = ["アリータ", "マオ", "たいちゃん", "ナナ", "セグ", "ヨウ"];
let deck = [];
let scores = [0, 0, 0, 0, 0, 0];
let currentCardData = null;
let gameState = 0; 
let selectedWinnerIndices = [];

// サウンドの準備
const fanfareSound = new Audio('sounds/fanfare.mp3'); // ファイルパスに注意

function initGame() {
    deck = [];
    cardData.forEach(data => { for (let i = 0; i < 2; i++) deck.push({...data}); });
    deck.sort(() => Math.random() - 0.5);
    scores = [0, 0, 0, 0, 0, 0];
    gameState = 0;
    updateScoreDisplay();
}

// 👈 ここを大幅に強化！勝利演出ロジック
function checkWin() {
    updateScoreDisplay();
    scores.forEach((score, idx) => {
        if (score >= 10 && gameState !== -1) { // gameState !== -1 は多重発生防止
            gameState = -1; // ゲーム終了状態にする
            
            // 1. 勝利モーダルの表示
            document.getElementById('winner-text').innerText = `✨ ${playerNames[idx]} の勝利！ ✨`;
            document.getElementById('win-modal').style.display = 'flex';

            // 2. 音を鳴らす
            fanfareSound.play().catch(e => console.log("オーディオ再生に失敗（ブラウザの制限）:", e));

            // 3. 紙吹雪（ファンファーレエフェクト）
            shootConfetti();
        }
    });
}

// 紙吹雪を飛ばす関数
function shootConfetti() {
    // 豪華に3方向から飛ばす
    const duration = 3 * 1000; // 3秒間
    const end = Date.now() + duration;

    (function frame() {
        // 左側から
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#f1c40f', '#e74c3c', '#3498db'] // 金、赤、青
        });
        // 右側から
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#f1c40f', '#e74c3c', '#3498db']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame); // 3秒間繰り返す
        }
    }());
}

// --- これ以降は以前と変更なし ---

function showScoreEffect(playerIdx, points) {
    const playerBox = document.getElementById('p' + playerIdx);
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.innerText = `+${points}`;
    playerBox.appendChild(popup);
    playerBox.classList.add('getting-score');
    setTimeout(() => playerBox.classList.remove('getting-score'), 500);
    setTimeout(() => popup.remove(), 1200);
}

document.addEventListener('click', (e) => {
    if (gameState === -1) return; // 終了後はクリック無効
    if (e.target.closest('.player-box') || e.target.closest('.modal-content') || e.target.closest('.winner-btn') || e.target.closest('#reset-btn') || e.target.closest('#help-btn')) return;
    
    if (gameState === 0) {
        if (deck.length === 0) return alert("全てのカードを引き切りました！");
        currentCardData = deck.pop();
        showCard(currentCardData);
        gameState = 1;
    } else if (gameState === 1) {
        const card = document.getElementById('active-card');
        if (card) card.classList.add('is-flipped');
        gameState = 2;
    } else if (gameState === 2) {
        document.getElementById('modal-overlay').style.display = 'flex';
        document.getElementById('step1-modal').classList.remove('hidden');
        document.getElementById('step2-modal').classList.add('hidden');
    }
});

function handleBluffResult(isSuccess) {
    if (isSuccess) {
        const pIdx = currentCardData.authorIdx;
        scores[pIdx] += 2;
        showScoreEffect(pIdx, 2);
        checkWin();
        closeModal();
    }
}

function showWinnerSelection() {
    document.getElementById('step1-modal').classList.add('hidden');
    document.getElementById('step2-modal').classList.remove('hidden');
    const list = document.getElementById('winner-list');
    list.innerHTML = '';
    selectedWinnerIndices = [];
    playerNames.forEach((name, idx) => {
        if (idx === currentCardData.authorIdx) return;
        const btn = document.createElement('button');
        btn.className = 'winner-btn';
        btn.innerText = name;
        btn.onclick = () => {
            btn.classList.toggle('selected');
            const pos = selectedWinnerIndices.indexOf(idx);
            if (pos > -1) selectedWinnerIndices.splice(pos, 1);
            else selectedWinnerIndices.push(idx);
        };
        list.appendChild(btn);
    });
}

function submitWinners() {
    selectedWinnerIndices.forEach(idx => {
        scores[idx] += 1;
        showScoreEffect(idx, 1);
    });
    if (selectedWinnerIndices.length === 1) {
        const pIdx = currentCardData.authorIdx;
        scores[pIdx] += 1;
        setTimeout(() => showScoreEffect(pIdx, 1), 400);
    }
    checkWin();
    closeModal();
}

function showCard(data) {
    const area = document.getElementById('new-card-area');
    area.innerHTML = '<span class="label">Now open</span>';
    const card = document.createElement('div');
    card.className = 'card-front';
    card.id = 'active-card';
    card.style.backgroundImage = `url('${data.img}')`;
    const name = document.createElement('div');
    name.className = 'author-name';
    name.innerText = data.author;
    card.appendChild(name);
    area.appendChild(card);
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('new-card-area').innerHTML = '<span class="label">Now open</span>';
    gameState = 0;
}

function updateScoreDisplay() {
    scores.forEach((s, i) => { document.getElementById('s' + i).innerText = s; });
}

function closeHelp() { document.getElementById('help-modal').style.display = 'none'; }
document.getElementById('help-btn').onclick = () => document.getElementById('help-modal').style.display = 'flex';

initGame();