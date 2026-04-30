// Hospital & Admin Logic

const allCities = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "أسيوط", "طنطا", "الشرقية", "الغربية", "الدقهلية", "كفر الشيخ", "البحيرة", "سوهاج", "قنا", "الأقصر", "أسوان", "بورسعيد", "السويس", "شمال سيناء", "جنوب سيناء", "مطروح", "الفيوم", "بني سويف", "المنيا", "قليوبية", "دمياط", "الإسماعيلية"];

function isAdminLoggedIn() {
    return sessionStorage.getItem(DATA_KEYS.adminLoggedIn) === 'true';
}

function setAdminLoggedIn(val) {
    sessionStorage.setItem(DATA_KEYS.adminLoggedIn, val ? 'true' : 'false');
}

function handleAdminLogin(event) {
    event.preventDefault();
    const pass = document.getElementById('adminPass').value;
    if (pass === 'admin123') {
        setAdminLoggedIn(true);
        showToast('مرحباً أيها المدير!');
        window.location.href = 'admin-dashboard.html';
    } else {
        showToast('كلمة المرور خاطئة!', 'error');
    }
}

function logoutAdmin() {
    setAdminLoggedIn(false);
    showToast('تم تسجيل الخروج من وضع الإدارة');
    window.location.href = 'index.html';
}

// ===== Hospital Registration (Pending Approval) =====

function handleHospitalRegistration(event) {
    event.preventDefault();
    const name = document.getElementById('regHosName').value.trim();
    const license = document.getElementById('regHosLicense').value.trim();
    const contact = document.getElementById('regHosContact').value.trim();
    const phone = document.getElementById('regHosPhone') ? document.getElementById('regHosPhone').value.trim() : '';
    const email = document.getElementById('regHosEmail') ? document.getElementById('regHosEmail').value.trim() : '';
    const location = document.getElementById('regHosLocation') ? document.getElementById('regHosLocation').value.trim() : '';
    const password = document.getElementById('regHosPassword') ? document.getElementById('regHosPassword').value : '';

    if (!name || !license || !contact || !password) {
        showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
        return;
    }

    const hospital = {
        id: Date.now(),
        name,
        license,
        contactPerson: contact,
        phone,
        email,
        location,
        password,
        status: 'pending',
        date: new Date().toLocaleDateString('ar-EG')
    };

    savePendingHospital(hospital);
    showPendingReviewModal();
}

function showPendingReviewModal() {
    const modal = document.getElementById('pendingReviewModal');
    if (modal) modal.classList.remove('hidden');
}

function closePendingReviewModal() {
    const modal = document.getElementById('pendingReviewModal');
    if (modal) modal.classList.add('hidden');
    window.location.href = 'index.html';
}

// ===== Admin Dashboard Rendering =====

