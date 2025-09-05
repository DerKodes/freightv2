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

// ---------- Shipments CRUD ----------
// Archive a shipment
async function archiveShipment(id) {
  if (!confirm("Are you sure you want to archive this shipment?")) return;

  const formData = new FormData();
  formData.append("id", id);

  const res = await fetch("../api/shipment.php?action=archive", {
    method: "POST",
    body: formData,
  });
  const result = await res.json();
  alert(result.message);
  if (result.success) fetchShipments();
}

// Update shipment status
async function updateStatus(id, status) {
  const formData = new FormData();
  formData.append("id", id);
  formData.append("status", status);

  const res = await fetch("../api/shipment.php?action=updateStatus", {
    method: "POST",
    body: formData,
  });
  const result = await res.json();
  alert(result.message);
  if (result.success) fetchShipments();
}

// Fetch Purchase Orders for modal select
async function fetchPOs() {
  const res = await fetch("../api/purchase_orders.php?action=list");
  const data = await res.json();
  const poSelect = document.getElementById("poSelect");
  poSelect.innerHTML = '<option value="">Select...</option>';
  data.forEach((po) => {
    poSelect.innerHTML += `<option value="${po.id}">${po.po_number} (${po.origin} → ${po.destination})</option>`;
  });
}

// Fetch all shipments and render table
async function fetchShipments() {
  const res = await fetch("../api/shipment.php?action=list");
  const data = await res.json();
  const tbody = document.getElementById("shipmentTable").querySelector("tbody");
  tbody.innerHTML = "";

  data.forEach((s) => {
    tbody.innerHTML += `
    <tr>
      <td>${s.po_number}</td>
      <td>${s.origin}</td>
      <td>${s.destination}</td>
      <td>${s.cargo_info ?? ""}</td>
      <td>${s.driver_name ?? ""}</td>
      <td>${s.vehicle_number ?? ""}</td>

      <!-- Status column with dynamic badge -->
      <td>
        <h6>
          <span class="badge ${
            s.status === "Ready"
              ? "bg-info"
              : s.status === "In Transit"
              ? "bg-warning"
              : s.status === "Delivered"
              ? "bg-success"
              : "bg-secondary"
          }">
            ${s.status}
          </span>
        </h6>
      </td>

      <!-- Consolidated column -->
      <td class="text-center align-middle">
        <h6>
          <span class="badge ${
            s.consolidated == 1 ? "bg-success" : "bg-danger"
          }">
            ${s.consolidated == 1 ? "Yes" : "No"}
          </span>
        </h6>
      </td>

      <!-- Action buttons column -->
      <td class="text-center align-middle">
        ${
          s.status === "Ready"
            ? `<button class="btn" onclick="updateStatus(${s.id}, 'In Transit')"><h6><span class="badge bg-warning">Set Transit</span></h6></button>`
            : ""
        }
        ${
          s.status === "In Transit"
            ? `<button class="btn" onclick="updateStatus(${s.id}, 'Delivered')"><h6><span class="badge bg-success">Set Delivered</span></h6></button>`
            : ""
        }
        ${
          s.status === "Delivered"
            ? `<button class="btn" onclick="archiveShipment(${s.id})"><h6><span class="badge bg-secondary">Archive</span></h6></button>`
            : ""
        }
      </td>
    </tr>
  `;
  });
}

// Handle shipment form submission (modal)
document
  .getElementById("shipmentForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    const formData = new FormData(this);

    const res = await fetch("../api/shipment.php?action=create", {
      method: "POST",
      body: formData,
    });

    const result = await res.json();
    alert(result.message);

    if (result.success) {
      this.reset(); // clear form
      fetchShipments(); // reload table

      // Close modal (Bootstrap 5)
      const shipmentModal = bootstrap.Modal.getInstance(
        document.getElementById("shipmentModal")
      );
      shipmentModal.hide();
    }
  });

// Initialize shipment booking data
fetchPOs();
fetchShipments();
