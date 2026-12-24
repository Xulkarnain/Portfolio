
/* =========================================
   BLOG DETAIL PAGE
========================================= */

const BlogDetail = {
  apiBaseUrl: "https://portfolio-43fm.onrender.com/api/v1",

  async init() {
    // Only run on the article detail page.
    const articleElement = document.getElementById("blog-article");

    if (!articleElement) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");

    if (!slug) {
      this.showError("No article slug was provided.");
      return;
    }

    await this.loadArticle(slug);
  },

  async loadArticle(slug) {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/blog/${encodeURIComponent(slug)}`
      );

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "This article does not exist."
            : "Unable to load the article."
        );
      }

      const article = await response.json();

      this.renderArticle(article);

    } catch (error) {
      console.error("Blog article error:", error);
      this.showError(error.message);
    }
  },

  renderArticle(article) {
    document.title = `${article.title} | Zulkarnain`;

    // Category
    document.getElementById("article-category").textContent =
      article.source || "Article";

    // Title
    document.getElementById("article-title").textContent =
      article.title || "Untitled Article";

    // Publication date
    const meta = document.getElementById("article-meta");

    if (article.published_at) {
      const date = new Date(article.published_at);

      meta.textContent = Number.isNaN(date.getTime())
        ? ""
        : `Published ${date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}`;
    } else {
      meta.textContent = "";
    }

    // Summary
    const summary = article.excerpt || article.summary || "";

    const summaryCard = document.getElementById(
      "article-summary-card"
    );

    const summaryText = document.getElementById("article-summary");

    if (summary.trim()) {
      summaryText.textContent = summary;
      summaryCard.hidden = false;
    } else {
      summaryCard.hidden = true;
    }

    // Highlighted external article link
    const externalLink = document.getElementById(
      "external-article-link"
    );

    if (article.external_url) {
      externalLink.href = article.external_url;
      externalLink.hidden = false;
    } else {
      externalLink.hidden = true;
      externalLink.removeAttribute("href");
    }

    // Cover image
    const cover = document.getElementById("article-cover");

    if (article.cover_image_url) {
      cover.src = article.cover_image_url;
      cover.alt = article.title || "Article cover";
      cover.hidden = false;

      cover.onerror = () => {
        cover.hidden = true;
      };
    } else {
      cover.removeAttribute("src");
      cover.hidden = true;
    }

    // Article content
    const content = document.getElementById("article-content");

    content.textContent = article.content || "";

    if (!article.content && !article.external_url) {
      content.textContent = "No article content is available.";
    }
  },

  showError(message) {
    const article = document.getElementById("blog-article");
    const errorContainer = document.getElementById("article-error");
    const errorMessage = document.getElementById("error-message");

    article.hidden = true;
    errorContainer.hidden = false;
    errorMessage.textContent = message;
  },
};


// Initialize only when the detail-page elements exist.
document.addEventListener("DOMContentLoaded", () => {
  BlogDetail.init();
});
