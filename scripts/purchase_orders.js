// ======================= UI: Sidebar, Nav, Dark Mode =======================
const sidebar = document.getElementById("sidebar");
const content = document.getElementById("content");
const hamburger = document.getElementById("hamburger");
const themeToggle = document.getElementById("themeToggle");

function setTheme(dark) {
  document.body.classList.toggle("dark-mode", dark);
  themeToggle.checked = dark;
  localStorage.setItem("core1_theme", dark ? "dark" : "light");
}

// Init theme
(() => {
  const saved = (localStorage.getItem("core1_theme") || "").toLowerCase();
  setTheme(saved === "dark");
})();
themeToggle.addEventListener("change", () => setTheme(themeToggle.checked));

hamburger.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  content.classList.toggle("expanded");
});

// Highlight active sidebar link

function activateSidebar() {
  const currentPage = window.location.pathname.split("/").pop();

  document.querySelectorAll(".sidebar a, .module-nav a").forEach((a) => {
    a.classList.remove("active");
  });

  document
    .querySelectorAll(
      `.sidebar a[href="${currentPage}"], .module-nav a[href="${currentPage}"]`
    )
    .forEach((a) => a.classList.add("active"));

  const activeLink = document.querySelector(
    `.sidebar a[href="${currentPage}"]`
  );
  const titleEl = document.getElementById("pageTitle");
  if (activeLink && titleEl) {
    titleEl.innerHTML = `${activeLink.textContent.trim()} <span class="system-title">| CORE 1</span>`;
  }
}

// Run on page load
document.addEventListener("DOMContentLoaded", activateSidebar);

// ---------- Purchase Orders ----------
fetch("../api/purchase_orders.php")
  .then((res) => res.json())
  .then((data) => {
    const tbody = document.querySelector("#poTable tbody");
    tbody.innerHTML = "";
    data.forEach((po) => {
      tbody.innerHTML += `
        <tr>
          <td>${po.po_number}</td>
          <td>${po.supplier}</td>
          <td>${po.order_date}</td>
          <td>${po.origin ?? ""}</td>
          <td>${po.destination ?? ""}</td>
          <td>${po.cargo_info ?? ""}</td>
          <td><h6><span class="badge bg-primary">view</span></h6></td>
          <td><h6><span class="badge bg-danger">Delete</span></h6></td>
        </tr>`;
    });
  })
  .catch((err) => console.error("Error fetching Purchase Orders:", err));
