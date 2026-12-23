
import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("education-table-body");
const searchInput = document.getElementById("education-search");
const errorMessage = document.getElementById("education-error");
const educationCount = document.getElementById("education-count");
const refreshButton = document.getElementById("refresh-education");
const logoutButton = document.getElementById("logout-button");

const modal = document.getElementById("education-modal");
const educationForm = document.getElementById("education-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("education-form-error");
const saveButton = document.getElementById("save-education");

const startDateInput = document.getElementById("education-start-date");
const endDateInput = document.getElementById("education-end-date");

let educationRecords = [];
let editingEducationId = null;

// Initialize page
async function initializePage() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    await loadEducation();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load education.");
  }
}

// Render education records
function renderEducation() {
  const searchTerm = searchInput.value.toLowerCase().trim();

  const filteredRecords = educationRecords.filter((education) => {
    return (
      education.institution.toLowerCase().includes(searchTerm) ||
      education.degree.toLowerCase().includes(searchTerm) ||
      (education.field_of_study || "").toLowerCase().includes(searchTerm)
    );
  });

  tableBody.replaceChildren();

  if (filteredRecords.length === 0) {
    showTableMessage("No matching education records found.");
  } else {
    filteredRecords.forEach((education) => {
      tableBody.appendChild(createEducationRow(education));
    });
  }

  educationCount.textContent =
    `Showing ${filteredRecords.length} of ${educationRecords.length} education records`;
}

// Create table row
function createEducationRow(education) {
  const row = document.createElement("tr");

  const degreeCell = document.createElement("td");

  const degree = document.createElement("span");
  degree.className = "project-title";
  degree.textContent = education.degree;

  const institution = document.createElement("small");
  institution.className = "project-slug";
  institution.textContent = education.institution;

  degreeCell.append(degree, institution);

  const fieldCell = document.createElement("td");
  fieldCell.textContent = education.field_of_study || "—";

  const durationCell = document.createElement("td");
  durationCell.textContent =
    `${formatDate(education.start_date)} – ${formatDate(education.end_date)}`;

  const gradeCell = document.createElement("td");
  gradeCell.textContent = education.grade || "—";

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "project-action-button";
  editButton.dataset.action = "edit";
  editButton.dataset.id = education.id;
  editButton.textContent = "Edit";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "project-action-button delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = education.id;
  deleteButton.textContent = "Delete";

  actions.append(editButton, deleteButton);
  actionsCell.appendChild(actions);

  row.append(
    degreeCell,
    fieldCell,
    durationCell,
    gradeCell,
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

// Format dates
function formatDate(value) {
  if (!value) return "Present";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

// Open create modal
function openCreateModal() {
  editingEducationId = null;

  educationForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Create Education";
  saveButton.textContent = "Create Education";

  modal.hidden = false;
}

// Open edit modal
function openEditModal(education) {
  editingEducationId = education.id;

  educationForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Edit Education";
  saveButton.textContent = "Save Changes";

  document.getElementById("education-institution").value =
    education.institution;

  document.getElementById("education-degree").value =
    education.degree;

  document.getElementById("education-field").value =
    education.field_of_study || "";

  document.getElementById("education-grade").value =
    education.grade || "";

  startDateInput.value = education.start_date;
  endDateInput.value = education.end_date || "";

  document.getElementById("education-description").value =
    education.description || "";

  document.getElementById("education-display-order").value =
    education.display_order;

  modal.hidden = false;
}

// Close modal
function closeModal() {
  modal.hidden = true;
  educationForm.reset();
  formError.textContent = "";
  editingEducationId = null;
}

// Build request payload
function buildEducationPayload() {
  return {
    institution: document
      .getElementById("education-institution")
      .value.trim(),

    degree: document
      .getElementById("education-degree")
      .value.trim(),

    field_of_study:
      document.getElementById("education-field").value.trim() || null,

    start_date: startDateInput.value,

    end_date: endDateInput.value || null,

    grade:
      document.getElementById("education-grade").value.trim() || null,

    description:
      document.getElementById("education-description").value.trim() || null,

    display_order: Number(
      document.getElementById("education-display-order").value,
    ),
  };
}

// Create or update education
async function saveEducation(event) {
  event.preventDefault();

  formError.textContent = "";

  const isEditing = editingEducationId !== null;
  const payload = buildEducationPayload();

  if (payload.end_date && payload.end_date < payload.start_date) {
    formError.textContent = "End date cannot be earlier than start date.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  const url = isEditing
    ? `${API_BASE_URL}/admin/education/${editingEducationId}`
    : `${API_BASE_URL}/admin/education`;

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

      throw new Error(detail || "Unable to save education.");
    }

    closeModal();
    await loadEducation();
  } catch (error) {
    console.error(error);
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? "Save Changes" : "Create Education";
  }
}

// Load education records
async function loadEducation() {
  errorMessage.textContent = "";

  try {
    const response = await fetch(`${API_BASE_URL}/admin/education`, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load education records.");
    }

    educationRecords = await response.json();
    renderEducation();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load education.");
  }
}

// Delete education
async function deleteEducation(educationId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this education record?",
  );

  if (!confirmed) return;

  errorMessage.textContent = "";

  try {
    const response = await fetch(
      `${API_BASE_URL}/admin/education/${educationId}`,
      {
        method: "DELETE",
        credentials: "include",
        headers: {
          "X-CSRF-Token": getCsrfToken(),
        },
      },
    );

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Unable to delete education.");
    }

    await loadEducation();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Search
searchInput.addEventListener("input", renderEducation);

// Refresh
refreshButton.addEventListener("click", loadEducation);

// Modal controls
document
  .getElementById("create-education-button")
  .addEventListener("click", openCreateModal);

document
  .getElementById("close-education-modal")
  .addEventListener("click", closeModal);

document
  .getElementById("cancel-education")
  .addEventListener("click", closeModal);

// Form submission
educationForm.addEventListener("submit", saveEducation);

// Table actions
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const educationId = Number(button.dataset.id);

  const education = educationRecords.find(
    (item) => item.id === educationId,
  );

  if (button.dataset.action === "edit" && education) {
    openEditModal(education);
  } else if (button.dataset.action === "delete") {
    deleteEducation(educationId);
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
