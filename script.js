// 1. قاموس النصوص للترجمة (بالاسم الجديد: شركة الأناقة)
const translations = {
    ar: {
        logo_part1: "الأناقة",
        logo_part2: "للملابس",
        nav_home: "الرئيسية",
        nav_services: "أقسامنا",
        nav_contact: "تواصل معنا",
        btn_contact_header: "تواصل معنا",
        hero_slogan: "شركة الأناقة.. خيارك الأول للموضة والجودة",
        hero_subtext: "أرقى الملابس الرجالية والنسائية وملابس الأطفال والملابس الداخلية بجودة عالمية",
        services_title: "أقسامنا المتميزة",
        cat_men: "ملابس رجالية",
        desc_men: "أناقة عصرية تناسب جميع مناسباتك.",
        cat_women: "ملابس نسائية",
        desc_women: "تصاميم تبرز جمالك وتمنحك الراحة.",
        cat_kids: "ملابس أطفال",
        desc_kids: "خامات ناعمة وألوان مبهجة لأطفالكم.",
        cat_under: "ملابس داخلية",
        desc_under: "راحة تدوم طوال اليوم بخامات قطنية 100%.",
        contact_title: "تواصل معنا الآن",
        contact_desc: "نحن في خدمتكم دائماً عبر قنوات التواصل التالية",
        whatsapp_label: "واتساب",
        email_label: "البريد الإلكتروني",
        copy: "© 2024 جميع الحقوق محفوظة لشركة الأناقة للملابس"
    },
    en: {
        logo_part1: "Elegance",
        logo_part2: "Clothing",
        nav_home: "Home",
        nav_services: "Categories",
        nav_contact: "Contact",
        btn_contact_header: "Contact Us",
        hero_slogan: "Elegance Co.. Your First Choice for Fashion",
        hero_subtext: "Finest Men, Women, Kids and Underwear with international quality",
        services_title: "Our Premium Categories",
        cat_men: "Men's Wear",
        desc_men: "Modern elegance for all your occasions.",
        cat_women: "Women's Wear",
        desc_women: "Designs that enhance beauty and comfort.",
        cat_kids: "Kids' Wear",
        desc_kids: "Soft fabrics and cheerful colors for your children.",
        cat_under: "Underwear",
        desc_under: "All-day comfort with 100% cotton fabrics.",
        contact_title: "Contact Us Now",
        contact_desc: "We are always at your service through the following channels",
        whatsapp_label: "WhatsApp",
        email_label: "Email Address",
        copy: "© 2024 All Rights Reserved to Elegance Clothing Co."
    }
};

// 2. تفعيل الوضع الداكن (Dark Mode)
const darkModeBtn = document.getElementById('dark-mode-toggle');
darkModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = darkModeBtn.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
});

// 3. التحكم في القائمة الجانبية للجوال
const menuToggle = document.getElementById('mobile-menu');
const navList = document.getElementById('nav-list');
menuToggle.addEventListener('click', () => {
    navList.classList.toggle('active');
});

// 4. وظيفة تبديل اللغة (هذه الدالة تستدعي دالة الكتابة)
const langToggle = document.getElementById('lang-toggle');
langToggle.addEventListener('change', () => {
    const lang = langToggle.checked ? 'ar' : 'en';
    updateLanguage(lang);
});

function updateLanguage(lang) {
    // تغيير اتجاه الموقع
    document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('en', lang === 'en');
    
    // تحديث جميع النصوص التي تحمل خاصية data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.textContent = translations[lang][key];
    });

    // تشغيل دالة تأثير الكتابة (التي سألت عنها)
    startTypingAnimation(lang);
}

// 5. دالة تأثير الكتابة (المكان الذي تضع فيه الكود الخاص بك)
let typingInterval; // متغير لحفظ التوقيت ومنع التداخل
function startTypingAnimation(lang) {
    const text = translations[lang].hero_slogan;
    const typingElement = document.getElementById('typing-text');
    const footerElement = document.getElementById('footer-typing');
    const footerText = translations[lang].logo_part1 + " " + translations[lang].logo_part2;
    
    // مسح أي تأثير كتابة قديم إذا لزم الأمر
    clearInterval(typingInterval);
    if(typingElement) typingElement.innerHTML = "";
    if(footerElement) footerElement.innerHTML = "";
    
    let i = 0;
    typingInterval = setInterval(() => {
        if (i < text.length) {
            typingElement.innerHTML += text.charAt(i);
            i++;
        } else {
            clearInterval(typingInterval);
        }
    }, 60);

    footerElement.innerHTML = footerText;
}

// 6. تشغيل الموقع عند التحميل لأول مرة باللغة العربية
window.onload = () => {
    updateLanguage('ar');
};