/**
 * QuickCom Darkstores (QcD) - Application Logic
 * Interactive map visualization of quick commerce dark store locations
 * 
 * Made by Indocurry | https://x.com/__Sithlord__
 */

// ==========================================
// CONSTANTS & CONFIG
// ==========================================
const CONFIG = {
    kmlPath: 'data/full_map_data.kml',
    tileLayer: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    tileLayerDark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    clusterThreshold: 10,
    // API Key loaded from external config.js (gitignored for security)
    orsApiKey: (typeof API_CONFIG !== 'undefined' && API_CONFIG.orsApiKey) ? API_CONFIG.orsApiKey : null,
    brands: {
        'Zepto': {
            color: '#6E44FF',
            icon: '<img src="assets/Zepto.svg" class="brand-logo-img" alt="Zepto">'
        },
        'Blinkit': {
            color: '#F7D046',
            icon: '<img src="assets/blinkit.svg" class="brand-logo-img" alt="Blinkit">'
        },
        'Instamart': {
            color: '#0FB9B1',
            icon: '<img src="assets/InstaMart.svg" class="brand-logo-img" alt="Instamart">'
        },
        'Unknown': {
            color: '#999999',
            icon: '<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z"/></svg>'
        }
    },
    cityMap: {
        'BLR': 'Bangalore', 'Bengaluru': 'Bangalore', 'Bangalore': 'Bangalore',
        'DEL': 'Delhi', 'New Delhi': 'Delhi', 'Delhi': 'Delhi', 'NCR': 'Delhi',
        'MUM': 'Mumbai', 'Mumbai': 'Mumbai',
        'PUNE': 'Pune', 'Pune': 'Pune',
        'HYD': 'Hyderabad', 'Hyderabad': 'Hyderabad',
        'CHE': 'Chennai', 'Chennai': 'Chennai', 'MAA': 'Chennai'
    },
    // Quick navigation presets per city
    areaPresets: {
        'Bangalore': [
            { name: 'Koramangala', lat: 12.9352, lon: 77.6245 },
            { name: 'Indiranagar', lat: 12.9784, lon: 77.6408 },
            { name: 'HSR Layout', lat: 12.9116, lon: 77.6389 },
            { name: 'Whitefield', lat: 12.9698, lon: 77.7500 },
            { name: 'Jayanagar', lat: 12.9299, lon: 77.5838 },
            { name: 'BTM Layout', lat: 12.9166, lon: 77.6101 }
        ],
        'Mumbai': [
            { name: 'Andheri', lat: 19.1136, lon: 72.8697 },
            { name: 'Bandra', lat: 19.0596, lon: 72.8295 },
            { name: 'Powai', lat: 19.1176, lon: 72.9060 },
            { name: 'Malad', lat: 19.1874, lon: 72.8484 },
            { name: 'Thane', lat: 19.2183, lon: 72.9781 }
        ],
        'Delhi': [
            { name: 'Connaught Place', lat: 28.6315, lon: 77.2167 },
            { name: 'Dwarka', lat: 28.5921, lon: 77.0460 },
            { name: 'Noida', lat: 28.5355, lon: 77.3910 },
            { name: 'Gurgaon', lat: 28.4595, lon: 77.0266 },
            { name: 'Saket', lat: 28.5245, lon: 77.2066 }
        ],
        'Hyderabad': [
            { name: 'Hitech City', lat: 17.4435, lon: 78.3772 },
            { name: 'Banjara Hills', lat: 17.4156, lon: 78.4347 },
            { name: 'Gachibowli', lat: 17.4401, lon: 78.3489 },
            { name: 'Madhapur', lat: 17.4486, lon: 78.3908 }
        ],
        'Chennai': [
            { name: 'T Nagar', lat: 13.0418, lon: 80.2341 },
            { name: 'Adyar', lat: 13.0012, lon: 80.2565 },
            { name: 'Anna Nagar', lat: 13.0850, lon: 80.2101 },
            { name: 'Velachery', lat: 12.9815, lon: 80.2180 }
        ],
        'Pune': [
            { name: 'Koregaon Park', lat: 18.5362, lon: 73.8939 },
            { name: 'Hinjewadi', lat: 18.5912, lon: 73.7380 },
            { name: 'Kothrud', lat: 18.5074, lon: 73.8077 },
            { name: 'Viman Nagar', lat: 18.5679, lon: 73.9143 }
        ]
    }
};

// ==========================================
// STATE MANAGEMENT & URL SYNC
// ==========================================
const state = {
    rawData: [],
    cities: [],
    selectedCity: null,
    enabledBrands: ['Zepto', 'Blinkit', 'Instamart'],
    showCoverage: true,   // Default ON
    showIntensity: false, // Phase 4
    researchMode: false,  // Phase 5: Gated
    showGaps: false,      // Phase 5: Voronoi
    showDensity: false,   // Phase 5: Overlap
    overlapHighlight: false, // Phase 2: Overlap
    coverageRadius: 0.8,  // Default: 10 min walk (~800m)
    isLoading: true,
    dropdownOpen: false,  // UI State
    viewMode: 'heatmap',  // 'polygons' | 'heatmap' - Default heatmap like competitor
    travelMode: 'walk'    // 'walk' | 'delivery'
};

