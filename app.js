// ============ عناصر DOM ============
const addBookBtn = document.getElementById("addBookBtn");
const addBookModal = document.getElementById("addBookModal");
const closeBtn = document.getElementById("closeBtn");
const addBookForm = document.getElementById("addBookForm");
const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const modalTitle = document.getElementById("modalTitle");
const submitBtn = document.getElementById("submitBtn");
const bookCounter = document.getElementById("bookCounter");
const bookImageFile = document.getElementById("bookImageFile");
const bookFileInput = document.getElementById("bookFile");
const loading = document.getElementById("loading");
const navItems = document.querySelectorAll(".nav-item");
const categoryChips = document.querySelectorAll(".chip");

// ============ حالة التطبيق ============
let books = [];
let editId = null;
let activeView = "all";
let activeCategory = "الكل";
let searchTerm = "";
let lastAddedId = null;

// ============ Firebase + Supabase Functions ============

// رفع ملف على Supabase (بدل Cloudinary)
async function uploadFile(file, type = "image") {
  const folder = type === "pdf" ? "books" : "images";
  return await uploadToSupabase(file, folder);
}

// حذف ملف من Supabase
async function deleteFile(fileData) {
  if (!fileData || !fileData.path) {
    console.log("لا يوجد مسار ملف للحذف");
    return;
  }
  await deleteFromSupabase(fileData.path);
}

// تحميل الكتب من Firestore
async function loadBooks() {
  showLoading();
  try {
    const snapshot = await db.collection("books").orderBy("createdAt", "desc").get();
    books = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    updateUI();
  } catch (error) {
    console.error("Error loading books:", error);
    alert(t("errorLoading") + ": " + error.message);
  }
  hideLoading();
}

// حفظ كتاب جديد
async function saveBook(bookData) {
  showLoading();
  try {
    bookData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
    const docRef = await db.collection("books").add(bookData);
    return docRef.id;
  } catch (error) {
    console.error("Error saving book:", error);
    throw error;
  } finally {
    hideLoading();
  }
}

// تحديث كتاب
async function updateBook(id, bookData) {
  showLoading();
  try {
    bookData.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
    await db.collection("books").doc(id).update(bookData);
  } catch (error) {
    console.error("Error updating book:", error);
    throw error;
  } finally {
    hideLoading();
  }
}

// حذف كتاب
async function deleteBook(id) {
  if (!confirm(t("deleteConfirm"))) return;
  
  showLoading();
  try {
    const book = books.find(b => b.id === id);
    if (book) {
      // حذف الصورة من Supabase
      if (book.imagePath) {
        await deleteFile({ path: book.imagePath });
      }
      // حذف ملف الكتاب من Supabase
      if (book.filePath) {
        await deleteFile({ path: book.filePath });
      }
    }
    
    await db.collection("books").doc(id).delete();
    await loadBooks();
  } catch (error) {
    console.error("Error deleting book:", error);
    alert(t("errorDeleting"));
  }
  hideLoading();
}

// تبديل المفضلة
async function toggleFavorite(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;
  
  try {
    await db.collection("books").doc(id).update({
      isFavorite: !book.isFavorite
    });
    book.isFavorite = !book.isFavorite;
    updateUI();
  } catch (error) {
    console.error("Error toggling favorite:", error);
  }
}

// ============ UI Functions ============

function showLoading() {
  loading.classList.add("show");
}

function hideLoading() {
  loading.classList.remove("show");
}

function getFilteredBooks() {
  let list = [...books];

  if (activeView === "favorites") {
    list = list.filter(b => b.isFavorite);
  }

  if (activeCategory !== "الكل" && activeCategory !== "All") {
    list = list.filter(b => {
      const bookCategory = (b.category || "").trim();
      return bookCategory === activeCategory.trim();
    });
  }

  const term = searchTerm.toLowerCase();
  if (term) {
    list = list.filter(b =>
      (b.title || "").toLowerCase().includes(term) ||
      (b.author || "").toLowerCase().includes(term) ||
      (b.category || "").toLowerCase().includes(term)
    );
  }

  return list;
}

function updateCounter(filteredCount, totalCount) {
  bookCounter.textContent = `${t("bookCounter")}: ${filteredCount} ${t("from")} ${totalCount}`;
}

