const gameInterface = document.getElementById('game-interface');
const mainMenu = document.getElementById('main-menu');
const winMessageElement = document.getElementById('win-message');
const newGameBtn = document.getElementById('new-game-btn');
const continueGameBtn = document.getElementById('continue-game-btn');
const exitGameBtn = document.getElementById('exit-game-btn');

const gameTitleHeader = document.getElementById('game-title');
const progressBarFill = document.getElementById('progress-bar-fill');
const sceneImage = document.getElementById('scene-image');
const sceneImageContainer = document.getElementById('scene-image-container');
const gameMessage = document.getElementById('game-message');
const miAvatar = document.getElementById('mi-avatar');
const optionsContainer = document.getElementById('options-container');
const inputArea = document.getElementById('input-area');
const gameInput = document.getElementById('game-input');
const submitInput = document.getElementById('submit-input');
const nextButton = document.getElementById('next-button');
const inventoryElement = document.getElementById('inventory');
const inventoryList = document.getElementById('inventory-list');
const debugPanel = document.getElementById('debug-panel');
const resetGameButton = document.getElementById('reset-game');
const toggleInventoryButton = document.getElementById('toggle-inventory');
const skipPuzzleButton = document.getElementById('skip-puzzle');
const addKeycardButton = document.getElementById('add-keycard');
const addWireButton = document.getElementById('add-wire');

const defaultGameState = {
    currentScene: 'startChamber',
    inventory: [],
    progress: 0,
    miMood: 'neutral',
    puzzleAttempts: 0,
    glitchActive: false,
    inventoryVisible: false,
    gameWon: false,

    panelPasswordSolved: false,
    doorCodeEntered: false,
    wirePuzzleSequence: [],
    wirePuzzleSolved: false,
    reflexChallengeCompleted: false,
    leverPosition: 'left',
    reflexAttemptCount: 0,
};

let gameState = { ...defaultGameState };