// Load state from URL parameters
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);

    if (params.has('city')) state.selectedCity = params.get('city');

    if (params.has('brands')) {
        const brands = params.get('brands').split(',');
        state.enabledBrands = brands.filter(b => CONFIG.brands[b]);
    }

    if (params.has('coverage')) state.showCoverage = params.get('coverage') === '1';
    if (params.has('radius')) state.coverageRadius = parseFloat(params.get('radius')) || 0.8;
}

// Update URL based on state
function syncURL() {
    const params = new URLSearchParams();

    if (state.selectedCity) params.set('city', state.selectedCity);
    params.set('brands', state.enabledBrands.join(','));
    params.set('coverage', state.showCoverage ? '1' : '0');
    params.set('radius', state.coverageRadius);

    const newURL = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({}, '', newURL);
}

const listeners = [];
function subscribe(fn) { listeners.push(fn); }
function setState(updates) {
    Object.assign(state, updates);
    syncURL(); // Sync URL on every state change
    listeners.forEach(fn => fn(state));

    if (updates.rawData) renderFilters();
    renderUI();
    renderMap();
}

// ==========================================
// DOM ELEMENTS
// ==========================================
const dom = {
    // Dropdown
    cityTrigger: document.getElementById('select-trigger'),
    optionsContainer: document.getElementById('options-container'),
    citySearch: document.getElementById('city-search'),
    cityOptions: document.getElementById('city-options'),

    brandFilters: document.getElementById('brand-filters'),
    overlapToggle: document.getElementById('overlap-toggle'),
    intensityToggle: document.getElementById('intensity-toggle'),
    totalCount: document.getElementById('total-count'),
    statsPanel: document.getElementById('stats-panel'),
    sidebar: document.getElementById('sidebar'),
    menuBtn: document.getElementById('menu-btn'),
    mobileToggle: document.getElementById('mobile-toggle'),
    measureBtn: document.getElementById('measure-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    findNearestBtn: document.getElementById('find-nearest-btn'),
    areaPills: document.getElementById('area-pills'),
    viewModeTabs: document.getElementById('view-mode-tabs'),
    travelModeTabs: document.getElementById('travel-mode-tabs')
};

// ==========================================
// INITIALIZATION
// ==========================================
let map, markersLayer, coverageLayer, measureLayer, heatLayer;

async function init() {
    initMap();
    loadFromURL(); // Load defaults from URL
    setupEventListeners();
    await loadData();
}

function initMap() {
    map = L.map('map', { zoomControl: false }).setView([20.5937, 78.9629], 5);
    L.tileLayer(CONFIG.tileLayer, {
        attribution: CONFIG.attribution,
        maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    markersLayer = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 50,
        zoomToBoundsOnClick: false, // Phase 3: Spiderfy on click
        spiderfyOnMaxZoom: true
    });

    // Phase 3: Spiderfy Logic
    markersLayer.on('clusterclick', function (a) {
        a.layer.spiderfy();
    });

    map.addLayer(markersLayer);

    // Custom Pane for Coverage (Phase 2)
    const coveragePane = map.createPane('coveragePane');
    coveragePane.style.zIndex = 400; // Below markers (600)
    coveragePane.style.isolation = 'isolate'; // Prevent blending with map tiles

    coverageLayer = L.layerGroup().addTo(map);

    // Measure Pane (Phase 2)
    const measurePane = map.createPane('measurePane');
    measurePane.style.zIndex = 650; // Above markers

    measureLayer = L.layerGroup().addTo(map);
}

function setupEventListeners() {
    // Custom Dropdown Logic
    dom.cityTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDropdown();
    });

    document.addEventListener('click', (e) => {
        if (!dom.cityTrigger.contains(e.target) && !dom.optionsContainer.contains(e.target)) {
            closeDropdown();
        }
    });

    dom.citySearch.addEventListener('input', (e) => {
        renderCityOptions(e.target.value);
    });

    // Brand Toggles
    // Brand Toggles & Isolation
    dom.brandFilters.addEventListener('click', (e) => {
        // Find the closest brand-item (label)
        const item = e.target.closest('.brand-item');
        if (!item) return;

        // Prevent default to handle input changes manually
        e.preventDefault();

        const input = item.querySelector('input');
        const brand = input.value;
        const isShift = e.shiftKey;

        if (isShift) {
            // ISOLATION MODE
            // If already isolated to this brand, restore all (or toggle off, but spec says "Second Shift+Click on same brand" -> exit conditions)
            // Ideally, we just set enabledBrands to ONLY this brand.

            // If we are already isolated on this brand, maybe we want to restore? 
            // The User Spec says: "Second Shift+Click on same brand" -> Exit conditions. 
            // For now, let's implement: Shift+Click -> Isolate this one.

            // Check if currently isolated to this specific brand
            const isCurrentlyIsolated = state.enabledBrands.length === 1 && state.enabledBrands.includes(brand);

            if (isCurrentlyIsolated) {
                // Restore all brands (simplest exit) or Restore previous state? 
                // Spec says "Manual re-enable of another brand" is also exit.
                // Let's restore ALL brands for a smooth exit if they shift-click again.
                setState({ enabledBrands: Object.keys(CONFIG.brands) });
            } else {
                setState({ enabledBrands: [brand] });
            }

        } else {
            // NORMAL MODE (Toggle)
            const wasChecked = state.enabledBrands.includes(brand);
            const newBrands = wasChecked
                ? state.enabledBrands.filter(b => b !== brand)
                : [...state.enabledBrands, brand];

            setState({ enabledBrands: newBrands });
        }
    });

    // Overlap Toggle (inside Advanced section)
    if (dom.overlapToggle) {
        dom.overlapToggle.addEventListener('change', (e) => {
            setState({ overlapHighlight: e.target.checked });
        });
    }

    // Phase 4: Intensity Toggle
    if (dom.intensityToggle) {
        dom.intensityToggle.addEventListener('change', (e) => {
            setState({ showIntensity: e.target.checked });
        });
    }

    // Mobile Sidebar
    if (dom.menuBtn) {
        dom.menuBtn.addEventListener('click', () => dom.sidebar.classList.add('open'));
    }
    if (dom.mobileToggle) {
        dom.mobileToggle.addEventListener('click', () => dom.sidebar.classList.remove('open'));
    }

    // Phase 5: Research Mode Handlers
    const researchToggle = document.getElementById('research-mode-toggle');
    const researchControls = document.getElementById('research-controls');
    const gapToggle = document.getElementById('gap-toggle');
    const densityToggle = document.getElementById('density-toggle');

    if (researchToggle && researchControls) {
        researchToggle.addEventListener('change', (e) => {
            const isActive = e.target.checked;
            setState({ researchMode: isActive });
            researchControls.classList.toggle('hidden', !isActive);
            // Reset sub-toggles if turning off
            if (!isActive) {
                setState({ showGaps: false, showDensity: false });
                if (gapToggle) gapToggle.checked = false;
                if (densityToggle) densityToggle.checked = false;
            }
        });
    }

    if (gapToggle) {
        gapToggle.addEventListener('change', (e) => setState({ showGaps: e.target.checked }));
    }
    if (densityToggle) {
        densityToggle.addEventListener('change', (e) => setState({ showDensity: e.target.checked }));
    }

    // Measure Tool
    if (dom.measureBtn) {
        dom.measureBtn.addEventListener('click', () => {
            if (Measurement.active) Measurement.stop();
            else Measurement.start();
        });
    }

    // Phase 3: Theme Toggle
    if (dom.themeToggle) {
        dom.themeToggle.addEventListener('click', toggleTheme);
    }

    // Phase 3: Find Nearest
    if (dom.findNearestBtn) {
        dom.findNearestBtn.addEventListener('click', findNearestStore);
    }

    // View Mode Toggle (Heatmap / Polygons) - New tab-btn structure
    if (dom.viewModeTabs) {
        dom.viewModeTabs.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                dom.viewModeTabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                setState({ viewMode: btn.dataset.mode });
            });
        });
    }

    // Travel Mode Toggle (Walk / Delivery) - New tab-btn structure 
    if (dom.travelModeTabs) {
        dom.travelModeTabs.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                dom.travelModeTabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                // Use data-radius attribute or default values
                const radius = parseFloat(btn.dataset.radius) || (mode === 'walk' ? 0.8 : 2.5);
                setState({ travelMode: mode, coverageRadius: radius });
            });
        });
    }

    // Area Pills Click Handler (delegated)
    document.getElementById('area-pills').addEventListener('click', (e) => {
        const pill = e.target.closest('.area-pill');
        if (!pill) return;
        const lat = parseFloat(pill.dataset.lat);
        const lon = parseFloat(pill.dataset.lon);
        if (!isNaN(lat) && !isNaN(lon)) {
            map.flyTo([lat, lon], 15, { animate: true, duration: 1.2 });
        }
    });
}