function renderBooks(list) {
  bookList.innerHTML = "";

  if (list.length === 0) {
    const msg = document.createElement("p");
    msg.textContent = t("noBooks");
    msg.style.marginTop = "30px";
    msg.style.color = "#777";
    bookList.appendChild(msg);
    return;
  }

  list.forEach(book => {
    const bookItem = document.createElement("article");
    bookItem.classList.add("book-item");

    if (book.id === lastAddedId) {
      bookItem.classList.add("new-book");
    }

    bookItem.innerHTML = `
      <button class="fav-btn ${book.isFavorite ? "active" : ""}" data-id="${book.id}" title="${t("favorites")}">
        <span>${book.isFavorite ? "★" : "☆"}</span>
      </button>
      <img src="${book.imageUrl || ''}" alt="${book.title}" />
      <h3>${book.title}</h3>
      <p>${book.author}</p>
      <p>${book.category}</p>
      <div class="card-actions">
        <button class="view-btn" data-id="${book.id}">${t("view")}</button>
        <button class="edit-btn" data-id="${book.id}">${t("edit")}</button>
        <button class="delete-btn" data-id="${book.id}">${t("delete")}</button>
      </div>
    `;
    bookList.appendChild(bookItem);
  });

  // ربط أحداث المفضلة
  document.querySelectorAll(".fav-btn").forEach(btn => {
    btn.addEventListener("click", () => toggleFavorite(btn.dataset.id));
  });

  // ربط أحداث التعديل
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => openEditBook(btn.dataset.id));
  });

  // ربط أحداث الحذف
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteBook(btn.dataset.id));
  });

  // ربط زر عرض الكتاب
  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => viewBook(btn.dataset.id));
  });
}

function updateUI() {
  const filtered = getFilteredBooks();
  renderBooks(filtered);
  updateCounter(filtered.length, books.length);

  if (lastAddedId !== null) {
    setTimeout(() => {
      lastAddedId = null;
    }, 600);
  }
}

function viewBook(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  if (!book.fileUrl) {
    alert(t("noFileFound"));
    return;
  }

  window.open(book.fileUrl, "_blank");
}

function openEditBook(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  editId = id;
  document.getElementById("bookTitle").value = book.title || "";
  document.getElementById("bookAuthor").value = book.author || "";
  document.getElementById("bookCategory").value = book.category || "";

  bookImageFile.value = "";
  bookFileInput.value = "";

  modalTitle.textContent = t("editBook");
  submitBtn.textContent = t("saveChanges");
  openModal();
}

function openModal() {
  addBookModal.classList.add("is-visible");
}

function closeModal() {
  addBookModal.classList.remove("is-visible");
  editId = null;
}

// ============ Events ============

addBookBtn.addEventListener("click", () => {
  editId = null;
  modalTitle.textContent = t("addNewBook");
  submitBtn.textContent = t("addBookBtn");
  addBookForm.reset();
  bookImageFile.value = "";
  bookFileInput.value = "";
  
  // إعادة تعيين نصوص اللابلات
  const imgLabelSpan = document.querySelector(".file-input-label.image-label");
  const fileLabelSpan = document.querySelector(".file-input-label.book-file-label");
  if (imgLabelSpan) imgLabelSpan.textContent = t("chooseImage");
  if (fileLabelSpan) fileLabelSpan.textContent = t("chooseFile");
  
  openModal();
});

closeBtn.addEventListener("click", closeModal);

window.addEventListener("click", (e) => {
  if (e.target === addBookModal) {
    closeModal();
  }
});

// تغيير نص اللابل عند اختيار صورة الكتاب
if (bookImageFile) {
  const imgLabelSpan = document.querySelector(".file-input-label.image-label");
  bookImageFile.addEventListener("change", () => {
    if (!imgLabelSpan) return;
    if (bookImageFile.files && bookImageFile.files[0]) {
      imgLabelSpan.textContent = `${t("imageSelected")}: ${bookImageFile.files[0].name}`;
    } else {
      imgLabelSpan.textContent = t("chooseImage");
    }
  });
}

// تغيير نص اللابل عند اختيار ملف الكتاب
if (bookFileInput) {
  const fileLabelSpan = document.querySelector(".file-input-label.book-file-label");
  bookFileInput.addEventListener("change", () => {
    if (!fileLabelSpan) return;
    if (bookFileInput.files && bookFileInput.files[0]) {
      fileLabelSpan.textContent = `${t("imageSelected")}: ${bookFileInput.files[0].name}`;
    } else {
      fileLabelSpan.textContent = t("chooseFile");
    }
  });
}

