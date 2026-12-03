// Состояние игрока по умолчанию
let player = {
    name: "Игрок_Новичок",
    lvl: 1,
    exp: 0,
    money: 5000,
    faction: null,
    rankIndex: 0
};

let isWorking = false;

// Загрузка сохранения при старте
function loadGame() {
    const saved = localStorage.getItem("webRussiaSave");
    if (saved) {
        player = JSON.parse(saved);
    }
    updateUI();
    renderJobs();
    renderFactions();
}

// Сохранение в браузер
function saveGame() {
    localStorage.setItem("webRussiaSave", JSON.stringify(player));
    updateUI();
}

// Обновление верхней панели (HUD)
function updateUI() {
    document.getElementById("player-name").innerText = player.name;
    document.getElementById("player-lvl").innerText = player.lvl;
    document.getElementById("player-exp").innerText = player.exp;
    document.getElementById("player-money").innerText = player.money;

    if (player.faction) {
        const fObj = FACTIONS_DATA.find(f => f.id === player.faction);
        document.getElementById("player-faction").innerText = `${fObj.name} [${fObj.ranks[player.rankIndex]}]`;
    } else {
        document.getElementById("player-faction").innerText = "Безработный";
    }
}

// Вывод сообщений в лог
function addLog(text) {
    document.getElementById("log-box").innerText = `[Сервер]: ${text}`;
}

// Начисление опыта и повышение уровня
function addExp(amount) {
    player.exp += amount;
    if (player.exp >= 100) {
        player.lvl += 1;
        player.exp -= 100;
        addLog(`🎉 Поздравляем! Вы достигли ${player.lvl} уровня!`);
    }
}

// Отрисовка списка работ
function renderJobs() {
    const container = document.getElementById("jobs-list");
    container.innerHTML = "";

    JOBS_DATA.forEach(job => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <div>
                <h3>${job.name}</h3>
                <p>${job.desc}</p>
                <p>Требуется: <b>${job.lvl} уровень</b> | Зарплата: <b>${job.pay} ₽</b></p>
            </div>
            <button class="btn-action" onclick="startWork('${job.id}')" ${isWorking ? 'disabled' : ''}>
                Работать (${job.time} сек)
            </button>
        `;
        container.appendChild(card);
    });
}

// Процесс работы
function startWork(jobId) {
    if (isWorking) return;
    const job = JOBS_DATA.find(j => j.id === jobId);

    if (player.lvl < job.lvl) {
        addLog(`❌ Для работы "${job.name}" нужен ${job.lvl} уровень!`);
        return;
    }

    isWorking = true;
    renderJobs();
    addLog(`⏳ Вы начали смену на работе "${job.name}". Ожидайте ${job.time} сек...`);

    setTimeout(() => {
        player.money += job.pay;
        addExp(25);
        isWorking = false;
        addLog(`✅ Смена окончена! Вы заработали ${job.pay} ₽ и +25 EXP.`);
        saveGame();
        renderJobs();
    }, job.time * 1000);
}

// Отрисовка фракций
function renderFactions() {
    const container = document.getElementById("factions-list");
    container.innerHTML = "";

    FACTIONS_DATA.forEach(fac => {
        const isMember = player.faction === fac.id;
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <div>
                <h3>${fac.name}</h3>
                <p>${fac.desc}</p>
                <p>Требуется: <b>${fac.lvl} уровень</b> | Зарплата (PayDay): <b>${fac.salary} ₽</b></p>
            </div>
            <button class="btn-action" onclick="joinFaction('${fac.id}')">
                ${isMember ? 'Вы уже состоите' : 'Пройти собеседование'}
            </button>
        `;
        container.appendChild(card);
    });
}

// Вступление во фракцию
function joinFaction(facId) {
    const fac = FACTIONS_DATA.find(f => f.id === facId);
    if (player.lvl < fac.lvl) {
        addLog(`❌ Отказ! Для вступления в ${fac.name} нужен ${fac.lvl} уровень.`);
        return;
    }
    player.faction = fac.id;
    player.rankIndex = 0;
    addLog(`🎖️ Вы успешно прошли собеседование в ${fac.name}! Ваше звание: ${fac.ranks[0]}.`);
    saveGame();
    renderFactions();
}

// Переключение вкладок
function openTab(tabId) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));
    document.getElementById(tabId).classList.add("active");
}

// Смена ника и сброс
function changeName() {
    const newName = document.getElementById("name-input").value.trim();
    if (newName) {
        player.name = newName;
        saveGame();
        addLog(`Вы сменили РП-ник на ${newName}`);
    }
}

function resetSave() {
    localStorage.removeItem("webRussiaSave");
    location.reload();
}

// Запуск игры
loadGame();
