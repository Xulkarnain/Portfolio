import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("projects-table-body");
const searchInput = document.getElementById("project-search");
const filterSelect = document.getElementById("project-filter");
const errorMessage = document.getElementById("projects-error");
const projectsCount = document.getElementById("projects-count");
const refreshButton = document.getElementById("refresh-projects");
const logoutButton = document.getElementById("logout-button");

const modal = document.getElementById("project-modal");
const projectForm = document.getElementById("project-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("project-form-error");
const skillsContainer = document.getElementById("project-skills");
const saveButton = document.getElementById("save-project");

let projects = [];
let skills = [];
let editingProjectId = null;
let slugManuallyEdited = false;

async function initializePage() {
    const admin = await getCurrentAdmin();

    if (!admin) {
        window.location.replace("./login.html");
        return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    await Promise.all([
        loadSkills(),
        loadProjects()
    ]);
}

async function loadSkills() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/skills`, {
            credentials: "include",
        });

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load skills.");
        }

        skills = await response.json();
        renderSkillOptions();

    } catch (error) {
        console.error(error);
        skillsContainer.textContent = error.message;
    }
}

function renderSkillOptions(selectedIds = []) {
    skillsContainer.replaceChildren();

    if (skills.length === 0) {
        skillsContainer.textContent = "No skills available.";
        return;
    }

    skills.forEach(skill => {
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

async function loadProjects() {
    errorMessage.textContent = "";

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="table-message">Loading projects...</td>
        </tr>
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/admin/projects`, {
            credentials: "include",
        });

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        projects = await response.json();
        renderProjects();

    } catch (error) {
        console.error(error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="table-message">
                    Failed to load projects.
                </td>
            </tr>
        `;

        errorMessage.textContent = error.message;
        projectsCount.textContent = "Unable to retrieve project count.";
    }
}

function renderProjects() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const filter = filterSelect.value;

    const filteredProjects = projects.filter(project => {
        const matchesSearch =
            project.title.toLowerCase().includes(searchTerm) ||
            project.slug.toLowerCase().includes(searchTerm);

        let matchesFilter = true;

        if (filter === "published") {
            matchesFilter = project.is_published;
        } else if (filter === "draft") {
            matchesFilter = !project.is_published;
        } else if (filter === "featured") {
            matchesFilter = project.is_featured;
        }

        return matchesSearch && matchesFilter;
    });

    tableBody.replaceChildren();

    if (filteredProjects.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "table-message";
        cell.textContent = "No matching projects found.";

        row.appendChild(cell);
        tableBody.appendChild(row);
    } else {
        filteredProjects.forEach(project => {
            tableBody.appendChild(createProjectRow(project));
        });
    }

    projectsCount.textContent =
        `Showing ${filteredProjects.length} of ${projects.length} projects`;
}

function createProjectRow(project) {
    const row = document.createElement("tr");

    const titleCell = document.createElement("td");
    const title = document.createElement("span");
    const slug = document.createElement("small");

    title.className = "project-title";
    title.textContent = project.title;

    slug.className = "project-slug";
    slug.textContent = project.slug;

    titleCell.append(title, slug);

    const categoryCell = document.createElement("td");
    categoryCell.className = "project-categories";
    categoryCell.textContent = project.categories?.join(", ") || "—";

    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");

    statusBadge.className = project.is_published
        ? "project-badge published"
        : "project-badge draft";

    statusBadge.textContent = project.is_published ? "Published" : "Draft";
    statusCell.appendChild(statusBadge);

    const featuredCell = document.createElement("td");
    featuredCell.textContent = project.is_featured ? "Yes" : "No";

    const orderCell = document.createElement("td");
    orderCell.textContent = project.display_order;

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "project-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "project-action-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = project.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "project-action-button delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = project.id;
    deleteButton.textContent = "Delete";

    actions.append(editButton, deleteButton);
    actionsCell.appendChild(actions);

    row.append(
        titleCell,
        categoryCell,
        statusCell,
        featuredCell,
        orderCell,
        actionsCell
    );

    return row;
}

function openCreateModal() {
    editingProjectId = null;
    slugManuallyEdited = false;

    projectForm.reset();
    formError.textContent = "";

    modalTitle.textContent = "Create Project";
    saveButton.textContent = "Create Project";

    renderSkillOptions();
    modal.hidden = false;
}

function openEditModal(project) {
    editingProjectId = project.id;
    slugManuallyEdited = true;

    projectForm.reset();
    formError.textContent = "";

    modalTitle.textContent = "Edit Project";
    saveButton.textContent = "Save Changes";

    document.getElementById("project-title").value = project.title;
    document.getElementById("project-slug").value = project.slug;

    document.getElementById("project-short-description").value =
        project.short_description;

    document.getElementById("project-detailed-description").value =
        project.detailed_description || "";

    document.getElementById("project-github").value =
        project.github_url || "";

    document.getElementById("project-live").value =
        project.live_url || "";

    document.getElementById("project-featured").checked =
        project.is_featured;

    document.getElementById("project-published").checked =
        project.is_published;

    document.getElementById("project-display-order").value =
        project.display_order;

    document.querySelectorAll('input[name="categories"]').forEach(input => {
        input.checked = project.categories?.includes(input.value) || false;
    });

    const existingSkillNames = new Set(
        (project.skills || []).map(skill => skill.name)
    );

    const selectedSkillIds = skills
        .filter(skill => existingSkillNames.has(skill.name))
        .map(skill => skill.id);

    renderSkillOptions(selectedSkillIds);

    modal.hidden = false;
}

function closeModal() {
    modal.hidden = true;
    projectForm.reset();
    formError.textContent = "";
    editingProjectId = null;
}

function buildProjectPayload() {
    return {
        title: document.getElementById("project-title").value.trim(),
        slug: document.getElementById("project-slug").value.trim(),

        short_description:
            document.getElementById("project-short-description").value.trim(),

        detailed_description:
            document.getElementById("project-detailed-description").value.trim() || null,

        github_url:
            document.getElementById("project-github").value.trim() || null,

        live_url:
            document.getElementById("project-live").value.trim() || null,

        is_featured:
            document.getElementById("project-featured").checked,

        is_published:
            document.getElementById("project-published").checked,

        display_order:
            Number(document.getElementById("project-display-order").value),

        categories: [
            ...document.querySelectorAll('input[name="categories"]:checked')
        ].map(input => input.value),

        skill_ids: [
            ...document.querySelectorAll('input[name="skill_ids"]:checked')
        ].map(input => Number(input.value)),
    };
}

async function saveProject(event) {
    event.preventDefault();

    formError.textContent = "";
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    const isEditing = editingProjectId !== null;

    const url = isEditing
        ? `${API_BASE_URL}/admin/projects/${editingProjectId}`
        : `${API_BASE_URL}/admin/projects`;

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": getCsrfToken(),
            },
            body: JSON.stringify(buildProjectPayload()),
        });

        const data = response.status === 204
            ? null
            : await response.json();

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(
                data?.detail || "Unable to save project."
            );
        }

        closeModal();
        await loadProjects();

    } catch (error) {
        console.error(error);
        formError.textContent =
            typeof error.message === "string"
                ? error.message
                : "Something went wrong.";
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = editingProjectId === null
            ? "Create Project"
            : "Save Changes";
    }
}

async function deleteProject(projectId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this project? This action cannot be undone."
    );

    if (!confirmed) return;

    errorMessage.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/admin/projects/${projectId}`,
            {
                method: "DELETE",
                credentials: "include",
                headers: {
                    "X-CSRF-Token": getCsrfToken(),
                },
            }
        );

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || "Unable to delete project.");
        }

        await loadProjects();

    } catch (error) {
        console.error(error);
        errorMessage.textContent = error.message;
    }
}

// Search and filters
searchInput.addEventListener("input", renderProjects);
filterSelect.addEventListener("change", renderProjects);
refreshButton.addEventListener("click", loadProjects);

// Modal controls
document.getElementById("create-project-button")
    .addEventListener("click", openCreateModal);

document.getElementById("close-project-modal")
    .addEventListener("click", closeModal);

document.getElementById("cancel-project")
    .addEventListener("click", closeModal);

projectForm.addEventListener("submit", saveProject);

// Auto-generate slug from title
document.getElementById("project-title").addEventListener("input", event => {
    if (slugManuallyEdited) return;

    document.getElementById("project-slug").value =
        event.target.value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
});

document.getElementById("project-slug").addEventListener("input", () => {
    slugManuallyEdited = true;
});

// Project edit/delete actions
tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const projectId = Number(button.dataset.id);
    const action = button.dataset.action;

    const project = projects.find(item => item.id === projectId);

    if (action === "edit" && project) {
        openEditModal(project);
    } else if (action === "delete") {
        deleteProject(projectId);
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