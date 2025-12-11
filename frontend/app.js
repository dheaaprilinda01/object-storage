const API = "http://localhost:3000";

// Load photos saat halaman dibuka
async function loadPhotos() {
  const res = await fetch(`${API}/photos`);
  const data = await res.json();
  renderGallery(data);
}

// Menampilkan foto (bisa dengan filter)
async function loadPhotos(query = "") {
    const url = query 
        ? `${backendURL}/photos?search=${query}` 
        : `${backendURL}/photos`;

    const res = await fetch(url);
    const photos = await res.json();

    const gallery = document.getElementById("gallery");
    gallery.innerHTML = "";

    photos.forEach(p => {
        const el = document.createElement("div");
        el.innerHTML = `
            <img src="${p.url}" width="200"> <br>
            <p>${p.description}</p>
            <hr>
        `;
        gallery.appendChild(el);
    });
}

loadPhotos(); // load awal

// 🔍 Search berdasar input
function searchPhotos() {
    const keyword = document.getElementById("searchInput").value;
    loadPhotos(keyword);
}

// Tambahkan fitur realtime tanpa tombol (opsional)
document.getElementById("searchInput").addEventListener("keyup", () => {
    const keyword = document.getElementById("searchInput").value;
    loadPhotos(keyword);
});

// Tampilkan foto
function renderGallery(list) {
  const container = document.getElementById("gallery");
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = "<p>Tidak ada foto tersimpan.</p>";
    return;
  }

  list.forEach(p => {
    container.innerHTML += `
      <div class="card">
        <img src="${p.url}">
        <p>${p.description}</p>
      </div>
    `;
  });
}

// Event upload foto
document.getElementById("uploadForm").addEventListener("submit", async e => {
  e.preventDefault();

  const formData = new FormData(e.target);

  await fetch(`${API}/upload`, {
    method: "POST",
    body: formData
  });

  loadPhotos(); // refresh tampilan
});

loadPhotos();
