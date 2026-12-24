
import { API_BASE_URL } from "./config.js";
import { getCurrentAdmin, getCsrfToken, logout } from "./auth.js";

const API_URL = `${API_BASE_URL}/admin/contact-messages`;

const tableBody = document.getElementById("messages-table-body");
const searchInput = document.getElementById("messages-search");
const errorMessage = document.getElementById("messages-error");
const messagesCount = document.getElementById("messages-count");
const refreshButton = document.getElementById("refresh-messages");
const logoutButton = document.getElementById("logout-button");
const statusFilter = document.getElementById("messages-status-filter");

const modal = document.getElementById("message-modal");
const modalError = document.getElementById("message-modal-error");
const closeModalButton = document.getElementById("close-message-modal");
const toggleReadButton = document.getElementById("toggle-read-status");
const deleteMessageButton = document.getElementById("delete-message");

let messages = [];
let selectedMessage = null;

// Initialize page
async function initializePage() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    document.getElementById("admin-email").textContent = admin.email;

    await loadMessages();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load messages.");
  }
}

// Render messages
function renderMessages() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;

  const filteredMessages = messages.filter((message) => {
    const matchesSearch =
      message.visitor_name.toLowerCase().includes(searchTerm) ||
      message.email.toLowerCase().includes(searchTerm) ||
      (message.subject || "").toLowerCase().includes(searchTerm) ||
      message.message.toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "all" ||
      (selectedStatus === "read" && message.is_read) ||
      (selectedStatus === "unread" && !message.is_read);

    return matchesSearch && matchesStatus;
  });

  tableBody.replaceChildren();

  if (filteredMessages.length === 0) {
    showTableMessage("No matching messages found.");
  } else {
    filteredMessages.forEach((message) => {
      tableBody.appendChild(createMessageRow(message));
    });
  }

  messagesCount.textContent =
    `Showing ${filteredMessages.length} of ${messages.length} messages`;
}

