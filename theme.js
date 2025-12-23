// Dark Mode Management

// التحقق من الوضع المحفوظ
let isDarkMode = localStorage.getItem("darkMode") === "true";

// تطبيق Dark Mode
function applyDarkMode() {
  document.body.classList.toggle("dark-mode", isDarkMode);
  
  // تحديث أيقونة الوضع
  const darkModeIcon = document.getElementById("darkModeIcon");
  if (darkModeIcon) {
    darkModeIcon.textContent = isDarkMode ? "☀️" : "🌙";
  }
}

// تبديل Dark Mode
function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  localStorage.setItem("darkMode", isDarkMode);
  applyDarkMode();
}

// تطبيق الوضع عند تحميل الصفحة
document.addEventListener("DOMContentLoaded", () => {
  applyDarkMode();
  
  // ربط زر Dark Mode
  const darkModeToggle = document.getElementById("darkModeToggle");
  if (darkModeToggle) {
    darkModeToggle.addEventListener("click", toggleDarkMode);
  }
});