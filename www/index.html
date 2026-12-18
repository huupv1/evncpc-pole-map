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

const GEO_HEADERS = {
  "Accept": "application/json",
  "Accept-Language": "vi-VN,vi;q=0.9",
  "User-Agent": "EVNCPC-PoleFinder/1.1 (Android)"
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
const searchInput = document.getElementById("searchInput");
const btnClearSearch = document.getElementById("btnClearSearch");
const searchResults = document.getElementById("searchResults");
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
let searchDebounceTimer = null;
let latestGeoReqId = 0;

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
searchInput.value = `${DEFAULT_LAT.toFixed(6)}, ${DEFAULT_LON.toFixed(6)}`;
radiusInput.value = String(DEFAULT_RADIUS_M);
updateClearButton();

// --- Tiện ích chung ---
function setStatus(msg, type = "") {
  statusBar.textContent = msg;
  statusBar.className = type;
}

function updateClearButton() {
  btnClearSearch.classList.toggle("show", searchInput.value.trim().length > 0);
}

function hideSearchResults() {
  searchResults.classList.remove("show");
  searchResults.innerHTML = "";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

function tryParseCoordinates(str) {
  const cleaned = str.trim();
  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*[,/\s]+\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;

  let lat = Number(match[1]);
  let lon = Number(match[2]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;

  // Tự đảo nếu nhập ngược (Lon trước, Lat sau) trong phạm vi Việt Nam
  if (lat >= 100 && lat <= 112 && lon >= 7 && lon <= 25) {
    [lat, lon] = [lon, lat];
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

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

// --- Tìm kiếm địa điểm (Nominatim + Dự phòng Photon) ---
async function httpGetJson(url, headers = {}) {
  const capHttp = window.Capacitor?.Plugins?.CapacitorHttp;
  if (capHttp) {
    const res = await capHttp.get({
      url,
      headers,
      connectTimeout: 10000,
      readTimeout: 10000
    });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  }
  const res = await fetch(url, { headers: { "Accept": "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function searchPlaces(query) {
  const encoded = encodeURIComponent(query.trim());

  // Ưu tiên 1: Nominatim (OpenStreetMap) - chính xác cao với địa chỉ tiếng Việt
  try {
    const nomUrl =
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encoded}` +
      `&countrycodes=vn&accept-language=vi&limit=6`;
    const data = await httpGetJson(nomUrl, GEO_HEADERS);
    if (Array.isArray(data) && data.length > 0) {
      return data
        .map((item) => {
          const full = item.display_name || query;
          const parts = full.split(",");
          return {
            title: (item.name || parts[0] || full).trim(),
            subtitle: full,
            lat: Number(item.lat),
            lon: Number(item.lon)
          };
        })
        .filter((p) => !Number.isNaN(p.lat) && !Number.isNaN(p.lon));
    }
  } catch (_) {
    // Chuyển sang nguồn dự phòng bên dưới
  }

  // Ưu tiên 2: Photon (Komoot) - dự phòng khi Nominatim bận
  try {
    const photonUrl =
      `https://photon.komoot.io/api/?q=${encoded}&limit=6` +
      `&lat=${currentCenter.lat}&lon=${currentCenter.lon}`;
    const data = await httpGetJson(photonUrl, { "Accept": "application/json" });
    const features = Array.isArray(data?.features) ? data.features : [];
    return features
      .map((f) => {
        const props = f.properties || {};
        const coords = f.geometry?.coordinates || [];
        const title = props.name || props.street || props.city || query;
        const subParts = [props.street, props.district, props.city, props.state, props.country].filter(Boolean);
        return {
          title,
          subtitle: subParts.length ? subParts.join(", ") : title,
          lat: Number(coords[1]),
          lon: Number(coords[0])
        };
      })
      .filter((p) => !Number.isNaN(p.lat) && !Number.isNaN(p.lon));
  } catch (_) {
    return [];
  }
}

function renderSearchSuggestions(places) {
  searchResults.innerHTML = "";
  if (!places.length) {
    searchResults.innerHTML = '<div class="search-empty">Không tìm thấy địa điểm phù hợp.</div>';
    searchResults.classList.add("show");
    return;
  }

  for (const place of places) {
    const div = document.createElement("div");
    div.className = "search-item";
    div.innerHTML =
      `<div class="search-item-title">${escapeHtml(place.title)}</div>` +
      `<div class="search-item-sub">${escapeHtml(place.subtitle)}</div>`;
    div.addEventListener("click", () => {
      hideSearchResults();
      searchInput.blur();
      const lat = Number(place.lat.toFixed(6));
      const lon = Number(place.lon.toFixed(6));
      searchInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
      updateClearButton();
      runSearchAt(lat, lon, place.title);
    });
    searchResults.appendChild(div);
  }
  searchResults.classList.add("show");
}

async function triggerPlaceSearch(query, autoPickSingle = false) {
  const reqId = ++latestGeoReqId;
  if (autoPickSingle) {
    setStatus(`Đang tìm địa điểm "${query}"...`, "loading");
  }
  const places = await searchPlaces(query);
  if (reqId !== latestGeoReqId) return;

  if (autoPickSingle && places.length === 1) {
    hideSearchResults();
    const p = places[0];
    const lat = Number(p.lat.toFixed(6));
    const lon = Number(p.lon.toFixed(6));
    searchInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    updateClearButton();
    await runSearchAt(lat, lon, p.title);
    return;
  }

  renderSearchSuggestions(places);
  if (autoPickSingle) {
    if (places.length > 1) {
      setStatus(`Tìm thấy ${places.length} địa điểm. Chạm vào 1 kết quả trong danh sách.`, "success");
    } else {
      setStatus(`Không tìm thấy địa điểm "${query}". Thử thêm tên tỉnh/thành phố.`, "warn");
    }
  }
}

// --- Gọi API EVNCPC qua CapacitorHttp ---
async function warmupSession(capHttp) {
  try {
    await capHttp.get({
      url: HOME_URL,
      headers: { "Accept": "text/html,application/xhtml+xml,*/*", "Accept-Language": "vi-VN,vi;q=0.9" },
      connectTimeout: 8000,
      readTimeout: 8000
    });
    sessionWarmedUp = true;
  } catch (_) {}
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

// --- Vẽ cột điện lên bản đồ ---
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
      hideSearchResults();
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

// --- Tìm kiếm cột điện theo tọa độ hoặc địa điểm ---
async function runSearchAt(lat, lon, placeLabel = "") {
  let radius;
  try {
    radius = getRadius();
  } catch (err) {
    setStatus(err.message, "error");
    return;
  }

  hidePoleCard();
  hideSearchResults();
  btnSearch.disabled = true;
  currentPoles = [];
  poleLayerGroup.clearLayers();
  updateCenterVisual(lat, lon, radius, true);

  const labelText = placeLabel ? `${placeLabel} (${lat}, ${lon})` : `(${lat}, ${lon})`;
  setStatus(`Đang tìm cột điện quanh ${labelText} trong ${radius}m...`, "loading");

  try {
    const poles = await fetchPolesFromAPI(lat, lon, radius);
    currentPoles = poles;
    renderPoles();

    if (poles.length === 0) {
      setStatus(`Không có cột điện nào trong bán kính ${radius}m quanh ${placeLabel || `${lat}, ${lon}`}.`, "warn");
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

async function handleSearchSubmit() {
  const raw = searchInput.value.trim();
  if (!raw) {
    setStatus("Vui lòng nhập tên địa điểm hoặc tọa độ (Lat, Lon).", "error");
    return;
  }

  clearTimeout(searchDebounceTimer);
  const coords = tryParseCoordinates(raw);
  if (coords) {
    searchInput.value = `${coords.lat.toFixed(6)}, ${coords.lon.toFixed(6)}`;
    updateClearButton();
    await runSearchAt(coords.lat, coords.lon);
  } else {
    await triggerPlaceSearch(raw, true);
  }
}

// --- Định vị GPS hiện tại ---
async function locateAndSearch() {
  setStatus("Đang lấy tọa độ GPS hiện tại...", "loading");
  hidePoleCard();
  hideSearchResults();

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

    const rLat = Number(lat.toFixed(6));
    const rLon = Number(lon.toFixed(6));
    searchInput.value = `${rLat.toFixed(6)}, ${rLon.toFixed(6)}`;
    updateClearButton();
    await runSearchAt(rLat, rLon, "Vị trí GPS");
  } catch (err) {
    setStatus(`Không lấy được GPS (hãy bật Vị trí trên điện thoại): ${err.message || err}`, "error");
  }
}

// --- Gắn sự kiện giao diện ---
btnSearch.addEventListener("click", handleSearchSubmit);

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSearchSubmit();
  }
});

searchInput.addEventListener("input", () => {
  updateClearButton();
  clearTimeout(searchDebounceTimer);
  const val = searchInput.value.trim();

  if (val.length < 3 || tryParseCoordinates(val)) {
    hideSearchResults();
    return;
  }

  searchDebounceTimer = setTimeout(() => {
    triggerPlaceSearch(val, false);
  }, 450);
});

btnClearSearch.addEventListener("click", () => {
  searchInput.value = "";
  updateClearButton();
  hideSearchResults();
  searchInput.focus();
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
  searchInput.value = `${DEFAULT_LAT.toFixed(6)}, ${DEFAULT_LON.toFixed(6)}`;
  updateClearButton();
  hidePoleCard();
  hideSearchResults();
  currentPoles = [];
  poleLayerGroup.clearLayers();
  updateCenterVisual(DEFAULT_LAT, DEFAULT_LON, r, true);
  setStatus(`Đã về tâm mặc định (${DEFAULT_LAT}, ${DEFAULT_LON}).`);
});

map.on("click", (e) => {
  hidePoleCard();
  hideSearchResults();
  const lat = Number(e.latlng.lat.toFixed(6));
  const lon = Number(e.latlng.lng.toFixed(6));
  const r = Number(radiusInput.value) > 0 ? Number(radiusInput.value) : DEFAULT_RADIUS_M;
  searchInput.value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
  updateClearButton();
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
