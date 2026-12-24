
import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("certifications-table-body");
const searchInput = document.getElementById("certification-search");
const statusFilter = document.getElementById("certification-status-filter");
const errorMessage = document.getElementById("certifications-error");
const certificationsCount = document.getElementById("certifications-count");
const refreshButton = document.getElementById("refresh-certifications");
const logoutButton = document.getElementById("logout-button");

const modal = document.getElementById("certification-modal");
const certificationForm = document.getElementById("certification-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("certification-form-error");
const saveButton = document.getElementById("save-certification");

const issueDateInput = document.getElementById("certification-issue-date");
const expiryDateInput = document.getElementById("certification-expiry-date");

let certifications = [];
let editingCertificationId = null;

const API_URL = `${API_BASE_URL}/admin/certifications`;

// Initialize page
async function initializePage() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    await loadCertifications();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load certifications.");
  }
}

// Format date
function formatDate(value) {
  if (!value) return "No expiry";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

// Determine expiry status
function getCertificationStatus(certification) {
  if (!certification.expiry_date) {
    return "active";
  }

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return certification.expiry_date < todayString ? "expired" : "active";
}

// Render certifications
function renderCertifications() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;

  const filteredCertifications = certifications.filter((certification) => {
    const matchesSearch =
      certification.title.toLowerCase().includes(searchTerm) ||
      certification.issuing_organization.toLowerCase().includes(searchTerm) ||
      (certification.credential_id || "").toLowerCase().includes(searchTerm);

    const status = getCertificationStatus(certification);

    const matchesStatus =
      selectedStatus === "all" || selectedStatus === status;

    return matchesSearch && matchesStatus;
  });

  tableBody.replaceChildren();

  if (filteredCertifications.length === 0) {
    showTableMessage("No matching certifications found.");
  } else {
    filteredCertifications.forEach((certification) => {
      tableBody.appendChild(createCertificationRow(certification));
    });
  }

  certificationsCount.textContent =
    `Showing ${filteredCertifications.length} of ${certifications.length} certifications`;
}

// Create certification row
function createCertificationRow(certification) {
  const row = document.createElement("tr");

  const titleCell = document.createElement("td");

  const title = document.createElement("span");
  title.className = "project-title";
  title.textContent = certification.title;

  const organization = document.createElement("small");
  organization.className = "project-slug";
  organization.textContent = certification.issuing_organization;

  titleCell.append(title, organization);

  const issueDateCell = document.createElement("td");
  issueDateCell.textContent = formatDate(certification.issue_date);

  const expiryDateCell = document.createElement("td");
  expiryDateCell.textContent = formatDate(certification.expiry_date);

  const statusCell = document.createElement("td");
  const statusBadge = document.createElement("span");

  const status = getCertificationStatus(certification);

  statusBadge.className =
    status === "active"
      ? "project-badge published"
      : "project-badge draft";

  statusBadge.textContent =
    status === "active" ? "Valid" : "Expired";

  statusCell.appendChild(statusBadge);

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "project-action-button";
  editButton.dataset.action = "edit";
  editButton.dataset.id = certification.id;
  editButton.textContent = "Edit";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "project-action-button delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = certification.id;
  deleteButton.textContent = "Delete";

  actions.append(editButton, deleteButton);
  actionsCell.appendChild(actions);

  row.append(
    titleCell,
    issueDateCell,
    expiryDateCell,
    statusCell,
    actionsCell,
  );

  return row;
}

// Display empty/error table message
function showTableMessage(message) {
  tableBody.replaceChildren();

  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 5;
  cell.className = "table-message";
  cell.textContent = message;

  row.appendChild(cell);
  tableBody.appendChild(row);
}

// Open create modal
function openCreateModal() {
  editingCertificationId = null;

  certificationForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Create Certification";
  saveButton.textContent = "Create Certification";

  modal.hidden = false;
}

