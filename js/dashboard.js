document.addEventListener("DOMContentLoaded", () => {
  const API_BASE_URL = "http://localhost:5000/api";
  const token = localStorage.getItem("auth_token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const bookGrid = document.getElementById("bookGrid");
  const totalBooksEl = document.getElementById("totalBooks");
  const btnLogout = document.getElementById("btnLogout");
  const modalOverlay = document.getElementById("bookModalOverlay");
  const modalContent = document.getElementById("modalContent");
  const btnCloseTop = document.getElementById("btnCloseTop");
  const btnCancel = document.getElementById("btnCancel");
  const bookForm = document.getElementById("bookForm");
  const btnSave = document.getElementById("btnSave");
  const btnSaveText = document.getElementById("btnSaveText");
  const modalTitle = document.getElementById("modalTitle");

  const searchInput = document.getElementById("searchInput");
  const inputCover = document.getElementById("inputCover");
  const coverPreview = document.getElementById("coverPreview");
  const coverPlaceholder = document.getElementById("coverPlaceholder");
  let base64Cover = "";
  let editingBookId = null;

  if (inputCover) {
    inputCover.addEventListener("change", function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (event) {
          base64Cover = event.target.result;
          coverPreview.src = base64Cover;
          coverPreview.classList.remove("hidden");
          coverPlaceholder.classList.add("hidden");
        };
        reader.readAsDataURL(file);
      }
    });
  }

  let allBooksData = [];

  async function fetchBooks() {
    try {
      const response = await fetch(`${API_BASE_URL}/books`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          Swal.fire({
            icon: "warning",
            title: "Sesi Habis",
            text: "Silakan login kembali.",
          }).then(() => {
            localStorage.removeItem("auth_token");
            window.location.href = "login.html";
          });
          return;
        }
        throw new Error("Gagal mengambil data buku");
      }

      const books = await response.json();
      allBooksData = books.reverse();

      renderBooks(allBooksData);
      totalBooksEl.textContent = allBooksData.length;
    } catch (error) {
      bookGrid.innerHTML = `<div class="col-span-full text-red-500 font-bold py-4">Gagal terhubung ke server.</div>`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();
      const filtered = allBooksData.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query),
      );
      renderBooks(filtered);
    });
  }

  function renderBooks(books) {
    bookGrid.innerHTML = "";
    const defaultCover =
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400";
    const recentBooks = books.slice(0, 5);

    recentBooks.forEach((book) => {
      const cardHTML = `
                <div class="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full relative">
                    <div class="relative aspect-[3/4] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="${book.coverImage || defaultCover}" alt="Cover">
                        
                        <div class="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <button onclick="editBook('${book._id}')" title="Edit Book" class="p-2 rounded-full bg-white/90 text-primary shadow-sm hover:bg-primary hover:text-white transition-colors">
                                <span class="material-symbols-outlined text-lg leading-none">edit</span>
                            </button>
                            <button onclick="deleteBook('${book._id}')" title="Delete Book" class="p-2 rounded-full bg-white/90 text-red-500 shadow-sm hover:bg-red-500 hover:text-white transition-colors">
                                <span class="material-symbols-outlined text-lg leading-none">delete</span>
                            </button>
                        </div>

                        <div class="absolute bottom-3 left-3">
                            <span class="px-2 py-1 rounded bg-primary text-white text-[10px] font-bold uppercase shadow-sm">${book.genre || "Uncategorized"}</span>
                        </div>
                    </div>
                    <div class="p-4 flex flex-col flex-1">
                        <h3 class="font-bold text-slate-900 dark:text-white line-clamp-1" title="${book.title}">${book.title}</h3>
                        <p class="text-sm text-slate-500 mb-4">${book.author}</p>
                        <div class="mt-auto flex items-center justify-between text-xs text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span class="flex items-center gap-1">
                                <span class="material-symbols-outlined text-sm">calendar_today</span>
                                ${book.year || "-"}
                            </span>
                        </div>
                    </div>
                </div>
            `;
      bookGrid.insertAdjacentHTML("beforeend", cardHTML);
    });

    const addNewCard = `
            <div class="group cursor-pointer h-full min-h-[250px]" onclick="openAddModal()">
                <div class="h-full w-full rounded-xl shadow-sm transition-all duration-300 border-2 border-dashed border-primary/30 flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10">
                    <div class="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform">
                        <span class="material-symbols-outlined text-2xl">add</span>
                    </div>
                    <p class="text-xs font-black text-primary uppercase tracking-widest">Add Book</p>
                </div>
            </div>
        `;
    bookGrid.insertAdjacentHTML("beforeend", addNewCard);
  }

  window.openAddModal = () => {
    editingBookId = null;
    modalTitle.textContent = "Add New Book";
    btnSaveText.textContent = "Save Book";

    bookForm.reset();
    if (inputCover) inputCover.value = "";
    base64Cover = "";
    if (coverPreview) {
      coverPreview.src = "";
      coverPreview.classList.add("hidden");
      coverPlaceholder.classList.remove("hidden");
    }

    modalOverlay.classList.remove("hidden");
    setTimeout(() => {
      modalOverlay.classList.remove("opacity-0");
      modalContent.classList.remove("scale-95");
    }, 10);
  };

  window.editBook = (bookId) => {
    const book = allBooksData.find((b) => b._id === bookId);
    if (!book) return;

    editingBookId = bookId;
    modalTitle.textContent = "Edit Book";
    btnSaveText.textContent = "Update Book";

    document.getElementById("inputTitle").value = book.title;
    document.getElementById("inputAuthor").value = book.author;
    document.getElementById("inputYear").value = book.year || "";
    document.getElementById("inputCategory").value = book.genre || "Fiction";
    document.getElementById("inputDescription").value = book.description || "";

    if (book.coverImage) {
      base64Cover = book.coverImage;
      coverPreview.src = base64Cover;
      coverPreview.classList.remove("hidden");
      coverPlaceholder.classList.add("hidden");
    } else {
      base64Cover = "";
      coverPreview.src = "";
      coverPreview.classList.add("hidden");
      coverPlaceholder.classList.remove("hidden");
    }

    modalOverlay.classList.remove("hidden");
    setTimeout(() => {
      modalOverlay.classList.remove("opacity-0");
      modalContent.classList.remove("scale-95");
    }, 10);
  };

  const closeAddModal = () => {
    modalOverlay.classList.add("opacity-0");
    modalContent.classList.add("scale-95");
    setTimeout(() => {
      modalOverlay.classList.add("hidden");
    }, 300);
  };

  btnCloseTop.addEventListener("click", closeAddModal);
  btnCancel.addEventListener("click", closeAddModal);

  bookForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById("inputTitle").value.trim(),
      author: document.getElementById("inputAuthor").value.trim(),
      year: Number(document.getElementById("inputYear").value),
      genre: document.getElementById("inputCategory").value,
      description: document.getElementById("inputDescription").value.trim(),
      coverImage: base64Cover,
    };

    const originalIcon = btnSave.querySelector(
      ".material-symbols-outlined",
    ).textContent;
    btnSave.disabled = true;
    btnSaveText.textContent = "Saving...";

    const method = editingBookId ? "PUT" : "POST";
    const url = editingBookId
      ? `${API_BASE_URL}/books/${editingBookId}`
      : `${API_BASE_URL}/books`;
    const successMsg = editingBookId ? "Buku diperbarui!" : "Buku ditambahkan!";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        closeAddModal();
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: successMsg,
          showConfirmButton: false,
          timer: 1500,
        });
        fetchBooks();
      } else {
        const err = await response.json();
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: err.message || "Terjadi kesalahan.",
        });
      }
    } catch (error) {
      Swal.fire({ icon: "error", title: "Error", text: "Kesalahan jaringan." });
    } finally {
      btnSave.disabled = false;
      btnSaveText.textContent = editingBookId ? "Update Book" : "Save Book";
      btnSave.querySelector(".material-symbols-outlined").textContent =
        originalIcon;
    }
  });

  window.deleteBook = function (bookId) {
    Swal.fire({
      title: "Hapus Buku?",
      text: "Buku ini akan dihapus secara permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Ya, Hapus!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.ok) {
            Swal.fire({
              icon: "success",
              title: "Dihapus!",
              text: "Buku telah dihapus.",
              showConfirmButton: false,
              timer: 1500,
            });
            fetchBooks();
          } else {
            Swal.fire("Gagal!", "Tidak dapat menghapus buku.", "error");
          }
        } catch (error) {
          console.error(error);
        }
      }
    });
  };

  btnLogout.addEventListener("click", () => {
    Swal.fire({
      title: "Keluar?",
      text: "Anda harus login kembali nanti.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16439c",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Ya, Keluar",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("auth_token");
        window.location.href = "login.html";
      }
    });
  });

  fetchBooks();
});