// إرسال نموذج إضافة / تعديل
addBookForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("bookTitle").value.trim();
  const author = document.getElementById("bookAuthor").value.trim();
  const category = document.getElementById("bookCategory").value.trim();
  const imageFile = bookImageFile.files[0];
  const bookFile = bookFileInput.files[0];

  if (!title || !author || !category) {
    alert(t("fillAllFields"));
    return;
  }

  try {
    showLoading();

    let existingBook = null;
    if (editId !== null) {
      existingBook = books.find(b => b.id === editId);
    }

    let imageUrl = existingBook ? existingBook.imageUrl : "";
    let imagePath = existingBook ? existingBook.imagePath : "";
    let fileUrl = existingBook ? existingBook.fileUrl : "";
    let filePath = existingBook ? existingBook.filePath : "";
    let fileName = existingBook ? existingBook.fileName : "";

    // رفع الصورة إذا تم اختيار واحدة جديدة
    if (imageFile) {
      // حذف الصورة القديمة إذا كانت موجودة
      if (existingBook && existingBook.imagePath) {
        await deleteFile({ path: existingBook.imagePath });
      }
      
      const result = await uploadFile(imageFile, "image");
      imageUrl = result.url;
      imagePath = result.path;
    } else if (!existingBook) {
      alert(t("chooseImageFirst"));
      hideLoading();
      return;
    }

    // رفع ملف الكتاب إذا تم اختيار واحد جديد
    if (bookFile) {
      // حذف ملف الكتاب القديم إذا كان موجود
      if (existingBook && existingBook.filePath) {
        await deleteFile({ path: existingBook.filePath });
      }
      
      const result = await uploadFile(bookFile, "pdf");
      fileUrl = result.url;
      filePath = result.path;
      fileName = bookFile.name;
    }

    const bookData = {
      title,
      author,
      category,
      imageUrl,
      imagePath,
      fileUrl,
      filePath,
      fileName,
      isFavorite: existingBook ? existingBook.isFavorite : false
    };

    if (editId !== null) {
      await updateBook(editId, bookData);
    } else {
      const newId = await saveBook(bookData);
      lastAddedId = newId;
    }

    addBookForm.reset();
    bookImageFile.value = "";
    bookFileInput.value = "";
    editId = null;
    closeModal();
    await loadBooks();
    
  } catch (error) {
    console.error("Error:", error);
    alert(t("errorSaving") + ": " + error.message);
  }
  hideLoading();
});

// البحث الحي
if (searchInput) {
  searchInput.addEventListener("input", function () {
    searchTerm = this.value;
    updateUI();
  });
}

// التنقل بين "كل الكتب" و "المفضلة"
navItems.forEach(item => {
  item.addEventListener("click", () => {
    navItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");

    const view = item.dataset.view;
    activeView = view === "favorites" ? "favorites" : "all";
    updateUI();
  });
});

// فلترة حسب الفئة - الحل لمشكلة تغير الأماكن
categoryChips.forEach(chip => {
  chip.addEventListener("click", () => {
    // إزالة active من الكل
    categoryChips.forEach(c => c.classList.remove("active"));
    // إضافة active للعنصر المضغوط
    chip.classList.add("active");
    
    // الحصول على النص الحالي للفئة حسب اللغة
    activeCategory = chip.textContent.trim();
    
    updateUI();
  });
});

// تحديث الفئات عند تغيير اللغة
function updateCategoryFilters() {
  categoryChips.forEach(chip => {
    const catKey = chip.getAttribute("data-category");
    const isActive = chip.classList.contains("active");
    
    // تحديث النص
    const translationKey = {
      "الكل": "catAll",
      "All": "catAll",
      "رواية": "catNovel",
      "Novel": "catNovel",
      "تاريخ": "catHistory",
      "History": "catHistory",
      "علم": "catScience",
      "Science": "catScience",
      "تكنولوجيا": "catTech",
      "Technology": "catTech"
    };
    
    const key = translationKey[catKey] || catKey;
    chip.textContent = t(key);
    
    // إذا كانت الفئة نشطة، نحدث activeCategory
    if (isActive) {
      activeCategory = chip.textContent.trim();
    }
  });
}

// استدعاء التحديث عند تغيير اللغة
if (typeof window !== "undefined") {
  const originalToggleLanguage = window.toggleLanguage || toggleLanguage;
  window.toggleLanguage = function() {
    if (originalToggleLanguage) originalToggleLanguage();
    updateCategoryFilters();
    updateUI();
  };
}

// تحميل البيانات عند فتح الصفحة
loadBooks();