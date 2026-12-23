
import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const tableBody = document.getElementById("posts-table-body");
const searchInput = document.getElementById("posts-search");
const errorMessage = document.getElementById("posts-error");
const postsCount = document.getElementById("posts-count");
const refreshButton = document.getElementById("refresh-posts");
const logoutButton = document.getElementById("logout-button");

const sourceFilter = document.getElementById("posts-source-filter");
const statusFilter = document.getElementById("posts-status-filter");

const modal = document.getElementById("post-modal");
const postForm = document.getElementById("post-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("post-form-error");
const saveButton = document.getElementById("save-post");

const titleInput = document.getElementById("post-title");
const slugInput = document.getElementById("post-slug");
const publishedAtInput = document.getElementById("post-published-at");

let posts = [];
let editingPostId = null;
let slugManuallyEdited = false;

// Initialize page
async function initializePage() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    await loadPosts();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load blog posts.");
  }
}

// Render posts
function renderPosts() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedSource = sourceFilter.value;
  const selectedStatus = statusFilter.value;

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchTerm) ||
      post.slug.toLowerCase().includes(searchTerm) ||
      (post.excerpt || "").toLowerCase().includes(searchTerm) ||
      (post.external_id || "").toLowerCase().includes(searchTerm);

    const matchesSource =
      selectedSource === "all" || post.source === selectedSource;

    const matchesStatus =
      selectedStatus === "all" ||
      getPostStatus(post) === selectedStatus;

    return matchesSearch && matchesSource && matchesStatus;
  });

  tableBody.replaceChildren();

  if (filteredPosts.length === 0) {
    showTableMessage("No matching blog posts found.");
  } else {
    filteredPosts.forEach((post) => {
      tableBody.appendChild(createPostRow(post));
    });
  }

  postsCount.textContent =
    `Showing ${filteredPosts.length} of ${posts.length} blog posts`;
}

// Create table row
function createPostRow(post) {
  const row = document.createElement("tr");

  const titleCell = document.createElement("td");

  const title = document.createElement("span");
  title.className = "project-title";
  title.textContent = post.title;

  const slug = document.createElement("small");
  slug.className = "project-slug";
  slug.textContent = `/${post.slug}`;

  titleCell.append(title, slug);

  const sourceCell = document.createElement("td");
  sourceCell.textContent = formatSource(post.source);

  const dateCell = document.createElement("td");
  dateCell.textContent = formatDate(post.published_at);

  const statusCell = document.createElement("td");

  const status = document.createElement("span");
  status.className = "project-badge";
  status.textContent = formatStatus(getPostStatus(post));

  statusCell.appendChild(status);

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "project-action-button";
  editButton.dataset.action = "edit";
  editButton.dataset.id = post.id;
  editButton.textContent = "Edit";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "project-action-button delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = post.id;
  deleteButton.textContent = "Delete";

  actions.append(editButton, deleteButton);
  actionsCell.appendChild(actions);

  row.append(titleCell, sourceCell, dateCell, statusCell, actionsCell);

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

// Format source
function formatSource(source) {
  const sources = {
    portfolio: "Portfolio",
    devto: "Dev.to",
    medium: "Medium",
    linkedin: "LinkedIn",
  };

  return sources[source] || source;
}

// Format publication status
function getPostStatus(post) {
  if (!post.published_at) return "draft";

  const publishedDate = new Date(post.published_at);

  if (publishedDate > new Date()) return "scheduled";

  return "published";
}

function formatStatus(status) {
  const statuses = {
    published: "Published",
    scheduled: "Scheduled",
    draft: "Draft",
  };

  return statuses[status] || status;
}

// Format date
function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Convert datetime to local input format
function formatDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );

  return localDate.toISOString().slice(0, 16);
}

// Generate slug
function generateSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Open create modal
function openCreateModal() {
  editingPostId = null;
  slugManuallyEdited = false;

  postForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Create Blog Post";
  saveButton.textContent = "Create Post";

  document.getElementById("post-source").value = "portfolio";

  modal.hidden = false;
}