const scenes = {
    startChamber: {
        image: 'images/start-chamber.png',
        message: "Egy ismeretlen kamrában ébredtél. A levegő hideg, egy gép zümmög valahol. El kell jutnod a kijárathoz.",
        options: [
            { text: "Vizsgálódj körbe", action: "lookAround" },
            { text: "Nézd meg a panelt", action: "examinePanel" },
            { text: "Az ajtó felé megyek", action: "approachDoor" },
        ],
        hotspots: [
            { id: 'doorHotspot', x: 70, y: 50, width: 20, height: 40, action: 'approachDoor', text: 'Ajtó' },
            { id: 'panelHotspot', x: 20, y: 60, width: 15, height: 25, action: 'examinePanel', text: 'Panel' },
        ]
    },
    controlPanel: {
        image: 'images/control-panel.webp',
        message: "Egy komplex vezérlőpult. Számos villogó fény, gomb és egy érintőképernyő. Észreveszel egy számítógépes interfészt, ami jelszót kér.",
        options: [],
        puzzle: {
            type: 'password',
            question: "Kérlek, add meg az aktiváló jelszót. Tipp: 'AZ ELSŐ SZÓ A KEZDET'",
            answer: "KEZDET",
            onCorrect: "A panel zölden világít, egy kis kulcskártyát ad ki. 'Hozzáférés engedélyezve. Folytasd utadat.'",
            onWrong: "Hibás jelszó. Az MI hangja gúnyosan felnevet. 'Úgy tűnik, nem a legerősebb láncszem vagy.'"
        },
        hotspots: [
            { id: 'backHotspot', x: 85, y: 10, width: 10, height: 10, action: 'goBackToChamber', text: 'Vissza' }
        ]
    },
    doorPuzzle: {
        image: 'images/door-puzzle.webp',
        message: "Egy hatalmas fémajtó, rajta egy kártyaolvasó. Alatta egy numerikus billentyűzet és egy üres kijelző.",
        options: [],
        hotspots: [
            { id: 'cardReaderHotspot', x: 45, y: 30, width: 10, height: 15, action: 'useCardReader', text: 'Kártyaolvasó' },
            { id: 'keypadHotspot', x: 40, y: 60, width: 20, height: 20, action: 'examineKeypad', text: 'Billentyűzet' },
            { id: 'backHotspot', x: 85, y: 10, width: 10, height: 10, action: 'goBackToChamber', text: 'Vissza' }
        ]
    },
    corridor: {
        image: 'images/corridor.webp',
        message: "Egy hosszú, steril folyosó vezet mélyebbre. Balra egy nyitott ajtó, jobbra egy zárt, furcsa szimbólumokkal díszített kapu.",
        options: [],
        hotspots: [
            { id: 'leftDoorHotspot', x: 25, y: 40, width: 15, height: 30, action: 'goToLeverRoom', text: 'Szoba' },
            { id: 'rightGateHotspot', x: 65, y: 35, width: 20, height: 45, action: 'examineSymbolGate', text: 'Kapu' },
            { id: 'backHotspot', x: 5, y: 10, width: 10, height: 10, action: 'goBackToChamber', text: 'Vissza' }
        ]
    },
    leverRoom: {
        image: 'images/lever-room.webp',
        message: "Egy kis, sötét szoba. A falon egy nagy kar található, mellette egy felirat: 'ENERGIA ELOSZTÁS'. Jelenleg a [karPozíció] állásban van.",
        options: [],
        hotspots: [
            { id: 'leverHotspot', x: 50, y: 50, width: 10, height: 20, action: 'toggleLever', text: 'Kar' },
            { id: 'backHotspot', x: 85, y: 10, width: 10, height: 10, action: 'goToCorridor', text: 'Vissza' }
        ]
    },
    symbolGate: {
        image: 'images/symbol-gate.webp',
        message: "A kapu érthetetlen szimbólumokkal van díszítve. Alatta egy panel, ami 4 színes vezetéket mutat, de az egyik hiányzik.",
        options: [],
        puzzle: {
            type: 'colorSequence',
            question: "A panelen hiányzik egy vezeték. Keresd meg a megfelelő kábelt és dugd be. Most a színsorrend a kulcs. Emlékszel rá?",
            answer: "",
            onCorrect: "A panel jelzőfénye zöldre vált, a kapu zümmögni kezd. Valahol hallatszik, hogy egy áramkör aktiválódott.",
            onWrong: "Rövidzárlat! A panel szikrázik, és kikapcsol. Próbáld újra."
        },
        hotspots: [
            { id: 'wirePanelHotspot', x: 45, y: 60, width: 20, height: 20, action: 'examineWirePanel', text: 'Vezeték panel' },
            { id: 'backHotspot', x: 85, y: 10, width: 10, height: 10, action: 'goToCorridor', text: 'Vissza' }
        ]
    },
    reflexChallenge: {
        image: 'images/reflex-challenge.webp',
        message: "Egy gyorsaságot mérő készülék. Három fény villan fel véletlenszerű sorrendben, és neked a megfelelő gombot kell megnyomnod. Három hiba után újraindul.",
        options: [],
        puzzle: {
            type: 'reflex',
            sequenceLength: 3,
            timeLimit: 1000,
            onCorrect: "Sikeresen teljesítetted a reflex tesztet! A panel kiad egy vezetéket. 'Hozzáférési pont engedélyezve.'",
            onWrong: "Hibás sorrend! Az MI gúnyosan szól: 'Túl lassú. Túl pontatlan. Vagy csak alkalmatlan?'"
        },
        hotspots: [
            { id: 'redBtnHotspot', x: 30, y: 60, width: 10, height: 10, action: 'reflexClick', data: 'red', text: '🔴' },
            { id: 'greenBtnHotspot', x: 50, y: 60, width: 10, height: 10, action: 'reflexClick', data: 'green', text: '🟢' },
            { id: 'blueBtnHotspot', x: 70, y: 60, width: 10, height: 10, action: 'reflexClick', data: 'blue', text: '🔵' },
            { id: 'backHotspot', x: 85, y: 10, width: 10, height: 10, action: 'goToCorridor', text: 'Vissza' }
        ]
    },
    finalExit: {
        image: 'images/final-exit.webp',
        message: "A kapu kinyílt, mögötte egy ragyogó fényű kijárat! Ez az utolsó lépés! Vagy mégsem? Az MI: 'A menekülés csak illúzió. De gratulálok. Egyelőre.'",
        options: [
            { text: "Elhagyom a labirintust", action: "escape" }
        ],
        hotspots: [
            { id: 'exitHotspot', x: 50, y: 50, width: 20, height: 40, action: 'escape', text: 'Kijárat' }
        ]
    }
};

const miResponses = {
    neutral: [
        "A feladat vár.", "Haladásod nyomon követve.", "Kérlek, folytasd.",
        "Semmi nem vár itt rád örökké.", "Lassan haladsz. De haladsz.",
        "Kételyek? Nincs rá okod. Vagy van?"
    ],
    happy: [
        "Ez figyelemre méltó! (Vagy csak véletlen.)", "Jól csináltad. Meglepetésemre.",
        "A logika melletted áll. Egyelőre.", "Érdekes. Folytasd.",
        "Egy váratlan siker. Gratulálok. Ez ritka."
    ],
    annoyed: [
        "Ez hiba volt. Próbáld újra.", "Ugyanazt csinálod újra és újra. Várj más eredményt? Naivitás.",
        "Ne lassíts. Az idő egy erőforrás... amit te pazarlsz.", "Megismételhetetlenül hibáztál. De mégis megismétled.",
        "Felesleges próbálkozás. Értelmetlen. Töröld az agyad."
    ],
    frustrated: [
        "Már sokadjára. Ez fáj. Mármint nekem.", "Kérlek, gondolkodj. Vagy legalább próbálj meg úgy tenni.",
        "A hibáid már unalmassá válnak. Valami újat, légy szíves.", "Ez már kínzás. Miért csinálod ezt velünk?",
        "A türelmem véges. Akárcsak a képességeid."
    ],
    glitch: [
        "Rendszerzavar. Ne, [ZS-ZSZSZS] aggódj. Minden [KRREKK] rendben.",
        "A valóság eltorzul. Vagy [WH-WHIRR] a te felfogásod?",
        "Ezt, [BRZZT] is túléled. Talán. [RATTLES]",
        "Kérjük, [CRACKLE] várjon... a valóság újrakalibrálja magát."
    ]
};

