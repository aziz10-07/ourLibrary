// ملف الترجمات
const translations = {
  ar: {
    appName: "مكتبتي",
    pageTitle: "مكتبتنا الإلكترونية",
    addBook: "أضف كتاب",
    allBooks: "كل الكتب",
    favorites: "المفضلة",
    footerText: "",
    searchPlaceholder: "ابحث عن كتاب بالعنوان أو المؤلف أو الفئة...",
    bookCounter: "عدد الكتب",
    catAll: "الكل",
    catNovel: "رواية",
    catHistory: "تاريخ",
    catScience: "علم",
    catTech: "تكنولوجيا",
    addNewBook: "أضف كتاب جديد",
    editBook: "تعديل كتاب",
    bookTitle: "عنوان الكتاب",
    authorName: "اسم المؤلف",
    category: "الفئة",
    bookImage: "صورة الكتاب",
    chooseImage: "اختر صورة من جهازك",
    bookFile: "ملف الكتاب (PDF أو نص)",
    chooseFile: "اختر ملف الكتاب",
    addBookBtn: "أضف الكتاب",
    saveChanges: "حفظ التعديلات",
    loading: "جاري التحميل...",
    view: "عرض",
    edit: "تعديل",
    delete: "حذف",
    noBooks: "لا توجد كتب مطابقة، جرّب إضافة كتاب أو تغيير الفلاتر.",
    deleteConfirm: "هل أنت متأكد من حذف هذا الكتاب؟",
    fillAllFields: "رجاءً عبّي كل الحقول المطلوبة.",
    chooseImageFirst: "من فضلك اختر صورة للكتاب.",
    noFileFound: "لا يوجد ملف محفوظ لهذا الكتاب.",
    errorLoading: "حدث خطأ في تحميل الكتب",
    errorSaving: "حدث خطأ في حفظ الكتاب",
    errorDeleting: "حدث خطأ في حذف الكتاب",
    imageSelected: "تم اختيار",
    from: "من"
  },
  en: {
    appName: "My Library",
    pageTitle: "Our Digital Library",
    addBook: "Add Book",
    allBooks: "All Books",
    favorites: "Favorites",
    footerText: "",
    searchPlaceholder: "Search by title, author or category...",
    bookCounter: "Books Count",
    catAll: "All",
    catNovel: "Novel",
    catHistory: "History",
    catScience: "Science",
    catTech: "Technology",
    addNewBook: "Add New Book",
    editBook: "Edit Book",
    bookTitle: "Book Title",
    authorName: "Author Name",
    category: "Category",
    bookImage: "Book Image",
    chooseImage: "Choose image from device",
    bookFile: "Book File (PDF or text)",
    chooseFile: "Choose book file",
    addBookBtn: "Add Book",
    saveChanges: "Save Changes",
    loading: "Loading...",
    view: "View",
    edit: "Edit",
    delete: "Delete",
    noBooks: "No matching books, try adding a book or changing filters.",
    deleteConfirm: "Are you sure you want to delete this book?",
    fillAllFields: "Please fill all required fields.",
    chooseImageFirst: "Please choose an image for the book.",
    noFileFound: "No file found for this book.",
    errorLoading: "Error loading books",
    errorSaving: "Error saving book",
    errorDeleting: "Error deleting book",
    imageSelected: "Selected",
    from: "of"
  }
};

// اللغة الحالية
let currentLang = localStorage.getItem("language") || "ar";

// تطبيق الترجمة
function applyTranslations() {
  const elements = document.querySelectorAll("[data-translate]");
  elements.forEach(el => {
    const key = el.getAttribute("data-translate");
    if (translations[currentLang][key]) {
      el.textContent = translations[currentLang][key];
    }
  });

  // ترجمة placeholder
  const placeholderElements = document.querySelectorAll("[data-translate-placeholder]");
  placeholderElements.forEach(el => {
    const key = el.getAttribute("data-translate-placeholder");
    if (translations[currentLang][key]) {
      el.placeholder = translations[currentLang][key];
    }
  });

  // تحديث direction و lang
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.body.classList.toggle("en", currentLang === "en");
}

// تبديل اللغة
function toggleLanguage() {
  currentLang = currentLang === "ar" ? "en" : "ar";
  localStorage.setItem("language", currentLang);
  
  // تحديث أيقونة اللغة
  const langIcon = document.getElementById("langIcon");
  if (langIcon) {
    langIcon.textContent = currentLang === "ar" ? "EN" : "ع";
  }
  
  applyTranslations();
  
  // إعادة رسم الكتب لترجمة الأزرار
  if (typeof updateUI === "function") {
    updateUI();
  }
}

// Helper function للحصول على الترجمة
function t(key) {
  return translations[currentLang][key] || key;
}

// تطبيق الترجمة عند تحميل الصفحة
document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
  
  // تحديث أيقونة اللغة
  const langIcon = document.getElementById("langIcon");
  if (langIcon) {
    langIcon.textContent = currentLang === "ar" ? "EN" : "ع";
  }
  
  // ربط زر تبديل اللغة
  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", toggleLanguage);
  }
});