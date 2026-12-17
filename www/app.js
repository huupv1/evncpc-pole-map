const API_URL = "https://cskh-api.cpc.vn/api/remote/getLocationNear";
const HOME_URL = "https://cskh.cpc.vn/";

const DEFAULT_LAT = 16.046222;
const DEFAULT_LON = 108.207536;
const DEFAULT_RADIUS_M = 500;

const API_HEADERS = {
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
  "Content-Type": "application/json;charset=UTF-8",
  "Origin": "https://cskh.cpc.vn",
  "Referer": "https://cskh.cpc.vn/"
};

const TILE_LAYERS = {
  hybrid: {
    url: "https://mt0.google.com/vt/lyrs=y&hl=vi&x={x}&y={y}&z={z}&s=Ga",
    maxZoom: 21
  },
  satellite: {
    url: "https://mt0.google.com/vt/lyrs=s&hl=vi&x={x}&y={y}&z={z}&s=Ga",
    maxZoom: 21
  },
  roadmap: {
    url: "https://mt0.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}&s=Ga",
    maxZoom: 21
  },
  osm: {
    url: "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
    maxZoom: 19
  }
};

// DOM Elements
const coordInput = document.getElementById("coordInput");
const radiusInput = document.getElementById("radiusInput");
const btnSearch = document.getElementById("btnSearch");
const btnResetCenter = document.getElementById("btnResetCenter");
const btnGps = document.getElementById("btnGps");
const mapTypeSelect = document.getElementById("mapTypeSelect");
const chkShowLabels = document.getElementById("chkShowLabels");
const statusBar = document.getElementById("statusBar");

const poleCard = document.getElementById("poleCard");
const cardTitle = document.getElementById("cardTitle");
const cardInfo = document.getElementById("cardInfo");
const cardClose = document.getElementById("cardClose");
const btnCopyCoord = document.getElementById("btnCopyCoord");
const btnNavigate = document.getElementById("btnNavigate");

// App State
let currentCenter = { lat: DEFAULT_LAT, lon: DEFAULT_LON };
let currentPoles = [];
let selectedPole = null;
let sessionWarmedUp = false;

// Khởi tạo bản đồ Leaflet
const map = L.map("map", { zoomControl: true }).setView([DEFAULT_LAT, DEFAULT_LON], 16);
let activeTileLayer = null;

function setMapLayer(key) {
  const cfg = TILE_LAYERS[key] || TILE_LAYERS.hybrid;
  if (activeTileLayer) map.removeLayer(activeTileLayer);
  activeTileLayer = L.tileLayer(cfg.url, { maxZoom: cfg.maxZoom }).addTo(map);
}
setMapLayer("hybrid");