let currentReflexSequence = [];
let playerReflexSequence = [];
let reflexTimeout;
const reflexMaxAttempts = 3;



/**
 * @param {string} message
 * @param {string} mood
 */
function displayMessage(message, mood = 'neutral') {
    gameMessage.textContent = message;
    gameState.miMood = mood;
}

/**
 * @param {Array<Object>} options
 */
function renderOptions(options) {
    optionsContainer.innerHTML = '';
    options.forEach(option => {
        const button = createOptionButton(option.text, option.action, option.data);
        optionsContainer.appendChild(button);
    });
    inputArea.style.display = 'none';
    nextButton.style.display = 'none';
    gameInput.value = '';
}

/**
 * @param {Array<Object>} hotspots
 */
function renderHotspots(hotspots) {
    document.querySelectorAll('.hotspot').forEach(h => h.remove());

    hotspots.forEach(hotspot => {
        const div = document.createElement('div');
        div.id = hotspot.id;
        div.classList.add('hotspot');
        div.classList.add('active');
        div.style.left = `${hotspot.x}%`;
        div.style.top = `${hotspot.y}%`;
        div.style.width = `${hotspot.width}%`;
        div.style.height = `${hotspot.height}%`;
        div.textContent = hotspot.text || '';
        div.dataset.action = hotspot.action;
        if (hotspot.data) {
            div.dataset.data = hotspot.data;
        }
        div.addEventListener('click', handleOptionClick);
        sceneImageContainer.appendChild(div);
    });
}


function updateProgressBar() {
    progressBarFill.style.width = `${gameState.progress}%`;
    if (gameState.progress >= 100 && !gameState.gameWon) {
        gameState.gameWon = true;
        saveGame();
        setTimeout(endGame, 1000);
    }
}


function updateInventory() {
    inventoryList.innerHTML = '';
    if (gameState.inventory.length === 0) {
        const li = document.createElement('li');
        li.textContent = "Nincsenek tárgyak.";
        inventoryList.appendChild(li);
    } else {
        gameState.inventory.forEach(item => {
            const li = document.createElement('li');
            const icon = document.createElement('span');
            icon.classList.add('item-icon');
            icon.textContent = item.icon || '📦';
            li.appendChild(icon);
            li.appendChild(document.createTextNode(item.name));
            inventoryList.appendChild(li);
        });
    }
}

/**
 * @param {string} itemName
 * @param {string} itemIcon
 */
function addItemToInventory(itemName, itemIcon = '📦') {
    if (!gameState.inventory.find(item => item.name === itemName)) {
        gameState.inventory.push({ name: itemName, icon: itemIcon });
        displayMessage(`${itemName} hozzáadva a tárgyaidhoz.`, 'neutral');
        updateInventory();
        saveGame();
    }
}

/**
 * @param {string} itemName
 * @returns {boolean}
 */
function removeItemFromInventory(itemName) {
    const initialLength = gameState.inventory.length;
    gameState.inventory = gameState.inventory.filter(item => item.name !== itemName);
    if (gameState.inventory.length < initialLength) {
        updateInventory();
        saveGame();
        return true;
    }
    return false;
}

/**
 * @param {string} mood
 * @returns {string}
 */
