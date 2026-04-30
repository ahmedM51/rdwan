// Shared Utilities for Blood Bank App

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}

function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const div = document.createElement('div');
    const icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info');
    const color = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-red-600' : 'bg-blue-600');
    div.className = `${color} text-white px-6 py-4 rounded-2xl shadow-xl animate__animated animate__fadeInUp pointer-events-auto flex items-center gap-3`;
    div.innerHTML = `<i class="fa-solid ${icon} text-xl"></i> <span class="font-bold">${msg}</span>`;
    container.appendChild(div);
    setTimeout(() => {
        div.style.opacity = '0';
        div.style.transition = 'opacity 0.5s';
        setTimeout(() => div.remove(), 500);
    }, 3500);
}

function closeModal() {
    const modal = document.getElementById('order-modal');
    if (modal) modal.remove();
}

function openRequestModal(donorName) {
    const overlay = document.createElement('div');
    overlay.id = 'requestModalOverlay';
    overlay.className = 'fixed inset-0 bg-slate-900 bg-opacity-50 flex justify-center items-center z-50 transition-opacity';
    overlay.innerHTML = `
        <div class="bg-white rounded-3xl p-8 max-w-md w-full mx-4 text-center shadow-2xl transform scale-100 transition-transform">
            <h3 class="text-2xl font-bold mb-4 text-slate-800">طلب تبرع عاجل</h3>
            <p class="text-slate-600 mb-8 font-medium leading-relaxed">
                هل أنت متأكد من رغبتك في إرسال طلب تبرع للمتبرع <span class="text-red-600 font-bold">${donorName}</span>؟ سيصل تنبيه فوري له.
            </p>
            <div class="flex gap-4 justify-center">
                <button onclick="closeRequestModal()" class="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition w-1/2">إلغاء</button>
                <button onclick="confirmFakeRequest()" class="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition w-1/2">نعم، أرسل الطلب</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

function closeRequestModal() {
    const overlay = document.getElementById('requestModalOverlay');
    if (overlay) overlay.remove();
}

function confirmFakeRequest() {
    closeRequestModal();
    showToast('تم إرسال طلبك بنجاح للمتبرع.', 'success');
}

// ===== Role-Based Authentication System =====

const AUTH_KEY = 'bloodBank_auth';
const FIREBASE_PROFILE_CACHE_KEY = 'bloodBank_firebaseProfile';

function hasFirebaseConfig() {
    return !!window.FIREBASE_CONFIG;
}

function getFirebaseProfileCache() {
    try {
        return JSON.parse(localStorage.getItem(FIREBASE_PROFILE_CACHE_KEY)) || null;
    } catch {
        return null;
    }
}

function setFirebaseProfileCache(profile) {
    localStorage.setItem(FIREBASE_PROFILE_CACHE_KEY, JSON.stringify(profile));
}

function clearFirebaseProfileCache() {
    localStorage.removeItem(FIREBASE_PROFILE_CACHE_KEY);
}

// Legacy (localStorage) auth fallback (used only when Firebase isn't configured)
function getAuth() {
    try {
        return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
    } catch {
        return null;
    }
}

function setAuth(data) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(data));
}

function clearAuth() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem('isAdminLoggedIn');
}

// Kept for compatibility with existing pages; when Firebase is enabled this only caches local role/user.
function login(role, userData) {
    setAuth({ role, user: userData, loginTime: Date.now() });
}

async function logout() {
    try {
        if (hasFirebaseConfig() && window.firebaseLogout) {
            await window.firebaseLogout();
        }
    } catch {
        // ignore
    }
    clearAuth();
    clearFirebaseProfileCache();
    showToast('تم تسجيل الخروج بنجاح');
    setTimeout(() => window.location.href = 'index.html', 1000);
}

function getCurrentUser() {
    const profile = getFirebaseProfileCache();
    if (profile) return profile;
    const auth = getAuth();
    return auth ? auth.user : null;
}

function getCurrentRole() {
    const profile = getFirebaseProfileCache();
    if (profile && profile.role) return profile.role;
    const auth = getAuth();
    return auth ? auth.role : null;
}

function isLoggedIn() {
    if (hasFirebaseConfig() && window.__FIREBASE_AUTH_USER__) return true;
    return !!getAuth();
}

function requireRole(roles, redirectTo = 'login.html') {
    const role = getCurrentRole();
    if (!role || !roles.includes(role)) {
        window.location.href = redirectTo;
        return false;
    }
    return true;
}

// ===== Data Management Helpers =====

const DATA_KEYS = {
    donors: 'bloodBank_donors',
    hospitals: 'bloodBank_hospitals',
    pendingHospitals: 'bloodBank_pendingHospitals',
    inventory: 'bloodBank_inventory',
    emergencyRequests: 'bloodBank_emergencyRequests',
    waitingList: 'bloodBank_waitingList',
    appointments: 'bloodBank_appointments',
    bloodRequests: 'bloodBank_bloodRequests',
    adminLoggedIn: 'isAdminLoggedIn'
};

function getData(key, defaultVal = []) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : defaultVal;
    } catch {
        return defaultVal;
    }
}

function setData(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
}

// Donors
function getDonors() { return getData(DATA_KEYS.donors); }
function saveDonor(donor) {
    const donors = getDonors();
    donor.id = donor.id || Date.now();
    donors.push(donor);
    setData(DATA_KEYS.donors, donors);
}

// Approved Hospitals
function getHospitals() { return getData(DATA_KEYS.hospitals); }
function saveHospital(hospital) {
    const hospitals = getHospitals();
    hospital.id = hospital.id || Date.now();
    hospitals.push(hospital);
    setData(DATA_KEYS.hospitals, hospitals);
}

// Pending Hospitals
function getPendingHospitals() { return getData(DATA_KEYS.pendingHospitals); }
function savePendingHospital(hospital) {
    const pending = getPendingHospitals();
    hospital.id = hospital.id || Date.now();
    hospital.status = 'pending';
    hospital.date = new Date().toLocaleDateString('ar-EG');
    pending.push(hospital);
    setData(DATA_KEYS.pendingHospitals, pending);
}
function approveHospital(id) {
    const pending = getPendingHospitals();
    const idx = pending.findIndex(h => h.id === id);
    if (idx === -1) return null;
    const hospital = { ...pending[idx], status: 'approved' };
    pending.splice(idx, 1);
    setData(DATA_KEYS.pendingHospitals, pending);
    saveHospital(hospital);
    return hospital;
}
function rejectHospital(id) {
    const pending = getPendingHospitals();
    const idx = pending.findIndex(h => h.id === id);
    if (idx === -1) return false;
    pending.splice(idx, 1);
    setData(DATA_KEYS.pendingHospitals, pending);
    return true;
}

// Inventory
function getInventory() { return getData(DATA_KEYS.inventory, {}); }
function setInventory(inv) { setData(DATA_KEYS.inventory, inv); }
function updateHospitalInventory(hospitalId, bloodType, quantity) {
    const inv = getInventory();
    if (!inv[hospitalId]) inv[hospitalId] = {};
    inv[hospitalId][bloodType] = Math.max(0, parseInt(quantity) || 0);
    setInventory(inv);
}
function getHospitalInventory(hospitalId) {
    const inv = getInventory();
    const defaults = { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 };
    return { ...defaults, ...(inv[hospitalId] || {}) };
}

// Emergency Requests
function getEmergencyRequests() { return getData(DATA_KEYS.emergencyRequests); }
function addEmergencyRequest(req) {
    const reqs = getEmergencyRequests();
    req.id = req.id || Date.now();
    req.date = new Date().toLocaleDateString('ar-EG');
    req.status = 'active';
    reqs.push(req);
    setData(DATA_KEYS.emergencyRequests, reqs);
}

// Waiting List
function getWaitingList() { return getData(DATA_KEYS.waitingList); }
function addToWaitingList(patient) {
    const list = getWaitingList();
    patient.id = patient.id || Date.now();
    patient.date = new Date().toLocaleDateString('ar-EG');
    list.push(patient);
    setData(DATA_KEYS.waitingList, list);
}

// Appointments
function getAppointments() { return getData(DATA_KEYS.appointments); }
function addAppointment(app) {
    const apps = getAppointments();
    app.id = app.id || Date.now();
    apps.push(app);
    setData(DATA_KEYS.appointments, apps);
}

// Blood Requests (User requesting blood from hospital)
function getBloodRequests() { return getData(DATA_KEYS.bloodRequests); }
function addBloodRequest(req) {
    const reqs = getBloodRequests();
    req.id = req.id || Date.now();
    req.date = new Date().toLocaleDateString('ar-EG');
    req.status = 'pending';
    reqs.push(req);
    setData(DATA_KEYS.bloodRequests, reqs);
}
function getHospitalBloodRequests(hospitalId) {
    return getBloodRequests().filter(r => r.hospitalId === hospitalId);
}
function updateBloodRequestStatus(id, status) {
    const reqs = getBloodRequests();
    const req = reqs.find(r => r.id === id);
    if (req) {
        req.status = status;
        setData(DATA_KEYS.bloodRequests, reqs);
    }
}

// ===== Navbar Updater =====

function updateNavbarAuth() {
    const auth = isLoggedIn() ? { role: getCurrentRole() } : null;
    const desktopAuth = document.getElementById('desktop-auth');
    const mobileAuth = document.getElementById('mobile-auth');

    let dashboardLink = '';
    let dashboardLabel = '';
    if (auth) {
        if (auth.role === 'admin') { dashboardLink = 'admin-dashboard.html'; dashboardLabel = 'لوحة الأدمن'; }
        else if (auth.role === 'hospital') { dashboardLink = 'hospital-dashboard.html'; dashboardLabel = 'لوحة المستشفى'; }
        else if (auth.role === 'donor') { dashboardLink = 'user-dashboard.html'; dashboardLabel = 'حسابي'; }
    }

    const desktopHTML = auth
        ? `<a href="${dashboardLink}" class="font-bold text-red-600 transition">${dashboardLabel}</a>
           <button onclick="logout()" class="font-bold text-slate-600 hover:text-red-600 transition">خروج</button>`
        : `<a href="hospital-dashboard.html" class="font-bold text-slate-600 hover:text-red-600 transition">المنشآت الطبية</a>
           <a href="login.html" class="font-bold text-slate-600 hover:text-red-600 transition">دخول</a>
           <a href="register.html" class="bg-slate-900 hover:bg-red-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition transform hover:-translate-y-0.5">سجل الآن</a>`;

    const mobileHTML = auth
        ? `<a href="${dashboardLink}" class="p-3 font-bold text-red-600">${dashboardLabel}</a>
           <button onclick="logout()" class="p-3 font-bold text-slate-700 text-right w-full">خروج</button>`
        : `<a href="hospital-dashboard.html" class="p-3 font-bold text-slate-700">المنشآت الطبية</a>
           <a href="login.html" class="p-3 font-bold text-slate-700">دخول</a>
           <a href="register.html" class="p-3 bg-red-600 text-white text-center rounded-lg mt-2 font-bold">سجل كمتبرع</a>`;

    if (desktopAuth) desktopAuth.innerHTML = desktopHTML;
    if (mobileAuth) mobileAuth.innerHTML = mobileHTML;
}

// ===== First Visit Welcome Modal =====

function checkFirstVisit() {
    if (isLoggedIn()) return;
    const hasVisited = localStorage.getItem('bloodBank_hasVisited');
    if (!hasVisited) {
        setTimeout(() => {
            const modal = document.getElementById('firstVisitModal');
            if (modal) modal.classList.remove('hidden');
        }, 1500);
    }
}

function closeFirstVisitModal() {
    const modal = document.getElementById('firstVisitModal');
    if (modal) modal.classList.add('hidden');
    localStorage.setItem('bloodBank_hasVisited', 'true');
}

document.addEventListener('DOMContentLoaded', () => {
    updateNavbarAuth();
    checkFirstVisit();
});

// ===== Firebase bridge (optional) =====

async function bootstrapFirebaseAuthListener() {
    if (!hasFirebaseConfig()) return;
    if (!window.onFirebaseAuth) return;

    window.onFirebaseAuth(async (user) => {
        window.__FIREBASE_AUTH_USER__ = user || null;
        if (!user) {
            clearFirebaseProfileCache();
            updateNavbarAuth();
            return;
        }

        if (window.getFirebaseUserProfile) {
            try {
                const profile = await window.getFirebaseUserProfile(user.uid);
                if (profile) {
                    setFirebaseProfileCache(profile);
                }
            } catch {
                // ignore
            }
        }

        updateNavbarAuth();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    bootstrapFirebaseAuthListener();
});