// Create message table row
function createMessageRow(message) {
  const row = document.createElement("tr");

  const senderCell = document.createElement("td");

  const senderName = document.createElement("span");
  senderName.className = "project-title";
  senderName.textContent = message.visitor_name;

  const senderEmail = document.createElement("small");
  senderEmail.className = "project-slug";
  senderEmail.textContent = message.email;

  senderCell.append(senderName, senderEmail);

  const subjectCell = document.createElement("td");
  subjectCell.textContent = message.subject || "No subject";

  const dateCell = document.createElement("td");
  dateCell.textContent = formatDate(message.created_at);

  const statusCell = document.createElement("td");

  const status = document.createElement("span");
  status.className = "project-badge";
  status.textContent = message.is_read ? "Read" : "Unread";

  statusCell.appendChild(status);

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "project-actions";

  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.className = "project-action-button";
  viewButton.dataset.action = "view";
  viewButton.dataset.id = message.id;
  viewButton.textContent = "View";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "project-action-button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = message.id;
  toggleButton.textContent = message.is_read ? "Unread" : "Read";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "project-action-button delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = message.id;
  deleteButton.textContent = "Delete";

  actions.append(viewButton, toggleButton, deleteButton);
  actionsCell.appendChild(actions);

  row.append(
    senderCell,
    subjectCell,
    dateCell,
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

// Format date
function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Open message details
async function openMessageModal(messageId) {
  modalError.textContent = "";

  try {
    const response = await fetch(`${API_URL}/${messageId}`, {
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load message details.");
    }

    selectedMessage = await response.json();

    document.getElementById("message-sender").textContent =
      selectedMessage.visitor_name;

    const emailElement = document.getElementById("message-email");
    emailElement.replaceChildren();

    const emailLink = document.createElement("a");
    emailLink.href = `mailto:${selectedMessage.email}`;
    emailLink.textContent = selectedMessage.email;

    emailElement.appendChild(emailLink);

    document.getElementById("message-subject").textContent =
      selectedMessage.subject || "No subject";

    document.getElementById("message-date").textContent =
      formatDate(selectedMessage.created_at);

    document.getElementById("message-content").textContent =
      selectedMessage.message;

    document.getElementById("message-modal-title").textContent =
      selectedMessage.subject || "Message Details";

    updateReadButton();

    modal.hidden = false;
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Update read-status button
function updateReadButton() {
  if (!selectedMessage) return;

  toggleReadButton.textContent = selectedMessage.is_read
    ? "Mark as Unread"
    : "Mark as Read";
}

// Close modal
function closeModal() {
  modal.hidden = true;
  modalError.textContent = "";
  selectedMessage = null;
}

// Update message read status
async function updateReadStatus(messageId, isRead) {
  try {
    const response = await fetch(
      `${API_URL}/${messageId}/read-status`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": getCsrfToken(),
        },
        body: JSON.stringify({
          is_read: isRead,
        }),
      },
    );

    if (response.status === 401) {
      window.location.replace("./login.html");
      return null;
    }

    const data = await response.json();

    if (!response.ok) {
      const detail = Array.isArray(data?.detail)
        ? data.detail.map((item) => item.msg).join(", ")
        : data?.detail;

      throw new Error(detail || "Unable to update message status.");
    }

    const index = messages.findIndex(
      (message) => message.id === messageId,
    );

    if (index !== -1) {
      messages[index] = data;
    }

    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

// Toggle read/unread from table
async function toggleMessageStatus(message) {
  errorMessage.textContent = "";

  try {
    await updateReadStatus(message.id, !message.is_read);
    await loadMessages();
  } catch (error) {
    errorMessage.textContent = error.message;
  }
}

// Toggle read/unread from modal
async function toggleSelectedMessageStatus() {
  if (!selectedMessage) return;

  toggleReadButton.disabled = true;
  modalError.textContent = "";

  try {
    const updatedMessage = await updateReadStatus(
      selectedMessage.id,
      !selectedMessage.is_read,
    );

    if (!updatedMessage) return;

    selectedMessage = updatedMessage;
    updateReadButton();

    renderMessages();
  } catch (error) {
    modalError.textContent = error.message;
  } finally {
    toggleReadButton.disabled = false;
  }
}

// Delete message
async function deleteMessage(messageId) {
  const message = messages.find(
    (item) => item.id === messageId,
  );

  if (!message) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete the message from ${message.visitor_name}?`,
  );

  if (!confirmed) return;

  errorMessage.textContent = "";

  try {
    const response = await fetch(`${API_URL}/${messageId}`, {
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
      throw new Error(data.detail || "Unable to delete message.");
    }

    if (selectedMessage?.id === messageId) {
      closeModal();
    }

    await loadMessages();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
  }
}

// Delete selected message from modal
async function deleteSelectedMessage() {
  if (!selectedMessage) return;

  await deleteMessage(selectedMessage.id);
}

// Load messages
async function loadMessages() {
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
      throw new Error("Unable to load contact messages.");
    }

    messages = await response.json();
    renderMessages();
  } catch (error) {
    console.error(error);
    errorMessage.textContent = error.message;
    showTableMessage("Failed to load messages.");
  }
}

// Search
searchInput.addEventListener("input", renderMessages);

// Filter
statusFilter.addEventListener("change", renderMessages);

// Refresh
refreshButton.addEventListener("click", loadMessages);

// Table actions
tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const messageId = Number(button.dataset.id);

  const message = messages.find(
    (item) => item.id === messageId,
  );

  if (!message) return;

  if (button.dataset.action === "view") {
    await openMessageModal(messageId);
  } else if (button.dataset.action === "toggle") {
    await toggleMessageStatus(message);
  } else if (button.dataset.action === "delete") {
    await deleteMessage(messageId);
  }
});

// Modal controls
closeModalButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

toggleReadButton.addEventListener(
  "click",
  toggleSelectedMessageStatus,
);

deleteMessageButton.addEventListener(
  "click",
  deleteSelectedMessage,
);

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