// ==========================================
// PHASE 3: ENHANCEMENTS
// ==========================================
let isDarkMode = false;
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    dom.themeToggle.textContent = isDarkMode ? 'Light' : 'Dark';

    // Switch Tiles
    const url = isDarkMode ? CONFIG.tileLayerDark : CONFIG.tileLayer;

    // Iterate to find tile layer and update (simple version: Remove and Add new, or setUrl)
    map.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
            layer.setUrl(url);
        }
    });

    // Update Overlap Highlight Mode (screen vs multiply)
    // This is handled by CSS media query usually, but since we manually toggled class,
    // CSS should handle it via body.dark-mode selector if we set it up right.
}

function findNearestStore() {
    const center = map.getCenter();
    const points = getCurrentFilteredData();

    if (points.length === 0) {
        alert("No stores visible to search.");
        return;
    }

    let nearest = null;
    let minDist = Infinity;

    points.forEach(p => {
        const dist = center.distanceTo([p.lat, p.lon]);
        if (dist < minDist) {
            minDist = dist;
            nearest = p;
        }
    });

    if (nearest) {
        // Fly to it
        map.flyTo([nearest.lat, nearest.lon], 16, { animate: true, duration: 1.5 });

        // Open popup after animation (rough timing or listener)
        map.once('moveend', () => {
            // Find marker layer?
            // Since we use cluster, marker might be clustered. 
            // We need to zoom to it, which flyTo does.
            // If clustered, we might need to spiderfy? 
            // Simplest: just map center is good.
            // For popup: we'd need reference to the specific marker object.
            // Storing marker ref in 'p' is circular. 
            // Let's iterate layers to find it.
            markersLayer.eachLayer(layer => {
                const latLng = layer.getLatLng();
                if (latLng.lat === nearest.lat && latLng.lng === nearest.lon) {
                    // Check if visible (not clustered)
                    if (markersLayer.getVisibleParent(layer)) {
                        // Clustered
                        const parent = markersLayer.getVisibleParent(layer);
                        if (parent) parent.spiderfy();
                    }
                    layer.openPopup();
                }
            });
        });
    }
}

