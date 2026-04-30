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
        fullName,
        email,
        phone,
        bloodType,
        governorate,
        city: governorate,
        role: 'donor',
        hospitalId: hospitalId ? parseInt(hospitalId) : null
    };

    if (!window.firebaseRegisterEmail || !window.ensureFirebaseUserProfile) {
        // Fallback to legacy localStorage when Firebase isn't loaded
        const legacyDonor = { ...donor, id: Date.now(), password, createdAt: new Date().toLocaleDateString('ar-EG') };
        saveDonor(legacyDonor);
        login('donor', legacyDonor);
        showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح! جاري التوجيه للداش بورد...');
        setTimeout(() => window.location.href = 'user-dashboard.html', 1500);
        return;
    }

    if (!window.FIREBASE_CONFIG) {
        showToast('Firebase غير مُعدّ بعد. ضع بيانات config في js/firebase-config.js', 'error');
        return;
    }

    (async () => {
        try {
            const user = await window.firebaseRegisterEmail(email, password);
            await window.ensureFirebaseUserProfile(user.uid, {
                uid: user.uid,
                role: 'donor',
                fullName,
                email,
                phone,
                bloodType,
                governorate,
                city: governorate,
                hospitalId: hospitalId ? parseInt(hospitalId) : null
            });
            showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح! جاري التوجيه للداش بورد...');
            setTimeout(() => window.location.href = 'user-dashboard.html', 1500);
        } catch (e) {
            const code = e && e.code ? String(e.code) : '';
            if (code === 'auth/email-already-in-use') {
                showToast('هذا البريد مسجل بالفعل. سجل الدخول من صفحة الدخول.', 'error');
                return;
            }
            if (code === 'auth/weak-password') {
                showToast('كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.', 'error');
                return;
            }
            if (code === 'auth/invalid-email') {
                showToast('البريد الإلكتروني غير صحيح.', 'error');
                return;
            }
            const msg = (e && e.message) ? e.message : 'حدث خطأ أثناء إنشاء الحساب';
            showToast(msg, 'error');
        }
    })();
}

document.addEventListener('DOMContentLoaded', () => {
    populateHospitalDropdown();
});

