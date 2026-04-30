// User Signup Logic

function handleSignup(event) {
    event.preventDefault();

    const fullName = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const phone = document.getElementById('signupPhone').value.trim();
    const city = document.getElementById('signupCity').value;
    const bloodTypeRaw = document.getElementById('signupBlood').value;

    if (!fullName || !email || !password || !phone) {
        showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
        return;
    }

    // Legacy check (used only in localStorage fallback)
    const donors = getDonors();
    const existing = donors.find(d => d.email === email);

    const bloodTypeMap = {
        'A+': 'A+', 'A-': 'A-',
        'B+': 'B+', 'B-': 'B-',
        'AB+': 'AB+', 'AB-': 'AB-',
        'O+': 'O+', 'O-': 'O-'
    };
    const bloodType = bloodTypeMap[bloodTypeRaw] || bloodTypeRaw;

    const profile = {
        fullName,
        email,
        phone,
        bloodType,
        governorate: city,
        city: city,
        role: 'donor',
        hospitalId: null
    };

    if (!window.firebaseRegisterEmail || !window.ensureFirebaseUserProfile) {
        if (existing) {
            showToast('هذا البريد الإلكتروني مسجل بالفعل، سجل الدخول بدلاً من ذلك', 'error');
            return;
        }
        const donor = { ...profile, id: Date.now(), password, createdAt: new Date().toLocaleDateString('ar-EG') };
        saveDonor(donor);
        login('donor', donor);
        showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح! جاري التوجيه...');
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
                ...profile
            });
            showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح! جاري التوجيه...');
            setTimeout(() => window.location.href = 'user-dashboard.html', 1500);
        } catch (e) {
            const code = e && e.code ? String(e.code) : '';
            if (code === 'auth/email-already-in-use') {
                showToast('هذا البريد مسجل بالفعل. سجل الدخول بدلًا من ذلك.', 'error');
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