// ==========================================
// MEASUREMENT TOOL (PHASE 2)
// ==========================================
const Measurement = {
    active: false,
    startPoint: null,
    tempLine: null,
    markers: [],
    tooltip: null,

    start() {
        this.active = true;
        this.clear();
        dom.measureBtn.classList.add('active');
        L.DomUtil.addClass(map.getContainer(), 'measure-mode-active');

        map.on('click', this.onClick);
        map.on('mousemove', this.onMove);
        document.addEventListener('keydown', this.onKey);
    },

    stop() {
        this.active = false;
        dom.measureBtn.classList.remove('active');
        L.DomUtil.removeClass(map.getContainer(), 'measure-mode-active');

        map.off('click', this.onClick);
        map.off('mousemove', this.onMove);
        document.removeEventListener('keydown', this.onKey);

        // Don't clear immediately on stop if we have a result? Use ESC to clear.
        // Spec says "ESC -> Cancel and clear", "Second click -> Freeze".
        // So simply stopping (by toggle) should probably clear or just leave it?
        // Let's clear for cleaner toggle behavior, unless frozen.
        if (!this.startPoint) this.clear();
    },

    clear() {
        this.startPoint = null;
        if (this.tempLine) { map.removeLayer(this.tempLine); this.tempLine = null; }
        if (this.tooltip) { map.removeLayer(this.tooltip); this.tooltip = null; }
        this.markers.forEach(m => map.removeLayer(m));
        this.markers = [];
        measureLayer.clearLayers();
    },

    onClick: (e) => {
        // Need to reference Measurement via variable due to 'this' context in Leaflet event
        const M = Measurement;

        if (!M.startPoint) {
            // Point A
            M.startPoint = e.latlng;
            M.addMarker(e.latlng);
        } else {
            // Point B (Finish)
            M.addMarker(e.latlng);
            M.finish(e.latlng);
        }
    },

    onMove: (e) => {
        const M = Measurement;
        if (!M.startPoint) return;

        const current = e.latlng;
        // Update Line
        if (!M.tempLine) {
            M.tempLine = L.polyline([M.startPoint, current], {
                color: '#ff3366',
                dashArray: '10, 10',
                pane: 'measurePane'
            }).addTo(map);
        } else {
            M.tempLine.setLatLngs([M.startPoint, current]);
        }

        // Update Tooltip
        const dist = (M.startPoint.distanceTo(current) / 1000).toFixed(2);
        const text = `${dist} km`;

        if (!M.tooltip) {
            M.tooltip = L.tooltip({
                permanent: true,
                className: 'measure-tooltip',
                direction: 'right',
                offset: [10, 0]
            }).setLatLng(current).setContent(text).addTo(map);
        } else {
            M.tooltip.setLatLng(current).setContent(text);
        }
    },

    onKey: (e) => {
        if (e.key === 'Escape') {
            Measurement.stop();
            Measurement.clear();
        }
    },

    addMarker(latlng) {
        const m = L.circleMarker(latlng, {
            radius: 5,
            color: '#ff3366',
            fillColor: 'white',
            fillOpacity: 1,
            pane: 'measurePane'
        }).addTo(measureLayer);
        this.markers.push(m);
    },

    finish(endPoint) {
        // Freeze state
        map.off('mousemove', this.onMove);
        map.off('click', this.onClick); // Stop adding points

        // Finalize visual
        if (this.tempLine) {
            this.tempLine.setStyle({ dashArray: null, weight: 3 });
        }

        // Keep active state true until explicit toggle or ESC
        // But disable interactions
    }
};

// Dropdown Functions
function toggleDropdown() {
    const isHidden = dom.optionsContainer.classList.contains('hidden');
    if (isHidden) {
        dom.optionsContainer.classList.remove('hidden');
        dom.citySearch.focus();
    } else {
        dom.optionsContainer.classList.add('hidden');
    }
}

function closeDropdown() {
    dom.optionsContainer.classList.add('hidden');
}

