document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const btnLogout = document.getElementById("btnLogout");
  const toggleDarkMode = document.getElementById("toggleDarkMode");
  const htmlElement = document.documentElement;

  // Set status toggle sesuai preferensi di localStorage
  if (localStorage.getItem("theme") === "dark") {
    toggleDarkMode.checked = true;
  }

  // Event listener untuk tombol switch Dark Mode
  toggleDarkMode.addEventListener("change", (e) => {
    if (e.target.checked) {
      htmlElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      htmlElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  });

  // Event listener untuk tombol Logout
  btnLogout.addEventListener("click", () => {
    Swal.fire({
      title: "Keluar dari Akun?",
      text: "Sesi Anda akan diakhiri.",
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
});
