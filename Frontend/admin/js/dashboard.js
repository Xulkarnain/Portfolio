import { API_BASE_URL } from "./config.js";

const dashboardError = document.getElementById("dashboard-error");

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value ?? 0;
    }
}

function renderMessages(messages = []) {
    const container = document.getElementById("recent-messages");

    if (!messages.length) {
        container.innerHTML = '<p class="muted">No messages yet.</p>';
        return;
    }

    container.replaceChildren();

    messages.forEach((message) => {
        const item = document.createElement("div");
        item.className = "activity-item";

        const title = document.createElement("strong");
        title.textContent = message.subject || message.visitor_name || "New message";

        const detail = document.createElement("p");
        detail.textContent = message.visitor_name || message.email || "";

        const date = document.createElement("small");
        date.textContent = message.created_at
            ? new Date(message.created_at).toLocaleString()
            : "";

        item.append(title, detail, date);
        container.appendChild(item);
    });
}

function renderPosts(posts = []) {
    const container = document.getElementById("recent-posts");

    if (!posts.length) {
        container.innerHTML = '<p class="muted">No blog posts yet.</p>';
        return;
    }

    container.replaceChildren();

    posts.forEach((post) => {
        const item = document.createElement("div");
        item.className = "activity-item";

        const title = document.createElement("strong");
        title.textContent = post.title || "Untitled post";

        const detail = document.createElement("p");
        detail.textContent = post.slug || "Blog post";

        const date = document.createElement("small");
        date.textContent = post.published_at
            ? new Date(post.published_at).toLocaleDateString()
            : "Not published";

        item.append(title, detail, date);
        container.appendChild(item);
    });
}

export async function loadDashboard() {
    dashboardError.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/admin/dashboard/overview`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        if (response.status === 401) {
            window.location.replace("./login.html");
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load dashboard");
        }

        setText("total-projects", data.total_projects);
        setText("published-projects", data.published_projects);

        setText("total-skills", data.total_skills);
        setText("total-experiences", data.total_experiences);
        setText("total-education", data.total_education);
        setText("total-certifications", data.total_certifications);

        setText("total-posts", data.total_posts);
        setText("published-posts", data.published_posts);

        setText("total-messages", data.total_messages);
        setText("unread-messages", data.unread_messages);

        renderMessages(data.recent_messages);
        renderPosts(data.recent_posts);

    } catch (error) {
        console.error("Dashboard error:", error);
        dashboardError.textContent = error.message;
    }
}

document.getElementById("refresh-dashboard")
    .addEventListener("click", loadDashboard);