// ==========================================
// DATA LOGIC
// ==========================================
async function loadData() {
    try {
        const response = await fetch(CONFIG.kmlPath);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        const parser = new DOMParser();
        const kml = parser.parseFromString(text, 'text/xml');

        const points = parseKML(kml);
        const uniqueCities = [...new Set(points.map(p => p.city).filter(c => c !== 'Unknown'))].sort();

        // If state.selectedCity is null (not from URL), pick default
        const defaultCity = state.selectedCity || (uniqueCities.includes('Bangalore') ? 'Bangalore' : uniqueCities[0]);

        setState({
            rawData: points,
            cities: uniqueCities,
            selectedCity: defaultCity,
            isLoading: false
        });

    } catch (e) {
        console.error("Data Load Error:", e);
        alert("Failed to load map data: " + e.message);
    }
}

function parseKML(kmlDoc) {
    const points = [];
    const placemarks = kmlDoc.querySelectorAll('Placemark');

    placemarks.forEach(pm => {
        const pointNode = pm.querySelector('Point coordinates');
        if (!pointNode) return;

        const coordsRaw = pointNode.textContent.trim();
        const [lon, lat] = coordsRaw.split(',').map(parseFloat);
        if (isNaN(lat) || isNaN(lon)) return;

        const name = getTagContent(pm, 'name');
        const desc = getTagContent(pm, 'description');

        // Use Folder Name for Brand & potentially City
        let brand = 'Unknown';
        let folderCity = null;
        let parent = pm.parentElement;

        while (parent) {
            if (parent.nodeName === 'Folder') {
                const folderName = getTagContent(parent, 'name');
                const matchedBrand = Object.keys(CONFIG.brands).find(b =>
                    folderName.toLowerCase().includes(b.toLowerCase())
                );

                if (matchedBrand) {
                    brand = matchedBrand;

                    // Try to detect city from folder name if brand matches
                    // Useful for "Pune Blinkit..." folders
                    for (const [key, val] of Object.entries(CONFIG.cityMap)) {
                        if (folderName.toLowerCase().includes(key.toLowerCase())) {
                            folderCity = val;
                            break;
                        }
                    }
                    break;
                }
            }
            parent = parent.parentElement;
        }

        // Detect City: Priority -> Prefix Match > Name/Desc Content > Folder Name
        let city = 'Unknown';
        const cityPrefixMatch = name.match(/^([A-Z]{3,4})-/);

        if (cityPrefixMatch && CONFIG.cityMap[cityPrefixMatch[1]]) {
            city = CONFIG.cityMap[cityPrefixMatch[1]];
        } else {
            // Check Name/Desc
            let foundInContent = false;
            for (const [key, val] of Object.entries(CONFIG.cityMap)) {
                if (name.includes(key) || desc.includes(key)) {
                    city = val;
                    foundInContent = true;
                    break;
                }
            }

            // Fallback to Folder City
            if (!foundInContent && folderCity) {
                city = folderCity;
            }
        }

        points.push({
            id: Math.random().toString(36).substr(2, 9),
            lat, lon, brand, city, name, desc
        });
    });
    return points;
}

function getTagContent(node, tagName) {
    const el = node.querySelector(tagName);
    return el ? el.textContent.trim() : '';
}

// ==========================================
// RENDER LOGIC
// ==========================================
function renderUI() {
    const visibleCount = getCurrentFilteredData().length;
    dom.totalCount.textContent = visibleCount;

    // Phase 4: Store Spacing Stats
    const spacingMetrics = Analysis.calculateSpacing(getCurrentFilteredData());
    let statsHTML = `<div class="stat-card"><span class="stat-val" id="total-count">${visibleCount}</span><span class="stat-label">Visible Stores</span></div>`;

    // Only show spacing if filtering by specific brand or strictly explicit mode?
    // Let's show mini-table if space permits, or just general stats.
    // For now, let's append below.

    if (visibleCount > 0) {
        statsHTML += `<div style="margin-top:16px; border-top:1px solid rgba(255,255,255,0.1); padding-top:12px;">`;
        statsHTML += `<div class="stat-label" style="margin-bottom:8px;">Avg Store Spacing</div>`;
        for (const [brand, dist] of Object.entries(spacingMetrics)) {
            if (state.enabledBrands.includes(brand)) {
                const color = CONFIG.brands[brand]?.color || '#fff';
                statsHTML += `<div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
                    <span style="color:${color}">${brand}</span>
                    <span>${dist}</span>
                 </div>`;
            }
        }
        statsHTML += `</div>`;
    }

    dom.statsPanel.innerHTML = statsHTML;

    // Update Trigger Text
    const triggerSpan = dom.cityTrigger.querySelector('span');
    triggerSpan.textContent = state.selectedCity || "Select City...";

    // Render Area Pills based on selected city
    const areaPillsContainer = document.getElementById('area-pills');
    if (areaPillsContainer) {
        const presets = CONFIG.areaPresets[state.selectedCity] || [];
        if (presets.length > 0) {
            areaPillsContainer.innerHTML = presets.map(area =>
                `<button class="area-pill" data-lat="${area.lat}" data-lon="${area.lon}">${area.name}</button>`
            ).join('');
            areaPillsContainer.classList.remove('hidden');
        } else {
            areaPillsContainer.innerHTML = '';
            areaPillsContainer.classList.add('hidden');
        }
    }

    // Update view mode tabs state
    if (dom.viewModeTabs) {
        dom.viewModeTabs.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === state.viewMode);
        });
    }

    // Update travel mode tabs state
    if (dom.travelModeTabs) {
        dom.travelModeTabs.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === state.travelMode);
        });
    }
}

