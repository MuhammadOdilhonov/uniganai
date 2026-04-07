export const tourSteps = {
    '/': [
        {
            element: '.brand',
            popover: {
                title: 'UniGen AI',
                description: 'Bu bizning platformamizning nomi. Istalgan vaqtda ushbu logotipni bosib asosiy sahifaga qaytishingiz mumkin.',
                side: "bottom",
                align: 'start'
            }
        },
        {
            element: '.hero-btns',
            popover: {
                title: 'Boshlash Tugmalari',
                description: 'Tizimdan foydalanishni boshlash uchun "Boshlash" tugmasini bosing yoki platforma haqida videoni ko\'ring.',
                side: "top",
                align: 'center'
            }
        },
        {
            element: '#theme-toggle',
            popover: {
                title: 'Kun/Tun Rejimi',
                description: 'Platforma ko\'rinishini o\'zingizga qulay rejimga o\'tkazishingiz mumkin.',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '.help-trigger',
            popover: {
                title: 'Yordam Markazi',
                description: 'Ushbu tugmani bosish orqali barcha sahifalarda foydali ko\'rsatmalarni olishingiz mumkin.',
                side: "left",
                align: 'center'
            }
        }
    ],
    '/login': [
        {
            element: '.login-card h2',
            popover: {
                title: 'Xush Kelibsiz',
                description: 'Bu yerda siz o\'z login va parolingiz orqali tizimga kirishingiz mumkin.',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '.login-card form',
            popover: {
                title: 'Kirish Ma\'lumotlari',
                description: 'Universitet tomonidan berilgan ID va parolni kiriting.',
                side: "top",
                align: 'center'
            }
        }
    ],
    '/mode': [
        {
            element: '#mode-title',
            popover: {
                title: 'Ta\'lim Shaklini Tanlash',
                description: 'Dars rejasini qaysi ta\'lim shakli uchun tuzmoqchisiz? Quyidagilardan birini tanlang.',
                side: "bottom",
                align: 'start'
            }
        },
        {
            element: '#mode-card-daytime',
            popover: {
                title: 'Kunduzgi Ta\'lim',
                description: 'An\'anaviy haftalik o\'quv silsilasi. Barcha darslar universitet binosida bo\'lib o\'tadi.',
                side: "top",
                align: 'center'
            }
        },
        {
            element: '#mode-card-evening',
            popover: {
                title: 'Kechki Ta\'lim',
                description: 'Kunduzi ishlaydigan talabalar uchun mo\'ljallangan maxsus vaqt jadvali.',
                side: "top",
                align: 'center'
            }
        },
        {
            element: '#theme-toggle',
            popover: {
                title: 'Kun/Tun Rejimi',
                description: 'Ko\'zingizni asrash va qulay ishlash uchun dizaynni o\'zgartiring.',
                side: "left",
                align: 'center'
            }
        }
    ],
    '/subjects': [
        {
            element: '#subject-header',
            popover: {
                title: 'Asosiy Sahifa',
                description: 'Bu bo\'limda barcha fanlar ro\'yxati jamlangan. Kerakli fanni bu yerdan topishingiz mumkin.',
                side: "bottom",
                align: 'start'
            }
        },
        {
            element: '#add-subject-btn',
            popover: {
                title: 'Yangi Fan Qo\'shish',
                description: 'Agar sizga kerakli fan ro\'yxatda bo\'lmasa, o\'zingiz yangi fan qo\'shishingiz mumkin.',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '#subject-list',
            popover: {
                title: 'Fanlar Gridlari',
                description: 'Har bir fan kartasida u qaysi semestrlarda o\'tilishi ko\'rsatilgan.',
                side: "top",
                align: 'center'
            }
        }
    ],
    'add-subject-modal': [
        {
            element: '.modal-header h3',
            popover: {
                title: 'Yangi Fan Ma\'lumotlari',
                description: 'Bu yerda fanning nomini va u o\'tiladigan semestrlarni kiritasiz.',
                side: "bottom"
            }
        },
        {
            element: '#subject-name-group',
            popover: {
                title: 'Fan Nomi',
                description: 'Fanning to\'liq nomini kiriting (masalan: Sun\'iy Intellekt Asoslari).',
                side: "bottom"
            }
        },
        {
            element: '#subject-semesters-group',
            popover: {
                title: 'Semestrlar',
                description: 'Ushbu fan bakalavriatning qaysi semestrlarida o\'tilishini tanlang.',
                side: "top"
            }
        }
    ],
    '/semesters': [
        {
            element: '#semester-title',
            popover: {
                title: 'Semestrni Tanlang',
                description: 'Tanlangan fan uchun dars jadvali qaysi semestrga tuziladi?',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '#semester-list',
            popover: {
                title: 'Mavjud Semestrlar',
                description: 'Faqatgina fan o\'tiladigan semestrlarni tanlash imkoni bor.',
                side: "top",
                align: 'center'
            }
        }
    ],
    '/generate': [
        {
            element: '.info-card',
            popover: {
                title: 'Fan Konfiguratsiyasi',
                description: 'Bu yerda tanlangan fan, semestr va ta\'lim shakli haqida ma\'lumotlar berilgan.',
                side: "right",
                align: 'center'
            }
        },
        {
            element: '.action-btn',
            popover: {
                title: 'Boshlash',
                description: 'Dars soatlarini taqsimlash va generatsiya jarayonini boshlash uchun ushbu tugmani bosing.',
                side: "top",
                align: 'center'
            }
        }
    ],
    'generator-modal': [
        {
            element: '#generator-config',
            popover: {
                title: 'Soatlar Taqsimoti',
                description: 'Ma\'ruza, amaliyot va laboratoriya soatlarini kiriting. Tizim avtomatik mavzular sonini chiqarib beradi.',
                side: "right"
            }
        },
        {
            element: '#total-hours',
            popover: {
                title: 'Umumiy Soatlar',
                description: 'Kiritilgan barcha soatlar jami shu yerda ko\'rinadi.',
                side: "top"
            }
        },
        {
            element: '.input-group',
            popover: {
                title: 'Qo\'shimcha Talablar',
                description: 'AI ga mavzular bo\'yicha qo\'shimcha ko\'rsatmalar bering (masalan: ko\'proq amaliy bo\'lsin).',
                side: "top"
            }
        },
        {
            element: '#generate-btn',
            popover: {
                title: 'Generatsiyani Boshlash',
                description: 'Hamma narsa tayyor bo\'lsa, ushbu tugma orqali dars rejasini yarating.',
                side: "top"
            }
        }
    ],
    '/results': [
        {
            element: '#results-container',
            popover: {
                title: 'Dars Rejasi',
                description: 'AI tomonidan yaratilgan mukammal dars rejasi. Har bir mavzu tavsifi, maqsadi va adabiyotlari bilan.',
                side: "top",
                align: 'center'
            }
        },
        {
            element: '#download-pdf-btn',
            popover: {
                title: 'PDF Yuklash',
                description: 'Tayyor rejani PDF shaklida yuklab oling va chop eting.',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '#regenerate-btn-main',
            popover: {
                title: 'Qayta Generatsiya',
                description: 'Agar parametrlar yoqmagan bo\'lsa, orqaga qaytib soatlarni to\'g\'rilashingiz mumkin.',
                side: "bottom",
                align: 'center'
            }
        },
        {
            element: '#save-results-btn',
            popover: {
                title: 'Natijani Saqlash',
                description: 'Ushbu rejani keyinchalik ko\'rish uchun shaxsiy bazangizga saqlab qo\'ying.',
                side: "bottom",
                align: 'center'
            }
        }
    ],
    '/profile': [
        {
            element: '#profile-sidebar',
            popover: {
                title: 'Profil Navigatsiyasi',
                description: 'Umumiy ma\'lumotlar, tarif rejalari va sozlamalar o\'rtasida o\'tish.',
                side: "right",
                align: 'center'
            }
        },
        {
            element: '#profile-main-content',
            popover: {
                title: 'Asosiy Ma\'lumotlar',
                description: 'Sizning shaxsiy ma\'lumotlaringiz va tizimdagi faolligingiz statistikasi.',
                side: "left",
                align: 'center'
            }
        }
    ],
    '/super-admin': [
        {
            element: '.sidebar',
            popover: {
                title: 'Boshqaruv Menyusi',
                description: 'Admin panelining asosiy bo\'limlari: Analitika, Universitetlar, Hamkorlar va Chat.',
                side: 'right',
                align: 'start'
            }
        },
        {
            element: '.main-content header',
            popover: {
                title: 'Boshqaruv Qismi',
                description: 'Tanlangan bo\'limga oid asosiy ma\'lumotlar va harakatlar shu yerda amalga oshiriladi.',
                side: 'bottom',
                align: 'center'
            }
        }
    ]
};
