
import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("skills-table-body");
const searchInput = document.getElementById("skill-search");
const categoryFilter = document.getElementById("category-filter");
const proficiencyFilter = document.getElementById("proficiency-filter");
const errorMessage = document.getElementById("skills-error");
const skillsCount = document.getElementById("skills-count");
const refreshButton = document.getElementById("refresh-skills");
const logoutButton = document.getElementById("logout-button");

const modal = document.getElementById("skill-modal");
const skillForm = document.getElementById("skill-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("skill-form-error");
const categorySelect = document.getElementById("skill-category");
const saveButton = document.getElementById("save-skill");

let skills = [];
let categories = [];
let editingSkillId = null;

async function initializePage() {
    try {
        const admin = await getCurrentAdmin();

        if (!admin) {
            window.location.replace("./login.html");
            return;
        }

        document.getElementById("admin-email").textContent = admin.email;

        const [categoryResponse, skillResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/admin/skills/categories`, {
                credentials: "include",
            }),
            fetch(`${API_BASE_URL}/admin/skills`, {
                credentials: "include",
            }),
        ]);

        if (categoryResponse.status === 401 || skillResponse.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!categoryResponse.ok || !skillResponse.ok) {
            throw new Error("Unable to load skills data.");
        }

        categories = await categoryResponse.json();
        skills = await skillResponse.json();

        renderCategoryOptions();
        renderSkills();
    } catch (error) {
        console.error(error);
        errorMessage.textContent = error.message;
        tableBody.innerHTML = `
            <tr><td colspan="5" class="table-message">
                Failed to load skills.
            </td></tr>`;
    }
}

function renderCategoryOptions() {
    categoryFilter.innerHTML = '<option value="all">All categories</option>';
    categorySelect.innerHTML = '<option value="">Select category</option>';

    categories.forEach(category => {
        const filterOption = document.createElement("option");
        filterOption.value = category.id;
        filterOption.textContent = category.name;
        categoryFilter.appendChild(filterOption);

        const formOption = document.createElement("option");
        formOption.value = category.id;
        formOption.textContent = category.name;
        categorySelect.appendChild(formOption);
    });
}

function getCategoryName(categoryId) {
    return categories.find(category => category.id === categoryId)?.name || "Unknown";
}

function renderSkills() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedProficiency = proficiencyFilter.value;

    const filteredSkills = skills.filter(skill => {
        const matchesSearch = skill.name.toLowerCase().includes(searchTerm);
        const matchesCategory =
            selectedCategory === "all" ||
            skill.skill_category_id === Number(selectedCategory);
        const matchesProficiency =
            selectedProficiency === "all" ||
            skill.proficiency_level === selectedProficiency;

        return matchesSearch && matchesCategory && matchesProficiency;
    });

    tableBody.replaceChildren();

    if (filteredSkills.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "table-message";
        cell.textContent = "No matching skills found.";
        row.appendChild(cell);
        tableBody.appendChild(row);
    } else {
        filteredSkills.forEach(skill => {
            tableBody.appendChild(createSkillRow(skill));
        });
    }

    skillsCount.textContent =
        `Showing ${filteredSkills.length} of ${skills.length} skills`;
}

function createSkillRow(skill) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const name = document.createElement("span");
    name.className = "project-title";
    name.textContent = skill.name;
    nameCell.appendChild(name);

    const categoryCell = document.createElement("td");
    categoryCell.textContent = getCategoryName(skill.skill_category_id);

    const proficiencyCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `project-badge ${skill.proficiency_level}`;
    badge.textContent =
        skill.proficiency_level.charAt(0).toUpperCase() +
        skill.proficiency_level.slice(1);
    proficiencyCell.appendChild(badge);

    const orderCell = document.createElement("td");
    orderCell.textContent = skill.display_order;

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "project-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "project-action-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = skill.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "project-action-button delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = skill.id;
    deleteButton.textContent = "Delete";

    actions.append(editButton, deleteButton);
    actionsCell.appendChild(actions);

    row.append(
        nameCell,
        categoryCell,
        proficiencyCell,
        orderCell,
        actionsCell
    );

    return row;
}

function openCreateModal() {
    editingSkillId = null;
    skillForm.reset();
    formError.textContent = "";
    modalTitle.textContent = "Create Skill";
    saveButton.textContent = "Create Skill";
    modal.hidden = false;
}

function openEditModal(skill) {
    editingSkillId = skill.id;
    skillForm.reset();
    formError.textContent = "";

    modalTitle.textContent = "Edit Skill";
    saveButton.textContent = "Save Changes";

    document.getElementById("skill-name").value = skill.name;
    categorySelect.value = skill.skill_category_id;
    document.getElementById("skill-proficiency").value = skill.proficiency_level;
    document.getElementById("skill-display-order").value = skill.display_order;

    modal.hidden = false;
}

function closeModal() {
    modal.hidden = true;
    skillForm.reset();
    formError.textContent = "";
    editingSkillId = null;
}

function buildSkillPayload() {
    return {
        name: document.getElementById("skill-name").value.trim(),
        skill_category_id: Number(categorySelect.value),
        proficiency_level: document.getElementById("skill-proficiency").value,
        display_order: Number(
            document.getElementById("skill-display-order").value
        ),
    };
}

async function saveSkill(event) {
    event.preventDefault();

    formError.textContent = "";
    saveButton.disabled = true;

    const isEditing = editingSkillId !== null;
    saveButton.textContent = "Saving...";

    const url = isEditing
        ? `${API_BASE_URL}/admin/skills/${editingSkillId}`
        : `${API_BASE_URL}/admin/skills`;

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": getCsrfToken(),
            },
            body: JSON.stringify(buildSkillPayload()),
        });

        const data = response.status === 204 ? null : await response.json();

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) {
            const detail = Array.isArray(data?.detail)
                ? data.detail.map(item => item.msg).join(", ")
                : data?.detail;

            throw new Error(detail || "Unable to save skill.");
        }

        closeModal();
        await loadSkills();
    } catch (error) {
        console.error(error);
        formError.textContent = error.message;
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = isEditing ? "Save Changes" : "Create Skill";
    }
}

async function loadSkills() {
    errorMessage.textContent = "";

    try {
        const response = await fetch(`${API_BASE_URL}/admin/skills`, {
            credentials: "include",
        });

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) throw new Error("Unable to refresh skills.");

        skills = await response.json();
        renderSkills();
    } catch (error) {
        console.error(error);
        errorMessage.textContent = error.message;
    }
}

async function deleteSkill(skillId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    errorMessage.textContent = "";

    try {
        const response = await fetch(`${API_BASE_URL}/admin/skills/${skillId}`, {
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
            throw new Error(data.detail || "Unable to delete skill.");
        }

        await loadSkills();
    } catch (error) {
        console.error(error);
        errorMessage.textContent = error.message;
    }
}

// Search and filters
searchInput.addEventListener("input", renderSkills);
categoryFilter.addEventListener("change", renderSkills);
proficiencyFilter.addEventListener("change", renderSkills);
refreshButton.addEventListener("click", loadSkills);

// Modal controls
document.getElementById("create-skill-button")
    .addEventListener("click", openCreateModal);

document.getElementById("close-skill-modal")
    .addEventListener("click", closeModal);

document.getElementById("cancel-skill")
    .addEventListener("click", closeModal);

skillForm.addEventListener("submit", saveSkill);

// Table actions
tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const skillId = Number(button.dataset.id);
    const skill = skills.find(item => item.id === skillId);

    if (button.dataset.action === "edit" && skill) {
        openEditModal(skill);
    } else if (button.dataset.action === "delete") {
        deleteSkill(skillId);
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