function renderAdminPendingTable() {
    const tableBody = document.getElementById('adminPendingTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    const pending = getPendingHospitals();
    if (pending.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-500">لا توجد طلبات قيد الانتظار.</td></tr>`;
        return;
    }

    pending.forEach((h, index) => {
        const row = `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-600">${h.phone || '-'}</td>
                <td class="p-4 text-slate-600">${h.location || '-'}</td>
                <td class="p-4 text-center">
                    <button onclick="adminApproveHospital(${h.id})" class="text-emerald-600 hover:text-emerald-800 mx-1 transition p-2" title="موافقة"><i class="fa-solid fa-check"></i></button>
                    <button onclick="adminRejectHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-1 transition p-2" title="رفض"><i class="fa-solid fa-xmark"></i></button>
                </td>
            </tr>
        `;
        tableBody.insertAdjacentHTML('beforeend', row);
    });
}

function renderAdminApprovedTable() {
    const tableBody = document.getElementById('adminApprovedTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    const hospitals = getHospitals();
    if (hospitals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">لا توجد مستشفيات معتمدة.</td></tr>`;
        return;
    }

    hospitals.forEach((h, index) => {
        const row = `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-600">${h.phone || '-'}</td>
                <td class="p-4 text-center">
                    <button onclick="adminDeleteApprovedHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-1 transition p-2" title="حذف"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
        tableBody.insertAdjacentHTML('beforeend', row);
    });
}

function adminApproveHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    const hospital = approveHospital(id);
    if (hospital) {
        showToast(`تمت موافقة المستشفى: ${hospital.name}`);
        renderAdminPendingTable();
        renderAdminApprovedTable();
    }
}

function adminRejectHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    if (confirm('هل أنت متأكد من رفض هذا الطلب؟')) {
        rejectHospital(id);
        showToast('تم رفض الطلب');
        renderAdminPendingTable();
    }
}

function adminDeleteApprovedHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    if (confirm('هل أنت متأكد من حذف هذه المنشأة؟')) {
        let hospitals = getHospitals();
        hospitals = hospitals.filter(h => h.id !== id);
        setData(DATA_KEYS.hospitals, hospitals);
        showToast('تم الحذف بنجاح');
        renderAdminApprovedTable();
    }
}

// ===== Hospital Dashboard Rendering =====

function renderHospitalDashboard() {
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') return;
    const hospitalId = auth.user.id;

    renderHospitalInventory(hospitalId);
    renderHospitalEmergencyRequests(hospitalId);
    renderHospitalBloodRequests(hospitalId);
    renderHospitalDonors(hospitalId);
    renderHospitalWaitingList(hospitalId);
    renderHospitalNotifications(hospitalId);
}

function renderHospitalInventory(hospitalId) {
    const container = document.getElementById('inventoryGrid');
    if (!container) return;
    const inv = getHospitalInventory(hospitalId);

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    container.innerHTML = bloodTypes.map(bt => `
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div class="text-red-600 font-black text-2xl mb-2">${bt}</div>
            <input type="number" min="0" value="${inv[bt]}" data-bt="${bt}"
                onchange="updateHospitalInventory(${hospitalId}, '${bt}', this.value)"
                class="w-full text-center font-bold text-slate-700 bg-slate-50 rounded-xl py-2 outline-none border border-slate-200 focus:border-red-500">
            <p class="text-xs text-slate-400 mt-1">وحدة (كيس)</p>
        </div>
    `).join('');
}

function renderHospitalEmergencyRequests(hospitalId) {
    const tbody = document.getElementById('emergencyRequestsBody');
    if (!tbody) return;
    const reqs = getEmergencyRequests().filter(r => r.hospitalId === hospitalId);
    if (reqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500">لا توجد طلبات استغاثة حالياً.</td></tr>`;
        return;
    }
    tbody.innerHTML = reqs.map(r => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-red-600">${r.bloodType}</td>
            <td class="p-4">${r.quantity} وحدات</td>
            <td class="p-4"><span class="${r.urgency === 'urgent' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'} px-3 py-1 rounded-full text-xs font-bold">${r.urgency === 'urgent' ? 'عاجل' : 'عادي'}</span></td>
            <td class="p-4 text-slate-500 text-sm">${r.date}</td>
        </tr>
    `).join('');
}

function renderHospitalBloodRequests(hospitalId) {
    const tbody = document.getElementById('bloodRequestsBody');
    const badge = document.getElementById('bloodReqBadge');
    if (!tbody) return;
    const reqs = getHospitalBloodRequests(hospitalId);
    const pendingReqs = reqs.filter(r => r.status === 'pending');

    if (badge) {
        if (pendingReqs.length > 0) {
            badge.textContent = pendingReqs.length;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    if (reqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-500">لا توجد طلبات دم واردة حالياً.</td></tr>`;
        return;
    }

    tbody.innerHTML = reqs.map(r => {
        const statusClass = r.status === 'pending' ? 'bg-amber-100 text-amber-700' : (r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700');
        const statusText = r.status === 'pending' ? 'قيد الانتظار' : (r.status === 'approved' ? 'تم الموافقة' : 'مرفوض');
        return `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-800">${r.requesterName || '-'}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${r.bloodType}</span></td>
            <td class="p-4 text-slate-600">${r.requesterPhone || '-'}</td>
            <td class="p-4"><span class="${statusClass} px-3 py-1 rounded-full text-xs font-bold">${statusText}</span></td>
            <td class="p-4">
                ${r.status === 'pending' ? `
                <button onclick="approveBloodRequest(${r.id})" class="text-emerald-600 hover:text-emerald-800 mx-1 transition p-1" title="موافقة"><i class="fa-solid fa-check"></i></button>
                <button onclick="rejectBloodRequest(${r.id})" class="text-red-500 hover:text-red-700 mx-1 transition p-1" title="رفض"><i class="fa-solid fa-xmark"></i></button>
                ` : '<span class="text-slate-400 text-xs">تمت المعالجة</span>'}
            </td>
        </tr>
    `}).join('');
}

function approveBloodRequest(id) {
    updateBloodRequestStatus(id, 'approved');
    showToast('تمت الموافقة على طلب الدم');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalBloodRequests(auth.user.id);
}

function rejectBloodRequest(id) {
    updateBloodRequestStatus(id, 'rejected');
    showToast('تم رفض طلب الدم');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalBloodRequests(auth.user.id);
}

function renderHospitalDonors(hospitalId) {
    const tbody = document.getElementById('hospitalDonorsBody');
    if (!tbody) return;
    const donors = getDonors().filter(d => d.hospitalId === hospitalId);
    if (donors.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500">لا يوجد متبرعون مسجلون حالياً.</td></tr>`;
        return;
    }
    const today = new Date().toLocaleDateString('ar-EG');
    tbody.innerHTML = donors.map(d => {
        const isNew = d.createdAt === today;
        return `
        <tr class="hover:bg-slate-50 transition ${isNew ? 'bg-emerald-50/50' : ''}">
            <td class="p-4 font-bold text-slate-800">
                ${d.fullName}
                ${isNew ? '<span class="mr-2 inline-block bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">جديد</span>' : ''}
            </td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${d.bloodType}</span></td>
            <td class="p-4 text-slate-600">${d.phone}</td>
            <td class="p-4 text-slate-600">${d.city || d.governorate || '-'}</td>
        </tr>
    `}).join('');
}

function renderHospitalNotifications(hospitalId) {
    const container = document.getElementById('hospitalNotifications');
    const badge = document.getElementById('notifBadge');
    const donors = getDonors().filter(d => d.hospitalId === hospitalId);
    const today = new Date().toLocaleDateString('ar-EG');
    const newDonors = donors.filter(d => d.createdAt === today);

    if (badge) {
        if (newDonors.length > 0) {
            badge.textContent = newDonors.length;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    if (!container) return;
    if (newDonors.length === 0) {
        container.innerHTML = `<p class="text-slate-500 text-center py-4 text-sm">لا يوجد تسجيلات جديدة اليوم.</p>`;
        return;
    }

    container.innerHTML = newDonors.map(d => `
        <div class="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <div class="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                <i class="fa-solid fa-user-plus"></i>
            </div>
            <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 text-sm truncate">${d.fullName}</p>
                <p class="text-xs text-slate-500">تبرع جديد مسجل • فصيلة ${d.bloodType}</p>
            </div>
            <span class="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0">جديد</span>
        </div>
    `).join('');
}

function renderHospitalWaitingList(hospitalId) {
    const tbody = document.getElementById('hospitalWaitingBody');
    if (!tbody) return;
    const list = getWaitingList().filter(p => p.hospitalId === hospitalId);
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-500">لا يوجد مرضى في قائمة الانتظار.</td></tr>`;
        return;
    }
    tbody.innerHTML = list.map((p, idx) => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-400">${idx + 1}</td>
            <td class="p-4 font-bold text-slate-800">${p.name}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${p.bloodType}</span></td>
            <td class="p-4 text-slate-600">${p.quantity} وحدات</td>
            <td class="p-4 text-slate-500 text-sm">${p.date}</td>
        </tr>
    `).join('');
}

function handleAddEmergencyRequest(event) {
    event.preventDefault();
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') { showToast('يجب تسجيل الدخول كمستشفى', 'error'); return; }

    const bloodType = document.getElementById('reqBloodType').value;
    const quantity = document.getElementById('reqQuantity').value;
    const urgency = document.getElementById('reqUrgency').value;

    addEmergencyRequest({ hospitalId: auth.user.id, bloodType, quantity, urgency });
    showToast('تم رفع طلب الاستغاثة بنجاح!');
    event.target.reset();
    renderHospitalEmergencyRequests(auth.user.id);
}

function handleAddWaitingPatient(event) {
    event.preventDefault();
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') { showToast('يجب تسجيل الدخول كمستشفى', 'error'); return; }

    const name = document.getElementById('waitName').value;
    const bloodType = document.getElementById('waitBlood').value;
    const quantity = document.getElementById('waitQuantity').value;

    addToWaitingList({ hospitalId: auth.user.id, name, bloodType, quantity });
    showToast('تم إضافة المريض لقائمة الانتظار');
    event.target.reset();
    renderHospitalWaitingList(auth.user.id);
}

// ===== Legacy Dashboard Table (for public hospital list page) =====

function renderDashboardTable() {
    const tableBody = document.getElementById('dashboardTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    const hospitals = getHospitals();
    const admin = isAdminLoggedIn();

    if (hospitals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${admin ? 6 : 5}" class="p-8 text-center text-slate-500">لا توجد منشآت.</td></tr>`;
        return;
    }

    hospitals.forEach((h, index) => {
        const row = `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-500 text-sm">${h.date}</td>
                ${admin ? `
                <td class="p-4 text-center">
                    <button onclick="adminDeleteApprovedHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-2 transition p-2"><i class="fa-solid fa-trash"></i></button>
                </td>` : ''}
            </tr>
        `;
        tableBody.insertAdjacentHTML('beforeend', row);
    });
}

// Seed initial data if empty
(function seedData() {
    if (getHospitals().length === 0) {
        const hospitals = [
            {
                id: 1,
                name: 'مستشفى الأمل',
                license: 'LIC-1029',
                contactPerson: 'د. محمد علي',
                phone: '01012345678',
                email: 'info@alamal.com',
                location: 'القاهرة - مدينة نصر',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 2,
                name: 'مستشفى القصر العيني',
                license: 'LIC-2041',
                contactPerson: 'د. سمير حسن',
                phone: '01098765432',
                email: 'contact@kasralainy.edu.eg',
                location: 'القاهرة - شارع القصر العيني',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 3,
                name: 'مستشفى الشاطبي',
                license: 'LIC-3056',
                contactPerson: 'د. نادية سعيد',
                phone: '01011223344',
                email: 'info@elshatby.gov.eg',
                location: 'الإسكندرية - العطارين',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 4,
                name: 'مستشفى المنصورة العام',
                license: 'LIC-4172',
                contactPerson: 'د. أحمد فؤاد',
                phone: '01055667788',
                email: 'info@mansoura.gov.eg',
                location: 'المنصورة - شارع الجيش',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 5,
                name: 'مستشفى أسيوط الجامعي',
                license: 'LIC-5283',
                contactPerson: 'د. علي محمود',
                phone: '01099887766',
                email: 'contact@asyut.edu.eg',
                location: 'أسيوط - ثالث أسيوط',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 6,
                name: 'مستشفى طنطا العام',
                license: 'LIC-6394',
                contactPerson: 'د. هالة عبد الرحمن',
                phone: '01022334455',
                email: 'info@tanta.gov.eg',
                location: 'طنطا - شارع الجمهورية',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 7,
                name: 'مستشفى سوهاج الجامعي',
                license: 'LIC-7405',
                contactPerson: 'د. خالد عبد الله',
                phone: '01033445566',
                email: 'info@sohag.edu.eg',
                location: 'سوهاج - الكوامل',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 8,
                name: 'مستشفى قنا العام',
                license: 'LIC-8516',
                contactPerson: 'د. رانيا فتحي',
                phone: '01044556677',
                email: 'info@qena.gov.eg',
                location: 'قنا - شارع 23 يوليو',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 9,
                name: 'مستشفى الأقصر الدولي',
                license: 'LIC-9627',
                contactPerson: 'د. محمود طارق',
                phone: '01055667799',
                email: 'info@luxor-int.com',
                location: 'الأقصر - طريق الكباش',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 10,
                name: 'مستشفى أسوان الجامعي',
                license: 'LIC-10738',
                contactPerson: 'د. سارة محسن',
                phone: '01066778800',
                email: 'info@aswan.edu.eg',
                location: 'أسوان - السادات',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 11,
                name: 'مستشفى بورسعيد العام',
                license: 'LIC-11849',
                contactPerson: 'د. عمرو السيد',
                phone: '01077889911',
                email: 'info@portsaid.gov.eg',
                location: 'بورسعيد - المناخ',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 12,
                name: 'مستشفى السويس العام',
                license: 'LIC-12950',
                contactPerson: 'د. دina عادل',
                phone: '01088990022',
                email: 'info@suez.gov.eg',
                location: 'السويس - حي الأربعين',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 13,
                name: 'مستشفى دمياط العام',
                license: 'LIC-13061',
                contactPerson: 'د. هشام عبد العزيز',
                phone: '01099001133',
                email: 'info@damietta.gov.eg',
                location: 'دمياط - رأس البر',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 14,
                name: 'مستشفى الإسماعيلية العام',
                license: 'LIC-14172',
                contactPerson: 'د. ياسمين محمود',
                phone: '01000112244',
                email: 'info@ismailia.gov.eg',
                location: 'الإسماعيلية - فايد',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 15,
                name: 'مستشفى كفر الشيخ العام',
                license: 'LIC-15283',
                contactPerson: 'د. طارق سعد',
                phone: '01011223355',
                email: 'info@kafralsheikh.gov.eg',
                location: 'كفر الشيخ - المدينة',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 16,
                name: 'مستشفى المنيا العام',
                license: 'LIC-16394',
                contactPerson: 'د. نهى رأفت',
                phone: '01022334466',
                email: 'info@minya.gov.eg',
                location: 'المنيا - مغاغة',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 17,
                name: 'مستشفى بنها الجامعي',
                license: 'LIC-17405',
                contactPerson: 'د. عماد الدين فؤاد',
                phone: '01033445577',
                email: 'info@banha.edu.eg',
                location: 'قليوبية - بنها',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 18,
                name: 'مستشفى الزقازيق العام',
                license: 'LIC-18516',
                contactPerson: 'د. سلوى حسن',
                phone: '01044556688',
                email: 'info@zagazig.gov.eg',
                location: 'الشرقية - الزقازيق',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 19,
                name: 'مستشفى المحلة الكبرى',
                license: 'LIC-19627',
                contactPerson: 'د. أيمن عبد الرحمن',
                phone: '01055667799',
                email: 'info@elmahalla.gov.eg',
                location: 'الغربية - المحلة',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 20,
                name: 'مستشفى الفيوم العام',
                license: 'LIC-20738',
                contactPerson: 'د. رانيا عبد الله',
                phone: '01066778800',
                email: 'info@fayoum.gov.eg',
                location: 'الفيوم - سنورس',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 21,
                name: 'مستشفى بني سويف العام',
                license: 'LIC-21849',
                contactPerson: 'د. هاني سعيد',
                phone: '01077889911',
                email: 'info@banisuef.gov.eg',
                location: 'بني سويف - الفشن',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 22,
                name: 'مستشفى مطروح العام',
                license: 'LIC-22950',
                contactPerson: 'د. ليلى إبراهيم',
                phone: '01088990022',
                email: 'info@marsamatrouh.gov.eg',
                location: 'مطروح - الساحل الشمالي',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 23,
                name: 'مستشفى العريش العام',
                license: 'LIC-23061',
                contactPerson: 'د. سامح علي',
                phone: '01099001133',
                email: 'info@alarish.gov.eg',
                location: 'شمال سيناء - العريش',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 24,
                name: 'مستشفى شرم الشيخ الدولي',
                license: 'LIC-24172',
                contactPerson: 'د. نيفين صلاح',
                phone: '01000112244',
                email: 'info@sharm-hospital.com',
                location: 'جنوب سيناء - شرم الشيخ',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 25,
                name: 'مستشفى دمنهور العام',
                license: 'LIC-25283',
                contactPerson: 'د. أشرف محمود',
                phone: '01011223355',
                email: 'info@damanhour.gov.eg',
                location: 'البحيرة - دمنهور',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            },
            {
                id: 26,
                name: 'مستشفى شبين الكوم التعليمي',
                license: 'LIC-26394',
                contactPerson: 'د. هبة الله فتحي',
                phone: '01022334466',
                email: 'info@shebin.edu.eg',
                location: 'المنوفية - شبين الكوم',
                status: 'approved',
                date: '2026-04-26',
                password: 'hospital123'
            }
        ];
        hospitals.forEach(h => saveHospital(h));

        // Seed inventory for all hospitals
        const inv = getInventory();
        inv[1] = { 'A+': 12, 'A-': 4, 'B+': 8, 'B-': 2, 'AB+': 3, 'AB-': 1, 'O+': 15, 'O-': 5 };
        inv[2] = { 'A+': 20, 'A-': 6, 'B+': 14, 'B-': 3, 'AB+': 5, 'AB-': 2, 'O+': 25, 'O-': 8 };
        inv[3] = { 'A+': 8, 'A-': 2, 'B+': 10, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 12, 'O-': 3 };
        inv[4] = { 'A+': 6, 'A-': 1, 'B+': 5, 'B-': 0, 'AB+': 1, 'AB-': 0, 'O+': 9, 'O-': 2 };
        inv[5] = { 'A+': 10, 'A-': 3, 'B+': 7, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 11, 'O-': 4 };
        inv[6] = { 'A+': 14, 'A-': 5, 'B+': 11, 'B-': 3, 'AB+': 6, 'AB-': 2, 'O+': 18, 'O-': 6 };
        inv[7] = { 'A+': 5, 'A-': 1, 'B+': 4, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 7, 'O-': 2 };
        inv[8] = { 'A+': 7, 'A-': 2, 'B+': 6, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 8, 'O-': 3 };
        inv[9] = { 'A+': 9, 'A-': 3, 'B+': 8, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 10, 'O-': 4 };
        inv[10] = { 'A+': 4, 'A-': 1, 'B+': 3, 'B-': 0, 'AB+': 1, 'AB-': 0, 'O+': 6, 'O-': 1 };
        inv[11] = { 'A+': 11, 'A-': 4, 'B+': 9, 'B-': 2, 'AB+': 5, 'AB-': 1, 'O+': 13, 'O-': 5 };
        inv[12] = { 'A+': 8, 'A-': 2, 'B+': 6, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 10, 'O-': 3 };
        inv[13] = { 'A+': 6, 'A-': 2, 'B+': 5, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 8, 'O-': 2 };
        inv[14] = { 'A+': 10, 'A-': 3, 'B+': 7, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 12, 'O-': 4 };
        inv[15] = { 'A+': 5, 'A-': 1, 'B+': 4, 'B-': 0, 'AB+': 1, 'AB-': 0, 'O+': 7, 'O-': 2 };
        inv[16] = { 'A+': 8, 'A-': 2, 'B+': 6, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 9, 'O-': 3 };
        inv[17] = { 'A+': 12, 'A-': 4, 'B+': 9, 'B-': 2, 'AB+': 5, 'AB-': 2, 'O+': 14, 'O-': 5 };
        inv[18] = { 'A+': 7, 'A-': 2, 'B+': 5, 'B-': 1, 'AB+': 2, 'AB-': 1, 'O+': 8, 'O-': 3 };
        inv[19] = { 'A+': 9, 'A-': 3, 'B+': 7, 'B-': 2, 'AB+': 3, 'AB-': 1, 'O+': 11, 'O-': 4 };
        inv[20] = { 'A+': 4, 'A-': 1, 'B+': 3, 'B-': 0, 'AB+': 1, 'AB-': 0, 'O+': 5, 'O-': 1 };
        inv[21] = { 'A+': 6, 'A-': 2, 'B+': 5, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 7, 'O-': 2 };
        inv[22] = { 'A+': 3, 'A-': 1, 'B+': 2, 'B-': 0, 'AB+': 1, 'AB-': 0, 'O+': 4, 'O-': 1 };
        inv[23] = { 'A+': 5, 'A-': 1, 'B+': 4, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 6, 'O-': 2 };
        inv[24] = { 'A+': 8, 'A-': 2, 'B+': 6, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 9, 'O-': 3 };
        inv[25] = { 'A+': 7, 'A-': 2, 'B+': 5, 'B-': 1, 'AB+': 2, 'AB-': 1, 'O+': 8, 'O-': 3 };
        inv[26] = { 'A+': 10, 'A-': 3, 'B+': 8, 'B-': 2, 'AB+': 4, 'AB-': 1, 'O+': 12, 'O-': 4 };
        setInventory(inv);
    }
    if (getDonors().length === 0) {
        const donors = [
            { id: 101, fullName: 'أحمد سعيد', email: 'ahmed@test.com', phone: '01011111111', bloodType: 'O+', city: 'القاهرة', governorate: 'القاهرة', role: 'donor', hospitalId: 1, password: 'donor123' },
            { id: 102, fullName: 'محمد علي', email: 'moh@test.com', phone: '01022222222', bloodType: 'A-', city: 'الجيزة', governorate: 'الجيزة', role: 'donor', hospitalId: null, password: 'donor123' },
            { id: 103, fullName: 'فاطمة أحمد', email: 'fatma@test.com', phone: '01033333333', bloodType: 'B+', city: 'الإسكندرية', governorate: 'الإسكندرية', role: 'donor', hospitalId: 1, password: 'donor123' },
            { id: 104, fullName: 'خالد محمود', email: 'khaled@test.com', phone: '01044444444', bloodType: 'AB+', city: 'المنصورة', governorate: 'المنصورة', role: 'donor', hospitalId: 4, password: 'donor123' },
            { id: 105, fullName: 'نادية حسن', email: 'nadia@test.com', phone: '01055555555', bloodType: 'O-', city: 'أسيوط', governorate: 'أسيوط', role: 'donor', hospitalId: 5, password: 'donor123' },
            { id: 106, fullName: 'عمر فؤاد', email: 'omar@test.com', phone: '01066666666', bloodType: 'B-', city: 'طنطا', governorate: 'طنطا', role: 'donor', hospitalId: 6, password: 'donor123' },
            { id: 107, fullName: 'سارة إبراهيم', email: 'sara@test.com', phone: '01077777777', bloodType: 'A+', city: 'سوهاج', governorate: 'سوهاج', role: 'donor', hospitalId: 7, password: 'donor123' }
        ];
        setData(DATA_KEYS.donors, donors);
    }
    // Only seed inventory if completely empty (new users get full seed above)
    const inv = getInventory();
    if (!inv[1] && getHospitals().length === 0) {
        inv[1] = { 'A+': 5, 'O+': 3, 'B-': 1 };
        setInventory(inv);
    }
})();

