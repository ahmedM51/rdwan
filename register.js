// Donor Registration Logic

function populateHospitalDropdown() {
    const select = document.getElementById('regHospital');
    if (!select) return;
    const hospitals = getHospitals();
    select.innerHTML = '<option value="">-- اختر المستشفى --</option>' +
        hospitals.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
}

function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    const bloodTypeRaw = document.getElementById('regBlood').value;
    const governorate = document.getElementById('regCity').value;
    const hospitalId = document.getElementById('regHospital') ? document.getElementById('regHospital').value : '';

    if (!fullName || !email || !password || !phone) {
        showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
        return;
    }

    const bloodTypeMap = {
        'A+': 'A+', 'A-': 'A-',
        'B+': 'B+', 'B-': 'B-',
        'AB+': 'AB+', 'AB-': 'AB-',
        'O+': 'O+', 'O-': 'O-'
    };
    const bloodType = bloodTypeMap[bloodTypeRaw] || bloodTypeRaw;

    const donor = {
        id: Date.now(),
        fullName,
        email,
        password,
        phone,
        bloodType,
        governorate,
        city: governorate,
        role: 'donor',
        hospitalId: hospitalId ? parseInt(hospitalId) : null,
        createdAt: new Date().toLocaleDateString('ar-EG')
    };

    saveDonor(donor);
    login('donor', donor);
    showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح! جاري التوجيه للداش بورد...');
    setTimeout(() => window.location.href = 'user-dashboard.html', 1500);
}

document.addEventListener('DOMContentLoaded', () => {
    populateHospitalDropdown();
});

