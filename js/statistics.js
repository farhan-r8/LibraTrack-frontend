document.addEventListener("DOMContentLoaded", () => {
  // Konfigurasi Endpoint Backend
  const API_BASE_URL = "http://localhost:5000/api";

  // Cek Autentikasi
  const token = localStorage.getItem("auth_token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  // Elemen DOM untuk ringkasan
  const statTotalBooks = document.getElementById("statTotalBooks");
  const statTopGenre = document.getElementById("statTopGenre");
  const statOldestYear = document.getElementById("statOldestYear");
  const statNewestYear = document.getElementById("statNewestYear");
  const btnLogout = document.getElementById("btnLogout");

  // Variabel Global untuk Chart Instance (agar bisa di-destroy jika di-refresh)
  let genreChartInstance = null;
  let yearChartInstance = null;

  // Menentukan palet warna agar sesuai dengan tema Tailwind
  const chartColors = [
    "#16439c",
    "#3b82f6",
    "#60a5fa",
    "#93c5fd",
    "#bfdbfe",
    "#e0e7ff",
  ];
  const isDarkMode = document.documentElement.classList.contains("dark");
  const textColor = isDarkMode ? "#cbd5e1" : "#475569";
  const gridColor = isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";

  // Set Konfigurasi Default Chart.js
  Chart.defaults.color = textColor;
  Chart.defaults.font.family = "Inter, sans-serif";

  // FETCH DATA & HITUNG STATISTIK

  async function fetchAndRenderStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/books`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) throw new Error("Gagal mengambil data buku");

      const books = await response.json();

      if (books.length === 0) {
        // Jangan render grafik jika belum ada buku
        return;
      }

      // 1. Proses Data
      const totalBooks = books.length;
      const genreCounts = {};
      const yearCounts = {};
      let oldest = Infinity;
      let newest = -Infinity;

      books.forEach((book) => {
        // Hitung Genre
        const genre = book.genre || "Uncategorized";
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;

        // Hitung Tahun
        if (book.year) {
          if (book.year < oldest) oldest = book.year;
          if (book.year > newest) newest = book.year;

          // Kelompokkan dekade/tahun untuk grafik batang
          let decade = Math.floor(book.year / 10) * 10;
          let label = `${decade}s`;
          yearCounts[label] = (yearCounts[label] || 0) + 1;
        }
      });

      // Cari Genre Teratas (Top Genre)
      let topGenre = "-";
      let maxCount = 0;
      for (const [genre, count] of Object.entries(genreCounts)) {
        if (count > maxCount) {
          maxCount = count;
          topGenre = genre;
        }
      }

      // 2. Update Teks di Ringkasan
      statTotalBooks.textContent = totalBooks;
      statTopGenre.textContent = topGenre;
      statOldestYear.textContent = oldest === Infinity ? "-" : oldest;
      statNewestYear.textContent = newest === -Infinity ? "-" : newest;

      // 3. Render Grafik
      renderGenreChart(genreCounts);
      renderYearChart(yearCounts);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  }

  // RENDER GRAFIK CHART.JS

  function renderGenreChart(genreCounts) {
    const ctx = document.getElementById("genreChart").getContext("2d");

    // Hapus chart lama jika ada
    if (genreChartInstance) genreChartInstance.destroy();

    genreChartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: Object.keys(genreCounts),
        datasets: [
          {
            data: Object.values(genreCounts),
            backgroundColor: chartColors,
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
        },
      },
    });
  }

  function renderYearChart(yearCounts) {
    const ctx = document.getElementById("yearChart").getContext("2d");

    // Hapus chart lama jika ada
    if (yearChartInstance) yearChartInstance.destroy();

    // Urutkan label Dekade dari terlama ke terbaru
    const labels = Object.keys(yearCounts).sort();
    const data = labels.map((label) => yearCounts[label]);

    yearChartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Books Published",
            data: data,
            backgroundColor: "#16439c",
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { stepSize: 1 },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });
  }

  // LOGOUT

  function logout() {
    localStorage.removeItem("auth_token");
    window.location.href = "login.html";
  }

  btnLogout.addEventListener("click", () => {
    if (confirm("Keluar dari akun Anda?")) logout();
  });

  // Panggil saat halaman dimuat
  fetchAndRenderStats();
});