// Open edit modal
function openEditModal(post) {
  editingPostId = post.id;

  postForm.reset();
  formError.textContent = "";

  modalTitle.textContent = "Edit Blog Post";
  saveButton.textContent = "Save Changes";

  document.getElementById("post-source").value = post.source;
  document.getElementById("post-external-id").value =
    post.external_id || "";

  titleInput.value = post.title;
  slugInput.value = post.slug;

  document.getElementById("post-excerpt").value =
    post.excerpt || "";

  document.getElementById("post-content").value =
    post.content || "";

  document.getElementById("post-cover-image").value =
    post.cover_image_url || "";

  document.getElementById("post-external-url").value =
    post.external_url || "";

  publishedAtInput.value = formatDateTimeLocal(post.published_at);

  slugManuallyEdited = true;

  modal.hidden = false;
}

// Close modal
function closeModal() {
  modal.hidden = true;
  postForm.reset();
  formError.textContent = "";
  editingPostId = null;
  slugManuallyEdited = false;
}

// Build request payload
function buildPostPayload() {
  const publishedAt = publishedAtInput.value;

  return {
    source: document.getElementById("post-source").value,

    external_id:
      document.getElementById("post-external-id").value.trim() || null,

    external_url:
      document.getElementById("post-external-url").value.trim() || null,

    title: titleInput.value.trim(),
    slug: slugInput.value.trim(),

    excerpt:
      document.getElementById("post-excerpt").value.trim() || null,

    content:
      document.getElementById("post-content").value.trim() || null,

    cover_image_url:
      document.getElementById("post-cover-image").value.trim() || null,

    published_at: publishedAt
      ? new Date(publishedAt).toISOString()
      : null,
  };
}

// Create or update post
async function savePost(event) {
  event.preventDefault();

  formError.textContent = "";

  const isEditing = editingPostId !== null;
  const payload = buildPostPayload();

  if (!payload.title || !payload.slug) {
    formError.textContent = "Title and slug are required.";
    return;
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload.slug)) {
    formError.textContent =
      "Slug must contain lowercase letters, numbers and hyphens only.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  const url = isEditing
    ? `${API_BASE_URL}/admin/posts/${editingPostId}`
    : `${API_BASE_URL}/admin/posts`;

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

      throw new Error(detail || "Unable to save blog post.");
    }

    closeModal();
    await loadPosts();
  } catch (error) {
    console.error(error);
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = isEditing ? "Save Changes" : "Create Post";
  }
}

// Load blog posts
async function loadPosts() {
  errorMessage.textContent = "";

  try {
    const response = await fetch(`${API_BASE_URL}/admin/posts`, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load blog posts.");
    }

    posts = await response.json();
    renderPosts();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load blog posts.");
  }
}

// Delete post
async function deletePost(postId) {
  const post = posts.find((item) => item.id === postId);

  if (!post) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${post.title}"?`,
  );

  if (!confirmed) return;

  errorMessage.textContent = "";

  try {
    const response = await fetch(
      `${API_BASE_URL}/admin/posts/${postId}`,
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
      throw new Error(data.detail || "Unable to delete blog post.");
    }

    await loadPosts();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Automatically generate slug from title
titleInput.addEventListener("input", () => {
  if (!slugManuallyEdited && editingPostId === null) {
    slugInput.value = generateSlug(titleInput.value);
  }
});

slugInput.addEventListener("input", () => {
  slugManuallyEdited = true;
});

// Search
searchInput.addEventListener("input", renderPosts);

// Filters
sourceFilter.addEventListener("change", renderPosts);
statusFilter.addEventListener("change", renderPosts);

// Refresh
refreshButton.addEventListener("click", loadPosts);

// Modal controls
document
  .getElementById("create-post-button")
  .addEventListener("click", openCreateModal);

document
  .getElementById("close-post-modal")
  .addEventListener("click", closeModal);

document
  .getElementById("cancel-post")
  .addEventListener("click", closeModal);

// Form submission
postForm.addEventListener("submit", savePost);

// Table actions
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const postId = Number(button.dataset.id);

  const post = posts.find((item) => item.id === postId);

  if (button.dataset.action === "edit" && post) {
    openEditModal(post);
  } else if (button.dataset.action === "delete") {
    deletePost(postId);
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