// Các lớp đối tượng trên bản đồ
const centerIcon = L.divIcon({
  className: "",
  html: '<div class="center-pin"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

let centerMarker = L.marker([DEFAULT_LAT, DEFAULT_LON], { icon: centerIcon, zIndexOffset: 500 }).addTo(map);
let radiusCircle = L.circle([DEFAULT_LAT, DEFAULT_LON], {
  radius: DEFAULT_RADIUS_M,
  color: "#00e5ff",
  weight: 2,
  fillColor: "#00e5ff",
  fillOpacity: 0.08
}).addTo(map);

const poleLayerGroup = L.layerGroup().addTo(map);

// Khởi tạo giá trị mặc định
coordInput.value = `${DEFAULT_LAT.toFixed(6)}, ${DEFAULT_LON.toFixed(6)}`;
radiusInput.value = String(DEFAULT_RADIUS_M);

// --- Tiện ích toán học & tọa độ ---
function setStatus(msg, type = "") {
  statusBar.textContent = msg;
  statusBar.className = type;
}

function haversineM(lat1, lon1, lat2, lon2) {
  const R = 6371000.0;
  const toRad = (d) => (d * Math.PI) / 180;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dPhi = toRad(lat2 - lat1);
  const dLam = toRad(lon2 - lon1);
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLam = toRad(lon2 - lon1);
  const x = Math.sin(dLam) * Math.cos(phi2);
  const y =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
  return ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360;
}

function parseCoordinates(str) {
  const parts = str.trim().split(/[,/\s]+/).filter(Boolean);
  if (parts.length !== 2) {
    throw new Error("Nhập đúng 2 giá trị Lat, Lon (VD: 16.046222, 108.207536).");
  }
  let lat = Number(parts[0]);
  let lon = Number(parts[1]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    throw new Error("Tọa độ phải là số hợp lệ.");
  }
  // Tự đảo nếu nhập ngược (Lon trước, Lat sau) trong phạm vi Việt Nam
  if (lat >= 100 && lat <= 112 && lon >= 7 && lon <= 25) {
    [lat, lon] = [lon, lat];
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error("Tọa độ nằm ngoài phạm vi hợp lệ.");
  }
  return { lat: Number(lat.toFixed(6)), lon: Number(lon.toFixed(6)) };
}

function getRadius() {
  const r = Number(radiusInput.value);
  if (!r || r <= 0) throw new Error("Bán kính phải lớn hơn 0.");
  return r;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function updateCenterVisual(lat, lon, radius, fitBounds = false) {
  currentCenter = { lat, lon };
  centerMarker.setLatLng([lat, lon]);
  radiusCircle.setLatLng([lat, lon]).setRadius(radius);
  if (fitBounds) {
    map.fitBounds(radiusCircle.getBounds(), { padding: [24, 24], maxZoom: 18 });
  }
}

// --- Gọi API EVNCPC qua CapacitorHttp (vượt CORS trên Android) ---
async function warmupSession(capHttp) {
  try {
    await capHttp.get({
      url: HOME_URL,
      headers: { "Accept": "text/html,application/xhtml+xml,*/*", "Accept-Language": "vi-VN,vi;q=0.9" },
      connectTimeout: 8000,
      readTimeout: 8000
    });
    sessionWarmedUp = true;
  } catch (_) {
    // Bỏ qua nếu trang chủ chậm, vẫn thử gọi API chính
  }
}

function extractPoleList(rawData) {
  let parsed = rawData;
  if (typeof rawData === "string") {
    parsed = JSON.parse(rawData);
  }
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    for (const k of ["data", "result", "items", "list"]) {
      if (Array.isArray(parsed[k])) return parsed[k];
    }
  }
  return [];
}

async function fetchPolesFromAPI(lat, lon, maxRadiusM, maxRetries = 3) {
  const capHttp = window.Capacitor?.Plugins?.CapacitorHttp;
  const payload = { lat: Number(lat), lng: Number(lon) };

  if (capHttp && !sessionWarmedUp) {
    await warmupSession(capHttp);
  }

  let lastError = "Không thể kết nối máy chủ EVNCPC.";

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      let status = 0;
      let rawData = null;

      if (capHttp) {
        const res = await capHttp.post({
          url: API_URL,
          headers: API_HEADERS,
          data: payload,
          connectTimeout: 15000,
          readTimeout: 15000
        });
        status = res.status;
        rawData = res.data;
      } else {
        // Fallback nếu chạy thử trên trình duyệt máy tính
        const res = await fetch(API_URL, {
          method: "POST",
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });
        status = res.status;
        rawData = await res.text();
      }

      if (status === 200) {
        const items = extractPoleList(rawData);
        const poles = [];
        const seen = new Set();

        for (const item of items) {
          const pLat = Number(item.x_COT);
          const pLon = Number(item.y_COT);
          const soCot = String(item.sO_COT || "").trim();
          if (Number.isNaN(pLat) || Number.isNaN(pLon)) continue;

          const dist = haversineM(lat, lon, pLat, pLon);
          if (dist > maxRadiusM) continue;

          const key = `${soCot}_${pLat.toFixed(7)}_${pLon.toFixed(7)}`;
          if (seen.has(key)) continue;
          seen.add(key);

          poles.push({
            sO_COT: soCot,
            lat: pLat,
            lon: pLon,
            distance_m: Math.round(dist * 10) / 10,
            bearing: Math.round(calculateBearing(lat, lon, pLat, pLon) * 10) / 10
          });
        }

        poles.sort((a, b) => a.distance_m - b.distance_m);
        return poles;
      }

      if ([400, 401, 403, 408, 429, 500, 502, 503, 504].includes(status)) {
        lastError = `Máy chủ phản hồi HTTP ${status}`;
        if (capHttp && [400, 401, 403, 429].includes(status)) {
          await warmupSession(capHttp);
        }
        if (attempt < maxRetries) {
          await sleep(900 * (attempt + 1) + Math.random() * 400);
          continue;
        }
      } else {
        throw new Error(`HTTP ${status}`);
      }
    } catch (err) {
      lastError = err?.message || String(err);
      if (attempt < maxRetries) {
        await sleep(800 * (attempt + 1));
        continue;
      }
    }
  }

  throw new Error(lastError);
}

// --- Vẽ cột điện lên bản đồ (kích thước nhỏ gọn ~1/3 tâm) ---
function renderPoles() {
  poleLayerGroup.clearLayers();
  const showLabels = chkShowLabels.checked;

  for (const p of currentPoles) {
    const marker = L.circleMarker([p.lat, p.lon], {
      radius: 5,
      color: "#e65100",
      weight: 1.8,
      fillColor: "#fde047",
      fillOpacity: 0.95
    });

    if (showLabels && p.sO_COT) {
      marker.bindTooltip(p.sO_COT, {
        permanent: true,
        direction: "top",
        offset: [0, -6],
        className: "pole-tooltip"
      });
    }

    marker.on("click", (e) => {
      L.DomEvent.stopPropagation(e);
      showPoleCard(p);
    });

    marker.addTo(poleLayerGroup);
  }
}