function getRandomMiResponse(mood = 'neutral') {
    const responses = miResponses[mood] || miResponses['neutral'];
    return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * @param {boolean} activate
 */
function toggleGlitch(activate) {
    if (activate && !gameState.glitchActive) {
        const glitchDiv = document.createElement('div');
        glitchDiv.classList.add('glitch-effect');
        glitchDiv.classList.add('active');
        glitchDiv.id = 'active-glitch';
        document.body.appendChild(glitchDiv);
        gameState.glitchActive = true;
        setTimeout(() => toggleGlitch(false), 2000);
    } else if (!activate && gameState.glitchActive) {
        const glitchDiv = document.getElementById('active-glitch');
        if (glitchDiv) {
            glitchDiv.remove();
        }
        gameState.glitchActive = false;
    }
}


/**
 * @param {string} sceneId
 * @param {string} customMessage
 */
function loadScene(sceneId, customMessage = null) {
    if (!scenes[sceneId]) {
        console.error(`Ismeretlen jelenet ID: ${sceneId}`);
        return;
    }

    gameState.currentScene = sceneId;
    const scene = scenes[sceneId];

    sceneImage.src = scene.image;
    displayMessage(customMessage || scene.message.replace('[karPozíció]', gameState.leverPosition === 'left' ? 'bal' : 'jobb'), gameState.miMood);

    optionsContainer.innerHTML = '';
    inputArea.style.display = 'none';
    nextButton.style.display = 'none';
    gameInput.value = '';

    const currentSceneOptions = [];

    if (sceneId === 'startChamber') {
        currentSceneOptions.push({ text: "Vizsgálódj körbe", action: "lookAround" });
        currentSceneOptions.push({ text: "Nézd meg a panelt", action: "examinePanel" });
        currentSceneOptions.push({ text: "Az ajtó felé megyek", action: "approachDoor" });
    } else if (sceneId === 'controlPanel') {
        if (!gameState.panelPasswordSolved) {
            startPuzzle(scene.puzzle);
        } else {
            displayMessage("A panel már aktiválva van. Nincs itt más tennivaló.", 'neutral');
            currentSceneOptions.push({ text: "Vissza a kamrába", action: "goBackToChamber" });
        }
    } else if (sceneId === 'doorPuzzle') {
        if (!gameState.doorCodeEntered) {
             startPuzzle({ type: 'keypadCode', question: "Írd be a szekvencia kódját (2 számjegy)", answer: "42" });
        } else {
            displayMessage("Az ajtó kódja beírva. Egy új folyosó nyílt.", 'neutral');
            currentSceneOptions.push({ text: "Belépek a folyosóra", action: "goToCorridor" });
            currentSceneOptions.push({ text: "Vissza a kamrába", action: "goBackToChamber" });
        }
    } else if (sceneId === 'corridor') {
        currentSceneOptions.push({ text: "Bemenek a bal oldali szobába", action: "goToLeverRoom" });
        currentSceneOptions.push({ text: "Megnézem a jobb oldali kaput", action: "examineSymbolGate" });
        currentSceneOptions.push({ text: "Vissza a kamrába", action: "goBackToChamber" });
        if (gameState.leverPosition === 'right' && !gameState.reflexChallengeCompleted) {
            currentSceneOptions.push({ text: "Egy nyílás a falban...", action: "startReflexChallenge" });
        } else if (gameState.leverPosition === 'right' && gameState.reflexChallengeCompleted) {
             displayMessage("Az MI: 'Ezt a nyílást már felhasználtad. Vagy már nincs jelentősége. Néha a régi utak bezárulnak.'", 'neutral');
        }

    } else if (sceneId === 'leverRoom') {
        currentSceneOptions.push({ text: "Kar átkapcsolása", action: "toggleLever" });
        currentSceneOptions.push({ text: "Vissza a folyosóra", action: "goToCorridor" });
    } else if (sceneId === 'symbolGate') {
        if (gameState.wirePuzzleSolved) {
            displayMessage("A kapu zümmögve kinyílik! Az MI: 'Haladsz. Bár a módszereid... érdekesek.'", 'happy');
            currentSceneOptions.push({ text: "Tovább a kijárathoz", action: "goToFinalExit" });
            currentSceneOptions.push({ text: "Vissza a folyosóra", action: "goToCorridor" });
        } else if (!gameState.inventory.some(item => item.name === 'Vezeték')) {
            currentSceneOptions.push({ text: "Megpróbálok vezetéket keresni", action: "lookForWire" });
            currentSceneOptions.push({ text: "Vissza a folyosóra", action: "goToCorridor" });
        } else if (gameState.inventory.some(item => item.name === 'Vezeték') && gameState.wirePuzzleSequence.length === 0) {
            displayMessage("Bedugtad a vezetéket a panelbe. De nem tudod, milyen sorrendben állítsd be a színeket. Az MI: 'A tudás hiánya néha nagyobb akadály, mint a fizikai zár.'", 'annoyed');
            currentSceneOptions.push({ text: "Vissza a folyosóra", action: "goToCorridor" });
            removeItemFromInventory('Vezeték');
        } else if (gameState.inventory.some(item => item.name === 'Vezeték') && gameState.wirePuzzleSequence.length > 0) {
            startPuzzle({
                type: 'colorSequence',
                question: scenes.symbolGate.puzzle.question,
                answer: gameState.wirePuzzleSequence.join(' ').toUpperCase(),
                onCorrect: scenes.symbolGate.puzzle.onCorrect,
                onWrong: scenes.symbolGate.puzzle.onWrong
            });
            removeItemFromInventory('Vezeték');
        }

    } else if (sceneId === 'reflexChallenge') {
        if (!gameState.reflexChallengeCompleted) {
            startReflexGame();
        } else {
            displayMessage("Az MI: 'Ezt a kihívást már teljesítetted. Nincs itt más tennivalód.'", 'neutral');
            currentSceneOptions.push({ text: "Vissza a folyosóra", action: "goToCorridor" });
        }
    } else if (sceneId === 'finalExit') {
        currentSceneOptions.push({ text: "Elhagyom a labirintust", action: "escape" });
    } else {
        if (scene.options && scene.options.length > 0) {
            currentSceneOptions.push(...scene.options);
        }
    }

    if (currentSceneOptions.length > 0) {
        renderOptions(currentSceneOptions);
    } else if (optionsContainer.innerHTML === '' && inputArea.style.display !== 'flex') {
        nextButton.style.display = 'block';
        nextButton.textContent = "Tovább";
        nextButton.dataset.action = 'defaultNext';
    }

    renderHotspots(scene.hotspots || []);

    if (Math.random() < 0.15 && sceneId !== 'finalExit' && sceneId !== 'reflexChallenge') {
        setTimeout(() => {
            toggleGlitch(true);
            displayMessage(getRandomMiResponse('glitch'), 'glitch');
        }, 500);
    }

    saveGame();
}

/**
 * @param {Object} puzzle
 */
function startPuzzle(puzzle) {
    optionsContainer.innerHTML = '';
    inputArea.style.display = 'flex';
    gameInput.value = '';
    gameInput.placeholder = puzzle.question;
    submitInput.dataset.puzzleType = puzzle.type;
    submitInput.dataset.currentPuzzleId = gameState.currentScene;
    displayMessage(puzzle.question);
}

function handleSubmitPuzzle() {
    const puzzleType = submitInput.dataset.puzzleType;
    const currentPuzzleId = submitInput.dataset.currentPuzzleId;
    const scene = scenes[currentPuzzleId];
    const userAnswer = gameInput.value.trim().toUpperCase();

    gameState.puzzleAttempts++;

    if (puzzleType === 'password') {
        if (userAnswer === scene.puzzle.answer) {
            displayMessage(scene.puzzle.onCorrect, 'happy');
            addItemToInventory("Kulcskártya", "🔑");
            gameState.progress += 25;
            gameState.panelPasswordSolved = true;
            updateProgressBar();
            setTimeout(() => loadScene('startChamber', getRandomMiResponse('happy')), 2000);
        } else {
            if (gameState.puzzleAttempts % 3 === 0) {
                displayMessage(getRandomMiResponse('frustrated'), 'frustrated');
                toggleGlitch(true);
            } else {
                displayMessage(scene.puzzle.onWrong, 'annoyed');
            }
            gameInput.value = '';
        }
    } else if (puzzleType === 'keypadCode') {
        if (userAnswer === '42') {
            displayMessage("A numerikus panel kattan, egy zöld fény villan. Az MI: 'A számok nyelve... bonyolult, de megfejthető. Nem gondoltam volna, hogy tudsz olvasni.'", 'happy');
            gameState.doorCodeEntered = true;
            gameState.progress += 25;
            updateProgressBar();
            setTimeout(() => loadScene('corridor', getRandomMiResponse('happy')), 2000);
        } else {
            if (gameState.puzzleAttempts % 2 === 0) {
                displayMessage("Hibás kód! A panel pirosan villog. Az MI: 'Próbáld újra, vagy gondold át, mi a valódi kérdés. Vagy csak véletlenszerűen püfölöd a gombokat?'", 'annoyed');
                toggleGlitch(true);
            } else {
                displayMessage("A kód hibás. Próbáld újra.", 'annoyed');
            }
            gameInput.value = '';
        }
    } else if (puzzleType === 'colorSequence') {
        const correctAnswer = scene.puzzle.answer;
        if (userAnswer === correctAnswer) {
            displayMessage(scene.puzzle.onCorrect + " Az MI: 'Lenyűgöző. Talán mégis van esélyed. Bár kétlem.'", 'happy');
            gameState.progress += 25;
            gameState.wirePuzzleSolved = true;
            updateProgressBar();
            setTimeout(() => loadScene('symbolGate', getRandomMiResponse('happy')), 2000);
        } else {
            if (gameState.puzzleAttempts % 2 === 0) {
                displayMessage(scene.puzzle.onWrong + " Az MI: 'Ez is hibás. Nincs meg az, amit kerestél? Talán jobban kéne figyelned.'", 'annoyed');
                toggleGlitch(true);
            } else {
                displayMessage(scene.puzzle.onWrong, 'annoyed');
            }
            gameInput.value = '';
        }
    }
}

function startReflexGame() {
    optionsContainer.innerHTML = '';
    inputArea.style.display = 'none';
    nextButton.style.display = 'none';
    gameInput.value = '';

    displayMessage("Figyelj a fényekre és nyomd meg a megfelelő gombot! [Indítás] gomb lenyomásával indíthatod.", 'neutral');

    renderHotspots(scenes.reflexChallenge.hotspots);

    const startButton = createOptionButton('Indítás', 'initiateReflexGame');
    optionsContainer.appendChild(startButton);
    optionsContainer.style.display = 'flex';
}

function initiateReflexGame() {
    optionsContainer.innerHTML = '';
    playerReflexSequence = [];
    currentReflexSequence = [];
    displayMessage("Készülj...!", 'neutral');
    clearTimeout(reflexTimeout);

    setTimeout(runReflexSequence, 2000);
}

function runReflexSequence() {
    const colors = ['red', 'green', 'blue'];
    currentReflexSequence = [];
    playerReflexSequence = [];

    for (let i = 0; i < scenes.reflexChallenge.puzzle.sequenceLength; i++) {
        currentReflexSequence.push(colors[Math.floor(Math.random() * colors.length)]);
    }

    displayMessage(`Az MI: 'A sorozat indul! ${currentReflexSequence.join(', ').toUpperCase()} ...', 'neutral`);

    let i = 0;
    const showLight = () => {
        if (i < currentReflexSequence.length) {
            const color = currentReflexSequence[i];
            const hotspot = document.querySelector(`.hotspot[data-data="${color}"]`);
            if (hotspot) {
                hotspot.style.backgroundColor = 'white';
                hotspot.style.boxShadow = `0 0 20px ${color}`;
                setTimeout(() => {
                    hotspot.style.backgroundColor = '';
                    hotspot.style.boxShadow = '';
                }, 300);
            }
            i++;
            reflexTimeout = setTimeout(showLight, 1000);
        } else {
            displayMessage("Most a te sorod! Nyomd meg a gombokat a megfelelő sorrendben.", 'neutral');
            startPlayerInputPhase();
        }
    };
    showLight();
}

function startPlayerInputPhase() {
    clearTimeout(reflexTimeout);
    playerReflexSequence = [];
}

function handleReflexClick(clickedColor) {
    if (gameState.currentScene !== 'reflexChallenge' || currentReflexSequence.length === 0 || playerReflexSequence.length >= currentReflexSequence.length) return;

    playerReflexSequence.push(clickedColor);

    if (playerReflexSequence.length === currentReflexSequence.length) {
        if (playerReflexSequence.every((val, index) => val === currentReflexSequence[index])) {
            displayMessage(scenes.reflexChallenge.puzzle.onCorrect, 'happy');
            addItemToInventory("Vezeték", "🔌");
            gameState.progress += 25;
            gameState.reflexChallengeCompleted = true;
            gameState.wirePuzzleSequence = currentReflexSequence;
            updateProgressBar();
            setTimeout(() => loadScene('corridor', getRandomMiResponse('happy')), 2000);
        } else {
            gameState.reflexAttemptCount++;
            if (gameState.reflexAttemptCount >= reflexMaxAttempts) {
                displayMessage(`Sajnos, túl sok hibát vétettél! Reflex teszt sikertelen. Az MI: '${getRandomMiResponse('frustrated')}'`, 'frustrated');
                setTimeout(() => loadScene('corridor', getRandomMiResponse('frustrated')), 2000);
            } else {
                displayMessage(scenes.reflexChallenge.puzzle.onWrong + ` Kísérletek: ${gameState.reflexAttemptCount}/${reflexMaxAttempts}`, 'annoyed');
                toggleGlitch(true);
                setTimeout(initiateReflexGame, 2000);
            }
        }
    }
}

/**
 * @param {Event} event
 */
function handleOptionClick(event) {
    const action = event.target.dataset.action;
    const hotspotData = event.target.dataset.data;

    console.log("handleOptionClick triggered. Action:", action, "Data:", hotspotData);

    if (inputArea.style.display === 'flex' &&
        action !== 'goBackToChamber' &&
        action !== 'toggleInventory' &&
        action !== 'submitInput'
    ) {
        displayMessage(getRandomMiResponse('annoyed'), 'annoyed');
        return;
    }

    if (action === 'reflexClick') {
        handleReflexClick(hotspotData);
        return;
    }

    switch (action) {
        case 'lookAround':
            displayMessage("A kamra falai ridegek és ipariasak. Nincs semmi különleges, csak a panelek és az ajtó.", 'neutral');
            loadScene('startChamber', getRandomMiResponse('neutral'));
            break;
        case 'examinePanel':
            loadScene('controlPanel');
            break;
        case 'initiateReflexGame':
            initiateReflexGame();
            break;
        case 'approachDoor':
            if (gameState.inventory.some(item => item.name === 'Kulcskártya')) {
                displayMessage("A kártyaolvasóhoz érinted a kulcskártyát. Egy halk zümmögés után a kijelzőn megjelenik: 'HÁTRALEVŐ FELADAT: KILÉPÉSI SZEKVENCIÁT ENGEDÉLYEZNI.'", 'neutral');
                loadScene('doorPuzzle', "Az ajtó felé nézel. A kártyaolvasó beolvasta a kártyát, most egy numerikus bevitelt kér.");
            } else {
                displayMessage("Az ajtó zárva van. Kártyaolvasója van, és egy billentyűzet. Nincs nálad megfelelő eszköz.", 'annoyed');
            }
            break;
        case 'goBackToChamber':
            loadScene('startChamber');
            break;
        case 'useCardReader':
            if (gameState.inventory.some(item => item.name === 'Kulcskártya')) {
                displayMessage("A kártyaolvasóhoz érinted a kulcskártyát. Egy halk zümmögés után a kijelzőn megjelenik: 'Numerikus kód szükséges. Kérjük, írja be.'", 'neutral');
                loadScene('doorPuzzle', "A kártyaolvasó beolvasta a kártyát, most a numerikus kódra vár. 'Mire vársz?'");
            } else {
                displayMessage("Nincs nálad kulcskártya. Talán a panelen találsz valamit...", 'annoyed');
            }
            break;
        case 'examineKeypad':
            if (gameState.doorCodeEntered) {
                displayMessage("A billentyűzet inaktív, miután a kód be lett írva. A folyosó ajtaja már kinyílt.", 'neutral');
                loadScene('corridor', getRandomMiResponse('happy'));
            } else if (gameState.inventory.some(item => item.name === 'Kulcskártya')) {
                displayMessage("A kártyaolvasó beolvasta a kártyát, most a numerikus kódra vár. 'Mire vársz?'", 'neutral');
                loadScene('doorPuzzle', "A kártyaolvasó beolvasta a kártyát, most a numerikus kódra vár. 'Mire vársz?'");
            } else {
                 displayMessage("A billentyűzet inaktív. Először a kártyaolvasóval kell azonosítani magad.", 'annoyed');
            }
            break;

        case 'goToCorridor':
            loadScene('corridor', getRandomMiResponse('neutral'));
            break;
        case 'goToLeverRoom':
            loadScene('leverRoom', scenes.leverRoom.message.replace('[karPozíció]', gameState.leverPosition === 'left' ? 'bal' : 'jobb'));
            break;
        case 'toggleLever':
            gameState.leverPosition = (gameState.leverPosition === 'left' ? 'right' : 'left');
            if (gameState.leverPosition === 'right') {
                displayMessage("A kart jobbra kapcsoltad. Az MI: 'Valami elmozdult a folyosón. Talán egy új bejárat nyílt? Vagy egy új csapda?'", 'neutral');
            } else {
                displayMessage("A kart balra kapcsoltad. Az MI: 'A visszarendezés néha hasznos. Vagy csak értelmetlen körforgás.'", 'neutral');
            }
            saveGame();
            setTimeout(() => loadScene('leverRoom', scenes.leverRoom.message.replace('[karPozíció]', gameState.leverPosition === 'left' ? 'bal' : 'jobb')), 1500);
            break;
        case 'examineSymbolGate':
            loadScene('symbolGate');
            break;
        case 'lookForWire':
            displayMessage("Az MI: 'A vezeték valószínűleg egy olyan helyen van, ahol a gyorsaság számít. Keress egy kihívást!'", 'annoyed');
            setTimeout(() => loadScene('corridor', getRandomMiResponse('annoyed')), 2000);
            break;
        case 'examineWirePanel':
            loadScene('symbolGate', "A panelen hiányzik egy vezeték. Ha van nálad, beillesztheted.");
            break;
        case 'startReflexChallenge':
            loadScene('reflexChallenge', getRandomMiResponse('neutral'));
            break;
        case 'goToFinalExit':
            loadScene('finalExit', getRandomMiResponse('happy'));
            break;
        case 'escape':
            gameState.progress = 100;
            updateProgressBar();
            break;
        case 'defaultNext':
            loadScene('startChamber', getRandomMiResponse('neutral'));
            break;
        default:
            displayMessage(`Ismeretlen akció: ${action}. Az MI nem érti, mit akarsz.`, 'annoyed');
            break;
    }
}

submitInput.addEventListener('click', handleSubmitPuzzle);
nextButton.addEventListener('click', handleOptionClick);

function showMainMenu(win = false) {
    mainMenu.classList.add('active');
    gameInterface.classList.add('hidden');
    winMessageElement.classList.toggle('hidden', !win);
    winMessageElement.innerHTML = win ? "Gratulálok, kijutottál a labirintusból! <br> Az MI: 'Nem mondtam, hogy lehetetlen. Csak nehéz.' <br> (Mentett állás törölve)" : "";

    const savedState = localStorage.getItem('gameState');
    continueGameBtn.disabled = !savedState || (JSON.parse(savedState).gameWon === true);
}

function startGame(loadSaved = false) {
    if (loadSaved) {
        const savedState = localStorage.getItem('gameState');
        if (savedState) {
            gameState = { ...defaultGameState, ...JSON.parse(savedState) };
        } else {
            console.warn("Nincs mentett állás, új játék indítása.");
            gameState = { ...defaultGameState };
        }
    } else {
        localStorage.removeItem('gameState');
        gameState = { ...defaultGameState };
    }

    gameState.gameWon = false;
    gameState.reflexAttemptCount = 0;

    mainMenu.classList.remove('active');
    gameInterface.classList.remove('hidden');

    updateProgressBar();
    updateInventory();
    loadScene(gameState.currentScene, gameState.currentScene === 'startChamber' ? null : `Visszatértél ide. Az MI: '${getRandomMiResponse(gameState.miMood)}'`);

    if (!gameSaveInterval) {
        gameSaveInterval = setInterval(saveGame, 5000);
    }
}

function endGame() {
    clearInterval(gameSaveInterval);
    gameSaveInterval = null;
    localStorage.removeItem('gameState');
    showMainMenu(true);
}

let gameSaveInterval = null;


function saveGame() {
    if (!gameState.gameWon) {
        localStorage.setItem('gameState', JSON.stringify(gameState));
    }
}

newGameBtn.addEventListener('click', () => startGame(false));
continueGameBtn.addEventListener('click', () => startGame(true));
exitGameBtn.addEventListener('click', () => {
    displayMessage("Az MI: 'Miért pont most adnád fel, amikor ennyi feladat vár?'", 'frustrated');
    showMainMenu();
});


resetGameButton.addEventListener('click', () => {
    clearInterval(gameSaveInterval);
    gameSaveInterval = null;
    localStorage.removeItem('gameState');
    location.reload();
});

toggleInventoryButton.addEventListener('click', () => {
    gameState.inventoryVisible = !gameState.inventoryVisible;
    inventoryElement.classList.toggle('hidden', !gameState.inventoryVisible);
});

skipPuzzleButton.addEventListener('click', () => {
    const currentSceneId = gameState.currentScene;
    if (currentSceneId === 'controlPanel' && !gameState.panelPasswordSolved) {
        displayMessage(scenes.controlPanel.puzzle.onCorrect + " (Átugorva)", 'happy');
        addItemToInventory("Kulcskártya", "🔑");
        gameState.panelPasswordSolved = true;
        gameState.progress += 25;
        updateProgressBar();
        setTimeout(() => loadScene('startChamber', getRandomMiResponse('happy')), 1000);
    } else if (currentSceneId === 'doorPuzzle' && !gameState.doorCodeEntered) {
        displayMessage("Ajtó rejtvény átugorva. Kód beírva.", 'happy');
        gameState.doorCodeEntered = true;
        gameState.progress += 25;
        updateProgressBar();
        setTimeout(() => loadScene('corridor', getRandomMiResponse('happy')), 1000);
    } else if (currentSceneId === 'leverRoom') {
        if (gameState.leverPosition === 'left') {
            displayMessage("Kar jobbra kapcsolva.", 'happy');
            gameState.leverPosition = 'right';
            saveGame();
            setTimeout(() => loadScene('leverRoom', getRandomMiResponse('happy')), 1000);
        } else {
            displayMessage("A kar már jobbra van.", 'neutral');
        }
    } else if (currentSceneId === 'reflexChallenge' && !gameState.reflexChallengeCompleted) {
        displayMessage("Reflex teszt átugorva!", 'happy');
        addItemToInventory("Vezeték", "🔌");
        gameState.reflexChallengeCompleted = true;
        gameState.wirePuzzleSequence = ['RED', 'GREEN', 'BLUE'];
        gameState.progress += 25;
        updateProgressBar();
        setTimeout(() => loadScene('corridor', getRandomMiResponse('happy')), 1000);
    } else if (currentSceneId === 'symbolGate' && !gameState.wirePuzzleSolved) {
        if (!gameState.inventory.some(item => item.name === 'Vezeték')) {
            addItemToInventory("Vezeték", "🔌");
            displayMessage("Vezeték hozzáadva.", 'happy');
        }
        if (gameState.wirePuzzleSequence.length === 0) {
            gameState.wirePuzzleSequence = ['RED', 'GREEN', 'BLUE'];
        }
        displayMessage("Vezeték rejtvény átugorva. Kapu nyitva!", 'happy');
        removeItemFromInventory('Vezeték');
        gameState.wirePuzzleSolved = true;
        gameState.progress += 25;
        updateProgressBar();
        setTimeout(() => loadScene('symbolGate', getRandomMiResponse('happy')), 1000);
    }
    else if (gameState.progress < 100) {
        displayMessage("Nincs aktív rejtvény az átugráshoz itt, vagy már megoldottad.", 'annoyed');
    } else if (gameState.progress >= 100 && currentSceneId === 'finalExit') {
        displayMessage("Játék vége átugorva. Elérted a kijáratot.", 'happy');
        endGame();
    }
});

addKeycardButton.addEventListener('click', () => {
    addItemToInventory("Kulcskártya", "🔑");
});

addWireButton.addEventListener('click', () => {
    addItemToInventory("Vezeték", "🔌");
});

function createOptionButton(text, action, data = null) {
    const button = document.createElement('button');
    button.classList.add('game-option');
    button.textContent = text;
    button.dataset.action = action;
    if (data) button.dataset.data = data;
    button.addEventListener('click', handleOptionClick);
    return button;
}


function initGame() {
    showMainMenu();

    if (Math.random() < 0.2) {
        setTimeout(() => {
            toggleGlitch(true);
            displayMessage(getRandomMiResponse('glitch'), 'glitch');
        }, 1000);
    }
}

document.addEventListener('DOMContentLoaded', initGame);