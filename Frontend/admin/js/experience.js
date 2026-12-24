import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("experiences-table-body");
const searchInput = document.getElementById("experience-search");
const employmentFilter = document.getElementById("employment-filter");
const statusFilter = document.getElementById("status-filter");
const errorMessage = document.getElementById("experiences-error");
const experiencesCount = document.getElementById("experiences-count");
const refreshButton = document.getElementById("refresh-experiences");
const logoutButton = document.getElementById("logout-button");

const modal = document.getElementById("experience-modal");
const experienceForm = document.getElementById("experience-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("experience-form-error");
const skillsContainer = document.getElementById("experience-skills");
const saveButton = document.getElementById("save-experience");

const currentCheckbox = document.getElementById("experience-current");
const startDateInput = document.getElementById("experience-start-date");
const endDateInput = document.getElementById("experience-end-date");

let experiences = [];
let skills = [];
let editingExperienceId = null;

async function initializePage() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    const [experienceResponse, skillsResponse] = await Promise.all([
      fetch(`${API_BASE_URL}/admin/experiences`, {
        credentials: "include",
      }),
      fetch(`${API_BASE_URL}/admin/skills`, {
        credentials: "include",
      }),
    ]);

    if (experienceResponse.status === 401 || skillsResponse.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!experienceResponse.ok || !skillsResponse.ok) {
      throw new Error("Unable to load experience data.");
    }

    experiences = await experienceResponse.json();
    skills = await skillsResponse.json();

    renderExperiences();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="table-message">
                    Failed to load experience.
                </td>
            </tr>`;
  }
}

function renderSkillOptions(selectedIds = []) {
  skillsContainer.replaceChildren();

  if (skills.length === 0) {
    skillsContainer.textContent = "No skills available.";
    return;
  }

  skills.forEach((skill) => {
    const label = document.createElement("label");
    label.className = "skill-option";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "skill_ids";
    checkbox.value = skill.id;
    checkbox.checked = selectedIds.includes(skill.id);

    const name = document.createElement("span");
    name.textContent = skill.name;

    label.append(checkbox, name);
    skillsContainer.appendChild(label);
  });
}

function getEmploymentLabel(type) {
  const labels = {
    full_time: "Full-time",
    part_time: "Part-time",
    contract: "Contract",
    internship: "Internship",
    freelance: "Freelance",
  };

  return labels[type] || "Not specified";
}

function formatDate(value) {
  if (!value) return "Present";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function renderExperiences() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedEmployment = employmentFilter.value;
  const selectedStatus = statusFilter.value;

  const filteredExperiences = experiences.filter((experience) => {
    const matchesSearch =
      experience.company.toLowerCase().includes(searchTerm) ||
      experience.role_title.toLowerCase().includes(searchTerm);

    const matchesEmployment =
      selectedEmployment === "all" ||
      experience.employment_type === selectedEmployment;

    const matchesStatus =
      selectedStatus === "all" ||
      (selectedStatus === "current" && experience.is_current) ||
      (selectedStatus === "previous" && !experience.is_current);

    return matchesSearch && matchesEmployment && matchesStatus;
  });

  tableBody.replaceChildren();

  if (filteredExperiences.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.className = "table-message";
    cell.textContent = "No matching experience found.";

    row.appendChild(cell);
    tableBody.appendChild(row);
  } else {
    filteredExperiences.forEach((experience) => {
      tableBody.appendChild(createExperienceRow(experience));
    });
  }

  experiencesCount.textContent = `Showing ${filteredExperiences.length} of ${experiences.length} experiences`;
}

function createExperienceRow(experience) {
  const row = document.createElement("tr");

  const roleCell = document.createElement("td");

  const role = document.createElement("span");
  role.className = "project-title";
  role.textContent = experience.role_title;

  const company = document.createElement("small");
  company.className = "project-slug";
  company.textContent = experience.company;

  roleCell.append(role, company);

  const employmentCell = document.createElement("td");
  employmentCell.textContent = getEmploymentLabel(experience.employment_type);

  const durationCell = document.createElement("td");
  durationCell.textContent = `${formatDate(experience.start_date)} – ${formatDate(experience.end_date)}`;

  const statusCell = document.createElement("td");
  const statusBadge = document.createElement("span");

  statusBadge.className = experience.is_current
    ? "project-badge published"
    : "project-badge draft";

  statusBadge.textContent = experience.is_current ? "Current" : "Previous";

  statusCell.appendChild(statusBadge);

  const skillsCell = document.createElement("td");
  skillsCell.textContent =
    experience.skills?.map((skill) => skill.name).join(", ") || "—";

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "project-action-button";
  editButton.dataset.action = "edit";
  editButton.dataset.id = experience.id;
  editButton.textContent = "Edit";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "project-action-button delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = experience.id;
  deleteButton.textContent = "Delete";

  actions.append(editButton, deleteButton);
  actionsCell.appendChild(actions);

  row.append(
    roleCell,
    employmentCell,
    durationCell,
    statusCell,
    skillsCell,
    actionsCell,
  );

  return row;
}

function updateCurrentEmploymentFields() {
  const isCurrent = currentCheckbox.checked;

  endDateInput.disabled = isCurrent;

  if (isCurrent) {
    endDateInput.value = "";
  }
}

function openCreateModal() {
  editingExperienceId = null;

  experienceForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Create Experience";
  saveButton.textContent = "Create Experience";

  renderSkillOptions();
  updateCurrentEmploymentFields();

  modal.hidden = false;
}

function openEditModal(experience) {
  editingExperienceId = experience.id;

  experienceForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Edit Experience";
  saveButton.textContent = "Save Changes";

  document.getElementById("experience-company").value = experience.company;

  document.getElementById("experience-role").value = experience.role_title;

  document.getElementById("experience-type").value =
    experience.employment_type || "";

  document.getElementById("experience-location").value =
    experience.location || "";

  startDateInput.value = experience.start_date;
  endDateInput.value = experience.end_date || "";

  currentCheckbox.checked = experience.is_current;

  document.getElementById("experience-description").value =
    experience.description || "";

  document.getElementById("experience-url").value =
    experience.external_url || "";

  document.getElementById("experience-display-order").value =
    experience.display_order;

  // Experience response contains skill names, not IDs.
  const existingSkillNames = new Set(
    (experience.skills || []).map((skill) => skill.name),
  );

  const selectedSkillIds = skills
    .filter((skill) => existingSkillNames.has(skill.name))
    .map((skill) => skill.id);

  renderSkillOptions(selectedSkillIds);
  updateCurrentEmploymentFields();

  modal.hidden = false;
}

function closeModal() {
  modal.hidden = true;
  experienceForm.reset();
  formError.textContent = "";
  editingExperienceId = null;
  updateCurrentEmploymentFields();
}

function buildExperiencePayload() {
  const isCurrent = currentCheckbox.checked;

  return {
    company: document.getElementById("experience-company").value.trim(),

    role_title: document.getElementById("experience-role").value.trim(),

    employment_type: document.getElementById("experience-type").value || null,

    location:
      document.getElementById("experience-location").value.trim() || null,

    description:
      document.getElementById("experience-description").value.trim() || null,

    start_date: startDateInput.value,

    end_date: isCurrent ? null : endDateInput.value || null,

    is_current: isCurrent,

    external_url:
      document.getElementById("experience-url").value.trim() || null,

    display_order: Number(
      document.getElementById("experience-display-order").value,
    ),

    skill_ids: [
      ...document.querySelectorAll('input[name="skill_ids"]:checked'),
    ].map((input) => Number(input.value)),
  };
}

async function saveExperience(event) {
  event.preventDefault();

  formError.textContent = "";

  const isEditing = editingExperienceId !== null;
  const payload = buildExperiencePayload();

  if (payload.end_date && payload.end_date < payload.start_date) {
    formError.textContent = "End date cannot be earlier than start date.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  const url = isEditing
    ? `${API_BASE_URL}/admin/experiences/${editingExperienceId}`
    : `${API_BASE_URL}/admin/experiences`;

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

      throw new Error(detail || "Unable to save experience.");
    }

    closeModal();
    await loadExperiences();
  } catch (error) {
    console.error(error);
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? "Save Changes" : "Create Experience";
  }
}

async function loadExperiences() {
  errorMessage.textContent = "";

  try {
    const response = await fetch(`${API_BASE_URL}/admin/experiences`, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to refresh experiences.");
    }

    experiences = await response.json();
    renderExperiences();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

async function deleteExperience(experienceId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this experience?",
  );

  if (!confirmed) return;

  errorMessage.textContent = "";

  try {
    const response = await fetch(
      `${API_BASE_URL}/admin/experiences/${experienceId}`,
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
      throw new Error(data.detail || "Unable to delete experience.");
    }

    await loadExperiences();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Search and filters
searchInput.addEventListener("input", renderExperiences);
employmentFilter.addEventListener("change", renderExperiences);
statusFilter.addEventListener("change", renderExperiences);
refreshButton.addEventListener("click", loadExperiences);

// Modal controls
document
  .getElementById("create-experience-button")
  .addEventListener("click", openCreateModal);

document
  .getElementById("close-experience-modal")
  .addEventListener("click", closeModal);

document
  .getElementById("cancel-experience")
  .addEventListener("click", closeModal);

currentCheckbox.addEventListener("change", updateCurrentEmploymentFields);

experienceForm.addEventListener("submit", saveExperience);

// Table actions
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const experienceId = Number(button.dataset.id);

  const experience = experiences.find((item) => item.id === experienceId);

  if (button.dataset.action === "edit" && experience) {
    openEditModal(experience);
  } else if (button.dataset.action === "delete") {
    deleteExperience(experienceId);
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