function showPoleCard(pole) {
  selectedPole = pole;
  cardTitle.textContent = `Cột điện: ${pole.sO_COT || "(Không tên)"}`;
  cardInfo.innerHTML =
    `Tọa độ: <b>${pole.lat}, ${pole.lon}</b><br>` +
    `Khoảng cách: <b>${pole.distance_m} m</b> &nbsp;|&nbsp; Góc phương vị: <b>${pole.bearing}°</b>`;
  btnNavigate.href = `https://www.google.com/maps/dir/?api=1&destination=${pole.lat},${pole.lon}`;
  poleCard.classList.add("show");
}

function hidePoleCard() {
  poleCard.classList.remove("show");
  selectedPole = null;
}

// --- Chức năng tìm kiếm chính ---
async function runSearch() {
  let lat, lon, radius;
  try {
    ({ lat, lon } = parseCoordinates(coordInput.value));
    radius = getRadius();
  } catch (err) {
    setStatus(err.message, "error");
    return;
  }

  coordInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  hidePoleCard();
  btnSearch.disabled = true;
  currentPoles = [];
  poleLayerGroup.clearLayers();
  updateCenterVisual(lat, lon, radius, true);
  setStatus(`Đang tìm cột điện quanh (${lat}, ${lon}) trong ${radius}m...`, "loading");

  try {
    const poles = await fetchPolesFromAPI(lat, lon, radius);
    currentPoles = poles;
    renderPoles();

    if (poles.length === 0) {
      setStatus(`Không có cột điện nào trong bán kính ${radius}m.`, "warn");
    } else {
      const nearest = poles[0];
      setStatus(
        `Tìm thấy ${poles.length} cột (Gần nhất: ${nearest.sO_COT || "N/A"} - ${nearest.distance_m}m). Chạm cột để chỉ đường.`,
        "success"
      );
    }
  } catch (err) {
    setStatus(`Lỗi: ${err.message}`, "error");
  } finally {
    btnSearch.disabled = false;
  }
}

// --- Định vị GPS hiện tại ---
async function locateAndSearch() {
  setStatus("Đang lấy tọa độ GPS hiện tại...", "loading");
  hidePoleCard();

  try {
    const capGeo = window.Capacitor?.Plugins?.Geolocation;
    let lat, lon;

    if (capGeo) {
      const perm = await capGeo.checkPermissions();
      if (perm.location !== "granted") {
        const req = await capGeo.requestPermissions();
        if (req.location !== "granted") {
          setStatus("Bạn chưa cấp quyền vị trí (GPS) cho ứng dụng.", "error");
          return;
        }
      }
      const pos = await capGeo.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000
      });
      lat = pos.coords.latitude;
      lon = pos.coords.longitude;
    } else if (navigator.geolocation) {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000
        });
      });
      lat = pos.coords.latitude;
      lon = pos.coords.longitude;
    } else {
      setStatus("Thiết bị không hỗ trợ GPS.", "error");
      return;
    }

    coordInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    await runSearch();
  } catch (err) {
    setStatus(`Không lấy được GPS (hãy bật Vị trí trên điện thoại): ${err.message || err}`, "error");
  }
}

// --- Gắn sự kiện giao diện ---
btnSearch.addEventListener("click", runSearch);
coordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runSearch();
});

radiusInput.addEventListener("input", () => {
  const r = Number(radiusInput.value);
  if (r > 0) radiusCircle.setRadius(r);
});

mapTypeSelect.addEventListener("change", () => setMapLayer(mapTypeSelect.value));
chkShowLabels.addEventListener("change", renderPoles);
btnGps.addEventListener("click", locateAndSearch);

btnResetCenter.addEventListener("click", () => {
  const r = Number(radiusInput.value) > 0 ? Number(radiusInput.value) : DEFAULT_RADIUS_M;
  coordInput.value = `${DEFAULT_LAT.toFixed(6)}, ${DEFAULT_LON.toFixed(6)}`;
  hidePoleCard();
  currentPoles = [];
  poleLayerGroup.clearLayers();
  updateCenterVisual(DEFAULT_LAT, DEFAULT_LON, r, true);
  setStatus(`Đã về tâm mặc định (${DEFAULT_LAT}, ${DEFAULT_LON}).`);
});

map.on("click", (e) => {
  hidePoleCard();
  const lat = Number(e.latlng.lat.toFixed(6));
  const lon = Number(e.latlng.lng.toFixed(6));
  const r = Number(radiusInput.value) > 0 ? Number(radiusInput.value) : DEFAULT_RADIUS_M;
  coordInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  currentPoles = [];
  poleLayerGroup.clearLayers();
  updateCenterVisual(lat, lon, r, false);
  setStatus(`Đã chọn tâm: ${lat}, ${lon}. Bấm "Tìm" để quét cột điện.`);
});

cardClose.addEventListener("click", hidePoleCard);

btnCopyCoord.addEventListener("click", async () => {
  if (!selectedPole) return;
  const text = `${selectedPole.lat}, ${selectedPole.lon}`;
  try {
    await navigator.clipboard.writeText(text);
    setStatus(`Đã copy tọa độ cột ${selectedPole.sO_COT}: ${text}`, "success");
  } catch (_) {
    prompt("Copy tọa độ cột:", text);
  }
});