function renderFilters() {
    renderCityOptions();

    // Brand Counts
    const brandCounts = {};
    state.rawData.forEach(p => {
        brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
    });

    const brands = Object.keys(CONFIG.brands);
    dom.brandFilters.innerHTML = brands.map(brand => {
        const count = brandCounts[brand] || 0;
        const color = CONFIG.brands[brand].color;
        const icon = CONFIG.brands[brand].icon; // Get Icon via Config
        const isChecked = state.enabledBrands.includes(brand) ? 'checked' : '';

        return `
            <label class="brand-item">
                <input type="checkbox" value="${brand}" ${isChecked}>
                <span class="brand-icon-wrapper" style="color: ${color}">${icon}</span>
                <span class="brand-name">${brand}</span>
                <span class="brand-count">${count}</span>
            </label>
        `;
    }).join('');
}

function renderCityOptions(filterText = '') {
    const filter = filterText.toLowerCase();

    // Count per city
    const cityCounts = {};
    state.rawData.forEach(p => {
        cityCounts[p.city] = (cityCounts[p.city] || 0) + 1;
    });

    const filteredCities = state.cities.filter(c =>
        c.toLowerCase().includes(filter)
    );

    dom.cityOptions.innerHTML = filteredCities.map(city => {
        const count = cityCounts[city] || 0;
        const isSelected = city === state.selectedCity ? 'selected' : '';

        return `
            <div class="option ${isSelected}" data-value="${city}">
                <span>${city}</span>
                <span class="option-count">${count}</span>
            </div>
        `;
    }).join('');

    // Add Click Listeners
    dom.cityOptions.querySelectorAll('.option').forEach(opt => {
        opt.addEventListener('click', () => {
            setState({ selectedCity: opt.dataset.value });
            closeDropdown();
            dom.citySearch.value = ''; // Reset search
            renderCityOptions(); // Reset list
        });
    });
}

function getCurrentFilteredData() {
    return state.rawData.filter(p => {
        const cityMatch = state.selectedCity ? p.city === state.selectedCity : true;
        const brandMatch = state.enabledBrands.includes(p.brand);
        return cityMatch && brandMatch;
    });
}

// ==========================================
// PHASE 4: ANALYTICS ENGINE
// ==========================================
const Analysis = {
    // Cache scores to avoid re-calc on every render
    scores: new Map(),

    calculateCompetition(points, radiusKm) {
        // Simple O(N^2) pass - fine for <2000 points.
        // For larger sets, would use spatial index (RBush), but KML data is small.

        // Reset cache if needed or just compute on fly
        // We only care about VISIBLE points for the context of specific city analysis,
        // but arguably competition exists regardless of filter.
        // Let's compute based on ALL data for accurate "Rival" counts, 
        // even if rivals are hidden by filter? No, usually "What is visible".
        // Actually, a hidden rival still exists. So we should check against ALL rawData for the city.

        const cityPoints = state.rawData.filter(p => p.city === state.selectedCity); // Context: City

        const results = new Map();

        cityPoints.forEach(p1 => {
            let rivals = 0;
            cityPoints.forEach(p2 => {
                if (p1.id === p2.id) return;
                if (p1.brand === p2.brand) return; // Ignore same-brand cannibalization for WAR ZONE metric

                // Fast distance check (Haversine approx or simple Euclidean for speed?)
                // Use Leaflet's distanceTo for accuracy
                const dist = L.latLng(p1.lat, p1.lon).distanceTo([p2.lat, p2.lon]) / 1000;

                if (dist <= radiusKm) {
                    rivals++;
                }
            });
            results.set(p1.id, rivals);
        });

        this.scores = results;
    },

    calculateSpacing(points) {
        // Average Nearest Neighbor (ANN) Logic
        const brandGroups = {};

        // Group by brand
        points.forEach(p => {
            if (!brandGroups[p.brand]) brandGroups[p.brand] = [];
            brandGroups[p.brand].push(p);
        });

        const metrics = {};

        Object.keys(brandGroups).forEach(brand => {
            const storePoints = brandGroups[brand];
            if (storePoints.length < 2) {
                metrics[brand] = "N/A";
                return;
            }

            let totalNearestDist = 0;

            storePoints.forEach(p1 => {
                let minDist = Infinity;
                storePoints.forEach(p2 => {
                    if (p1.id === p2.id) return;
                    const dist = L.latLng(p1.lat, p1.lon).distanceTo([p2.lat, p2.lon]);
                    if (dist < minDist) minDist = dist;
                });
                totalNearestDist += minDist;
            });

            const avgMeters = totalNearestDist / storePoints.length;
            metrics[brand] = (avgMeters / 1000).toFixed(2) + ' km';
        });

        return metrics;
    },

    getMarkerColor(point) {
        const score = this.scores.get(point.id) || 0;
        if (score === 0) return '#10b981'; // Green (Monopoly)
        if (score <= 2) return '#f59e0b'; // Yellow (Contested)
        return '#ef4444'; // Red (War Zone)
    },

    getTooltipExtra(point) {
        const score = this.scores.get(point.id) || 0;
        let diff = '';
        // Safe Terminology per Guidelines
        if (score === 0) diff = '<span style="color:#10b981; font-weight:bold;">SOLO (0 Rivals)</span>';
        else if (score <= 2) diff = `<span style="color:#f59e0b; font-weight:bold;">SHARED (${score} Rivals)</span>`;
        else diff = `<span style="color:#ef4444; font-weight:bold;">HIGH DENSITY (${score} Rivals)</span>`;

        return `<div style="margin-top:8px; font-size:0.8rem; border-top:1px solid rgba(255,255,255,0.2); padding-top:4px;">${diff}</div>`;
    },

    // Phase 5: Voronoi Gap Analysis
    getWhiteSpaces(points) {
        if (!window.turf || points.length < 3) return [];

        // 1. Convert to Turf FeatureCollection
        const features = points.map(p => turf.point([p.lon, p.lat], { ...p }));
        const collection = turf.featureCollection(features);

        // 2. Define Bounding Box (City context)
        // We'll trust the current filter's bounds roughly, or a standard box.
        // Let's rely on turf.bbox of the points + buffer
        const bbox = turf.bbox(collection);
        const options = { bbox: bbox }; // Constrain Voronoi to where stores actually are

        // 3. Compute Voronoi
        const voronoiPolygons = turf.voronoi(collection, options);

        // 4. Identify "Gaps" (Largest Polygons)
        // We can just return the polygons for rendering, maybe filter by area?
        // Let's return all, and let the renderer style them.
        return voronoiPolygons;
    }
};

