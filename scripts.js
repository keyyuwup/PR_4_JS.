// Глобальні змінні
let map = null;
let watchId = null;
// Координати Коледжу
const ourCoords = {
    latitude: 48.94321,
    longitude: 24.73380
};

document.addEventListener('DOMContentLoaded', () => {
    // Ініціалізація карти при завантаженні сторінки
    initMap();
    
    // Прив'язка кнопок
    document.getElementById("watch").onclick = watchLocation;
    document.getElementById("clearWatch").onclick = clearWatch;
    document.getElementById("goToDest").onclick = goToDestination;
});

// --- ЧАСТИНА 1 & 2: GEOLOCATION API ---

function watchLocation() {
    if (navigator.geolocation) {
        // Запускаємо стеження. options додані для високої точності
        const options = {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        };
        watchId = navigator.geolocation.watchPosition(displayLocation, displayError, options);
        alert("Стеження розпочато!");
    } else {
        alert("Oops, no geolocation support");
    }
}

function clearWatch() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
        document.getElementById("location").innerHTML += " (Стеження зупинено)";
        alert("Стеження зупинено.");
    }
}

function displayLocation(position) {
    let latitude = position.coords.latitude;
    let longitude = position.coords.longitude;
    let accuracy = position.coords.accuracy;
    let timestamp = new Date(position.timestamp).toLocaleTimeString();

    // 1. Вивід тексту
    let div = document.getElementById("location");
    div.innerHTML = `You are at Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)} <br> 
                     (Точність: ${accuracy.toFixed(1)} м)`;

    // 2. Розрахунок дистанції
    let km = computeDistance(position.coords, ourCoords);
    let distDiv = document.getElementById("distance");
    distDiv.innerHTML = `Ви знаходитесь за ${km.toFixed(2)} км від Коледжу`;

    // 3. ІНДИВІДУАЛЬНЕ ЗАВДАННЯ: Оновлення карти
    updateMap(latitude, longitude, accuracy, timestamp);
}

// Обробка помилок (з твого завдання)
function displayError(error) {
    const errorTypes = {
        0: "Unknown error",
        1: "Permission denied by user",
        2: "Position is not available",
        3: "Request timed out"
    };
    let errorMessage = errorTypes[error.code];
    if (error.code == 0 || error.code == 2) {
        errorMessage = errorMessage + " " + error.message;
    }
    let div = document.getElementById("location");
    div.innerHTML = errorMessage;
}

// Формула гаверсинуса (з завдання)
function computeDistance(startCoords, destCoords) {
    let startLatRads = degreesToRadians(startCoords.latitude);
    let startLongRads = degreesToRadians(startCoords.longitude);
    let destLatRads = degreesToRadians(destCoords.latitude);
    let destLongRads = degreesToRadians(destCoords.longitude);

    let Radius = 6371; // радіус Землі в км
    let distance = Math.acos(Math.sin(startLatRads) * Math.sin(destLatRads) +
                   Math.cos(startLatRads) * Math.cos(destLatRads) *
                   Math.cos(startLongRads - destLongRads)) * Radius;
    return distance;
}

function degreesToRadians(degrees) {
    return (degrees * Math.PI) / 180;
}

// --- ІНДИВІДУАЛЬНЕ ЗАВДАННЯ: РОБОТА З КАРТОЮ (LEAFLET) ---

function initMap() {
    // Створюємо карту і центруємо її на Івано-Франківську за замовчуванням
    map = L.map('map').setView([48.9226, 24.7111], 13);

    // Додаємо шар мапи (використовуємо OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Додаємо маркер коледжу (статичний)
    L.marker([ourCoords.latitude, ourCoords.longitude])
        .addTo(map)
        .bindPopup("<b>Коледж</b><br>Ми тут!")
        .openPopup();
}

function updateMap(lat, lng, accuracy, time) {
    if (!map) return;

    // Центруємо карту на новій позиції
    map.setView([lat, lng], 16);

    // Додаємо маркер вашого розташування
    L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`<b>Я тут!</b><br>Час: ${time}<br>Точність: ${accuracy}м`)
        .openPopup();

    // Додаємо коло точності
    L.circle([lat, lng], { radius: accuracy }).addTo(map);
}

// Завдання 7: Скрол до обраного пункту призначення
function goToDestination() {
    let lat = parseFloat(document.getElementById("destLat").value);
    let lng = parseFloat(document.getElementById("destLng").value);

    if (isNaN(lat) || isNaN(lng)) {
        alert("Будь ласка, введіть коректні координати!");
        return;
    }

    // Анімація перельоту до точки
    map.flyTo([lat, lng], 16, {
        animate: true,
        duration: 2 // тривалість польоту в секундах
    });

    // Ставимо там маркер
    L.marker([lat, lng])
        .addTo(map)
        .bindPopup("<b>Пункт призначення</b><br>Ви хотіли сюди.")
        .openPopup();
}