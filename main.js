import * as THREE from 'three';

// シーンを作成
const scene = new THREE.Scene();

// カメラを作成
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

// テクスチャをロード
const textureLoader = new THREE.TextureLoader();
const texturePaths = {
    ISU: 'ISU.png',
    MIZU: 'MIZU.png',
    SAUNA: 'SAUNA.png'
};
const loadedTextures = {};
for (const key in texturePaths) {
    loadedTextures[key] = textureLoader.load(texturePaths[key]);
}

// シンボルリスト (表示順を考慮)
const symbols = ['ISU', 'MIZU', 'SAUNA']; // 3つのシンボル

// リールを作成
const reels = [];
const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5); // リールのサイズ

// 各リールの状態
const reelStates = [
    { isSpinning: false, targetRotationY: 0, currentSymbol: '' },
    { isSpinning: false, targetRotationY: 0, currentSymbol: '' },
    { isSpinning: false, targetRotationY: 0, currentSymbol: '' }
];

for (let i = 0; i < 3; i++) {
    const materials = [];
    // 各面にランダムなシンボルを割り当てる
    for (let j = 0; j < 6; j++) {
        const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        materials.push(new THREE.MeshBasicMaterial({ map: loadedTextures[randomSymbol] }));
    }
    const reel = new THREE.Mesh(geometry, materials);
    reel.position.x = (i - 1) * 2.5; // リールの間隔を調整
    reels.push(reel);
    scene.add(reel);
}

// レンダラーを作成
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ウィンドウのリサイズに対応
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

let allReelsStopped = true; // 全てのリールが停止しているか

// スタートボタンのイベントリスナー
const startButton = document.getElementById('startButton');
startButton.addEventListener('click', () => {
    if (allReelsStopped) {
        // 全てのリールが停止している場合、回転を開始
        reels.forEach((reel, index) => {
            reelStates[index].isSpinning = true;
            reelStates[index].currentSymbol = ''; // 結果をリセット
        });
        allReelsStopped = false;
        checkResult.called = false; // 結果判定フラグをリセット
    }
});

// 画面クリックイベントリスナー (リール停止用)
window.addEventListener('click', (event) => {
    // スタートボタンがクリックされた場合は処理しない
    if (event.target.id === 'startButton') {
        return;
    }

    // 回転中のリールがある場合、順に停止させる
    for (let i = 0; i < reels.length; i++) {
        if (reelStates[i].isSpinning) {
            // 停止するリールの目標回転角度を計算
            const targetSymbolIndex = Math.floor(Math.random() * symbols.length);
            reelStates[i].currentSymbol = symbols[targetSymbolIndex];
            reelStates[i].targetRotationY = reels[i].rotation.y + (2 * Math.PI * 5) + (targetSymbolIndex * (2 * Math.PI / symbols.length));

            reelStates[i].isSpinning = false; // 回転を停止状態へ移行
            break; // 1つずつ停止させる
        }
    }
});

// アニメーションループ
function animate() {
    requestAnimationFrame(animate);

    let allStopped = true;
    reels.forEach((reel, index) => {
        if (reelStates[index].isSpinning) {
            reel.rotation.y += 0.2; // 回転速度
            allStopped = false;
        } else if (reelStates[index].currentSymbol !== '') { // 停止中だがまだ目標角度に達していない
            const diff = reelStates[index].targetRotationY - reel.rotation.y;
            if (Math.abs(diff) > 0.01) { // 目標角度に近づける
                reel.rotation.y += diff * 0.1; // 減速しながら目標へ
                allStopped = false;
            } else {
                reel.rotation.y = reelStates[index].targetRotationY; // スナップ
            }
        }
    });

    allReelsStopped = allStopped; // 全てのリールが停止したか更新

    renderer.render(scene, camera);

    // 全てのリールが停止したら結果を判定
    if (allReelsStopped && !checkResult.called) {
        checkResult();
    }
}

function checkResult() {
    checkResult.called = true; // 判定は一度だけ行う

    const results = reelStates.map(state => state.currentSymbol);
    console.log('Reel Results:', results);

    if (results[0] === results[1] && results[1] === results[2] && results[0] !== '') {
        console.log('揃いました！', results[0]);
        alert(`揃いました！ ${results[0]}`);
    } else if (results[0] !== '' && results[1] !== '' && results[2] !== '') { // 全てのリールが停止し、結果が確定した場合
        console.log('残念！');
        alert('残念！');
    }
}

animate();