let gapsLayer = L.layerGroup(); // Dedicated layer for gaps

function renderMap() {
    if (!map) return;

    markersLayer.clearLayers();
    coverageLayer.clearLayers();
    gapsLayer.clearLayers(); // Clear gaps
    if (!map.hasLayer(gapsLayer)) gapsLayer.addTo(map);

    const points = getCurrentFilteredData();
    const bounds = L.latLngBounds();

    // Re-run analysis if Intensity Mode is ON
    if (state.showIntensity) {
        Analysis.calculateCompetition(points, state.coverageRadius);
    }

    // Phase 5: Gap Analysis Rendering
    if (state.researchMode && state.showGaps && points.length > 2) {
        // We need Turf.js linked in HTML for this to work
        const voronoi = Analysis.getWhiteSpaces(points);
        if (voronoi) {
            L.geoJSON(voronoi, {
                style: {
                    color: '#a855f7', // Purple/Violet
                    weight: 1,
                    dashArray: '5, 10', // Dashed line as requested
                    fillColor: '#a855f7',
                    fillOpacity: 0.05,
                    pointerEvents: 'none'
                },
                onEachFeature: function (feature, layer) {
                    layer.bindTooltip("Gap Analysis Zone (Hypothetical)", {
                        permanent: false,
                        direction: 'center',
                        className: 'gap-tooltip'
                    });
                }
            }).addTo(gapsLayer);
        }
    }

    // Phase 5: Overlap Density (Internal Cannibalization)
    if (state.researchMode && state.showDensity) {
        // console.log("Analyzing Overlap Density...");
        try {
            // Optimized Loop: O(N^2 / 2) -> i from 0 to len, j from i+1 to len
            for (let i = 0; i < points.length; i++) {
                for (let j = i + 1; j < points.length; j++) {
                    const p1 = points[i];
                    const p2 = points[j];

                    if (p1.brand !== p2.brand) continue; // Only same-brand

                    const dist = L.latLng(p1.lat, p1.lon).distanceTo([p2.lat, p2.lon]) / 1000;

                    // If stores are closer than 1.5x Radius, they overlap significantly
                    // Visualization: Pink dashed line
                    if (dist < (state.coverageRadius * 1.5)) {
                        L.polyline([[p1.lat, p1.lon], [p2.lat, p2.lon]], {
                            color: '#ec4899', // Pink-ish
                            weight: 2,
                            dashArray: '4, 4',
                            opacity: 0.8
                        }).addTo(gapsLayer).bindTooltip(`Internal Overlap (${dist.toFixed(2)}km)`, { sticky: true });
                    }
                }
            }
        } catch (err) {
            console.error("Error computing overlap density:", err);
            // Non-critical: continue rendering markers
        }
    }

    points.forEach(p => {
        const brandConfig = CONFIG.brands[p.brand];
        let color = brandConfig.color;

        // Phase 4: Intensity Override
        if (state.showIntensity) {
            color = Analysis.getMarkerColor(p);
        }

        // Marker
        const marker = L.circleMarker([p.lat, p.lon], {
            radius: 6,
            fillColor: color,
            color: '#fff',
            weight: 1,
            opacity: 1,
            fillOpacity: 1
        });

        // ENHANCED POPUP CONTENT
        let extraAnalysis = '';
        if (state.showIntensity) {
            extraAnalysis = Analysis.getTooltipExtra(p);
        }

        const popupContent = `
            <div class="popup-header" style="background-color: ${state.showIntensity ? color : brandConfig.color}">
                <div class="popup-icon-wrapper">${brandConfig.icon}</div>
                <span>${p.brand}</span>
            </div>
            <div class="popup-body">
                <div class="popup-store-name">${p.name}</div>
                <div class="popup-city">${p.city}</div>
                ${extraAnalysis}
                <a href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" 
                   target="_blank" 
                   class="btn-navigate" title="Open location in Google Maps">
                   Navigate
                </a>
            </div>
        `;

        marker.bindPopup(popupContent);

        markersLayer.addLayer(marker);
        bounds.extend([p.lat, p.lon]);

        // Coverage / Heatmap
        if (state.showCoverage && state.viewMode === 'polygons') {
            // Overlap Highlight Logic
            // FIX: Drastically reduced opacity to prevent "Whiteout" on dense maps
            // Updated: 0.25 for active to be VISIBLE, 0.05 for inactive
            const opacity = state.overlapHighlight ? 0.25 : 0.05;
            const className = state.overlapHighlight ? 'coverage-circle overlap-active' : 'coverage-circle';

            // If Intensity Mode, color coverage circles too? Maybe too noisy. 
            // Keep brand color for coverage to know WHO is fighting, but marker shows status.

            L.circle([p.lat, p.lon], {
                radius: state.coverageRadius * 1000,
                color: brandConfig.color, // Keep brand color for context
                weight: 0,
                fillColor: brandConfig.color,
                fillOpacity: opacity,
                interactive: false,
                pane: 'coveragePane', // Use custom pane
                className: className
            }).addTo(coverageLayer);
        }
    });

    // Heatmap Mode (instead of coverage polygons)
    if (state.showCoverage && state.viewMode === 'heatmap' && points.length > 0) {
        // Remove old heatLayer if exists
        if (heatLayer && map.hasLayer(heatLayer)) {
            map.removeLayer(heatLayer);
        }

        // Prepare heat data: [lat, lon, intensity]
        // Optional: Use intensity from Analysis.scores if available
        const heatData = points.map(p => {
            let intensity = 0.8;
            if (state.showIntensity && Analysis.scores.has(p.id)) {
                // Higher rival count = hotter spot
                const rivals = Analysis.scores.get(p.id);
                intensity = Math.min(1.0, 0.5 + (rivals * 0.15));
            }
            return [p.lat, p.lon, intensity];
        });

        // Radius calculation: Smaller values with high blur to prevent angular artifacts
        const zoomLevel = map.getZoom();

        // Dynamic scaling based on travel mode and zoom
        const coverageMultiplier = state.travelMode === 'delivery' ? 1.2 : 1.0;

        // Formula: Smaller radius (25-50px) with very high blur for smooth circular glow
        // This prevents the "pizza slice" angular artifacts
        const baseRadius = Math.max(20, Math.min(50, 70 - (zoomLevel * 3))) * coverageMultiplier;
        const blur = baseRadius * 1.5; // Much higher blur for ultra-smooth blending

        heatLayer = L.heatLayer(heatData, {
            radius: baseRadius,
            blur: blur,
            maxZoom: 18,
            minOpacity: 0.15, // Lower opacity for softer overall look
            max: 1.0,
            // Ultra-smooth gradient with high transparency to prevent hard edges
            gradient: {
                0.0: 'rgba(255, 245, 200, 0)',       // Fully transparent
                0.2: 'rgba(255, 230, 150, 0.15)',    // Very subtle cream
                0.4: 'rgba(255, 200, 100, 0.3)',     // Light golden
                0.6: 'rgba(255, 170, 60, 0.45)',     // Warm amber
                0.8: 'rgba(255, 140, 40, 0.55)',     // Orange glow
                1.0: 'rgba(255, 120, 20, 0.65)'      // Center (not too opaque)
            }
        }).addTo(map);

        // Update heatmap radius on zoom change for responsive feel
        map.off('zoomend.heatmap'); // Remove old listener
        map.on('zoomend.heatmap', () => {
            if (state.viewMode === 'heatmap' && heatLayer) {
                const newZoom = map.getZoom();
                const mult = state.travelMode === 'delivery' ? 1.2 : 1.0;
                const newRadius = Math.max(20, Math.min(50, 70 - (newZoom * 3))) * mult;
                heatLayer.setOptions({ radius: newRadius, blur: newRadius * 1.5 });
            }
        });

    } else if (heatLayer && map.hasLayer(heatLayer)) {
        // Remove heat layer if not in heatmap mode
        map.removeLayer(heatLayer);
        map.off('zoomend.heatmap');
    }

    if (points.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
    }
}

// Start
init();