// Open edit modal
function openEditModal(certification) {
  editingCertificationId = certification.id;

  certificationForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Edit Certification";
  saveButton.textContent = "Save Changes";

  document.getElementById("certification-title").value =
    certification.title;

  document.getElementById("certification-organization").value =
    certification.issuing_organization;

  issueDateInput.value = certification.issue_date;
  expiryDateInput.value = certification.expiry_date || "";

  document.getElementById("certification-credential-id").value =
    certification.credential_id || "";

  document.getElementById("certification-url").value =
    certification.credential_url || "";

  document.getElementById("certification-description").value =
    certification.description || "";

  document.getElementById("certification-display-order").value =
    certification.display_order;

  modal.hidden = false;
}

// Close modal
function closeModal() {
  modal.hidden = true;
  certificationForm.reset();
  formError.textContent = "";
  editingCertificationId = null;
}

// Build request payload
function buildCertificationPayload() {
  return {
    title: document.getElementById("certification-title").value.trim(),

    issuing_organization: document
      .getElementById("certification-organization")
      .value.trim(),

    issue_date: issueDateInput.value,

    expiry_date: expiryDateInput.value || null,

    credential_id:
      document.getElementById("certification-credential-id").value.trim() ||
      null,

    credential_url:
      document.getElementById("certification-url").value.trim() || null,

    description:
      document.getElementById("certification-description").value.trim() ||
      null,

    display_order: Number(
      document.getElementById("certification-display-order").value,
    ),
  };
}

// Create or update certification
async function saveCertification(event) {
  event.preventDefault();

  formError.textContent = "";

  const isEditing = editingCertificationId !== null;
  const payload = buildCertificationPayload();

  if (payload.expiry_date && payload.expiry_date < payload.issue_date) {
    formError.textContent =
      "Expiry date cannot be earlier than issue date.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  const url = isEditing
    ? `${API_URL}/${editingCertificationId}`
    : API_URL;

  try {
    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": getCsrfToken(),
      },
      body: JSON.stringify(payload),
    });

    const data = response.status === 204 ? null : await response.json();

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      const detail = Array.isArray(data?.detail)
        ? data.detail.map((item) => item.msg).join(", ")
        : data?.detail;

      throw new Error(detail || "Unable to save certification.");
    }

    closeModal();
    await loadCertifications();
  } catch (error) {
    console.error(error);
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? "Save Changes" : "Create Certification";
  }
}

// Load certifications
async function loadCertifications() {
  errorMessage.textContent = "";

  try {
    const response = await fetch(API_URL, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load certifications.");
    }

    certifications = await response.json();
    renderCertifications();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load certifications.");
  }
}

// Delete certification
async function deleteCertification(certificationId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this certification?",
  );

  if (!confirmed) return;

  errorMessage.textContent = "";

  try {
    const response = await fetch(`${API_URL}/${certificationId}`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "X-CSRF-Token": getCsrfToken(),
      },
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Unable to delete certification.");
    }

    await loadCertifications();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Search and filter
searchInput.addEventListener("input", renderCertifications);
statusFilter.addEventListener("change", renderCertifications);

// Refresh
refreshButton.addEventListener("click", loadCertifications);

// Modal controls
document
  .getElementById("create-certification-button")
  .addEventListener("click", openCreateModal);

document
  .getElementById("close-certification-modal")
  .addEventListener("click", closeModal);

document
  .getElementById("cancel-certification")
  .addEventListener("click", closeModal);

// Form submission
certificationForm.addEventListener("submit", saveCertification);

// Table actions
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const certificationId = Number(button.dataset.id);

  const certification = certifications.find(
    (item) => item.id === certificationId,
  );

  if (button.dataset.action === "edit" && certification) {
    openEditModal(certification);
  } else if (button.dataset.action === "delete") {
    deleteCertification(certificationId);
  }
});

// Logout
logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logout();
    window.location.replace("./login.html");
  } catch (error) {
    console.error("Logout failed:", error);
    alert(error.message);
    logoutButton.disabled = false;
  }
});

initializePage();
