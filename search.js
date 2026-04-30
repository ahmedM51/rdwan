// Search Page Logic

const cities = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "أسيوط", "طنطا", "الشرقية", "الغربية", "الدقهلية", "كفر الشيخ", "البحيرة", "سوهاج", "قنا", "الأقصر", "أسوان", "بورسعيد", "السويس", "شمال سيناء", "جنوب سيناء", "مطروح", "الفيوم", "بني سويف", "المنيا", "قليوبية", "دمياط", "الإسماعيلية"];
const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

let searchMode = 'donors'; // 'donors' | 'hospitals'

function setSearchMode(mode) {
    searchMode = mode;
    const btnDonors = document.getElementById('btnSearchDonors');
    const btnHospitals = document.getElementById('btnSearchHospitals');
    const label = document.getElementById('searchLabel');

    if (btnDonors && btnHospitals) {
        if (mode === 'donors') {
            btnDonors.className = 'flex-1 bg-red-600 text-white font-bold py-3 rounded-xl shadow-md transition';
            btnHospitals.className = 'flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition';
            if (label) label.textContent = 'اختر الفصيلة والمدينة للعثور على أقرب متبرع لك.';
        } else {
            btnDonors.className = 'flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition';
            btnHospitals.className = 'flex-1 bg-red-600 text-white font-bold py-3 rounded-xl shadow-md transition';
            if (label) label.textContent = 'ابحث عن المستشفيات التي تحتاج فصيلة دم محددة.';
        }
    }
    handleSearch();
}

function handleSearch() {
    const bloodType = document.getElementById('sBlood').value;
    const city = document.getElementById('sCity').value;
    const resultsContainer = document.getElementById('results');
    if (!resultsContainer) return;

    if (searchMode === 'donors') {
        searchDonors(bloodType, city, resultsContainer);
    } else {
        searchHospitals(bloodType, city, resultsContainer);
    }
}

function searchDonors(bloodType, city, container) {
    container.innerHTML = '<p class="col-span-full text-center text-slate-500 font-bold text-xl py-10">جاري البحث عن المتبرعين...</p>';

    const donors = getDonors().filter(d => {
        const matchBlood = bloodType === 'all' || d.bloodType === bloodType;
        const matchCity = city === 'all' || (d.city === city || d.governorate === city);
        return matchBlood && matchCity;
    });

    if (donors.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center text-red-500 font-bold text-xl py-10">لا يوجد متبرعين مطابقين للبحث حالياً.</p>';
        return;
    }

    container.innerHTML = donors.map(donor => {
        return `
        <div class="bg-white p-6 rounded-3xl shadow-card border border-slate-100 relative hover:shadow-xl transition-shadow">
            <div class="flex justify-between items-start mb-6">
                <span class="text-slate-500 text-sm font-bold flex items-center gap-1">
                    <i class="fa-solid fa-location-dot text-slate-400"></i> ${donor.governorate || donor.city || 'غير محدد'}
                </span>
                <span class="text-red-600 font-black text-xl bg-red-50 w-12 h-12 flex items-center justify-center rounded-2xl">
                    ${donor.bloodType}
                </span>
            </div>
            <h3 class="text-xl font-bold text-slate-800 mb-4">${donor.fullName}</h3>
            <div class="space-y-2 text-slate-500 text-sm font-medium mb-6">
                <p><i class="fa-solid fa-phone ml-2 text-slate-400"></i> ${donor.phone}</p>
                <p><i class="fa-solid fa-hospital ml-2 text-slate-400"></i> ${donor.hospitalId ? (getHospitals().find(h => h.id === donor.hospitalId)?.name || 'مستشفى') : 'غير منتسب'}</p>
            </div>
            <button onclick="openRequestModal('${donor.fullName}')" class="w-full text-red-500 font-bold py-3 bg-red-50 rounded-xl hover:bg-red-600 hover:text-white transition flex items-center justify-center gap-2 mt-4">
                اطلب الآن <i class="fa-solid fa-paper-plane"></i>
            </button>
        </div>
        `;
    }).join('');
}

function searchHospitals(bloodType, city, container) {
    container.innerHTML = '<p class="col-span-full text-center text-slate-500 font-bold text-xl py-10">جاري البحث عن المستشفيات...</p>';

    const hospitals = getHospitals().filter(h => {
        const matchCity = city === 'all' || (h.location && h.location.includes(city));
        return matchCity;
    });

    if (hospitals.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center text-red-500 font-bold text-xl py-10">لا توجد مستشفيات مطابقة للبحث.</p>';
        return;
    }

    container.innerHTML = hospitals.map(h => {
        const inv = getHospitalInventory(h.id);
        let invHTML = '';
        if (bloodType !== 'all') {
            const qty = inv[bloodType] || 0;
            const statusClass = qty > 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50';
            const statusText = qty > 0 ? `متوفر: ${qty} وحدات` : 'غير متوفر';
            invHTML = `<span class="${statusClass} px-3 py-1 rounded-full text-xs font-bold">${bloodType} - ${statusText}</span>`;
        } else {
            const items = Object.entries(inv).filter(([bt, q]) => q > 0).map(([bt, q]) => `${bt}: ${q}`).join(' | ');
            invHTML = `<span class="text-slate-500 text-xs">${items || 'لا يوجد مخزون مسجل'}</span>`;
        }

        const reqs = getEmergencyRequests().filter(r => r.hospitalId === h.id && r.status === 'active');
        const urgentBadge = reqs.length > 0 ? `<span class="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">طلبات عاجلة: ${reqs.length}</span>` : '';

        return `
        <div class="bg-white p-6 rounded-3xl shadow-card border border-slate-100 relative hover:shadow-xl transition-shadow">
            <div class="flex justify-between items-start mb-4">
                <div class="flex flex-col gap-2">
                    ${urgentBadge}
                    <span class="text-slate-500 text-sm font-bold flex items-center gap-1">
                        <i class="fa-solid fa-location-dot text-slate-400"></i> ${h.location || 'غير محدد'}
                    </span>
                </div>
                <div class="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-xl">
                    <i class="fa-solid fa-hospital"></i>
                </div>
            </div>
            <h3 class="text-xl font-bold text-slate-800 mb-2">${h.name}</h3>
            <p class="text-slate-500 text-sm mb-4">مسؤول الاتصال: ${h.contactPerson}</p>
            <div class="mb-4">${invHTML}</div>
            <div class="space-y-2 text-slate-500 text-sm font-medium">
                <p><i class="fa-solid fa-phone ml-2 text-slate-400"></i> ${h.phone || '-'}</p>
                <p><i class="fa-solid fa-envelope ml-2 text-slate-400"></i> ${h.email || '-'}</p>
            </div>
        </div>
        `;
    }).join('');
}

// Auto-run search on page load if filters exist
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('results')) {
        handleSearch();
    }
});

