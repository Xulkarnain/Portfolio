# Full-Stack Developer Portfolio

A production-oriented, full-stack personal portfolio built with **HTML, CSS, JavaScript, FastAPI, and PostgreSQL**.

This project goes beyond a traditional static portfolio. It includes a custom backend, relational database, secure admin dashboard, content management system, analytics, and REST APIs.

The idea is simple: build a portfolio that developers can own, customize, deploy, and maintain for years without depending on a website builder or paying for a proprietary CMS.

**Build your portfolio once. Own your platform. Update it whenever you want.**

---

## Overview

A personal portfolio should be more than a collection of project cards and social links. It should be a platform where developers can present their work, manage their professional information, publish articles, and communicate with visitors.

This project provides a reusable foundation for that.

Instead of manually editing HTML every time something changes, you can manage your portfolio content through a dedicated admin dashboard.

### Key Features

- **Dynamic Portfolio:** Projects, skills, experience, education, certifications, and blog posts are served through REST APIs.
- **Admin Dashboard:** Manage portfolio content without modifying frontend code.
- **Project Management:** Create, update, publish, and organize projects.
- **Skills Management:** Organize technical skills into categories.
- **Experience Management:** Maintain professional experience and career history.
- **Education Management:** Manage academic qualifications.
- **Certification Management:** Showcase professional certifications.
- **Blog CMS:** Write, publish, and manage technical articles.
- **Contact System:** Receive and manage messages from visitors.
- **Analytics:** Track page views, unique visitors, popular pages, and recent visitor activity.
- **Authentication:** Secure admin authentication using JWT.
- **Security:** HTTP-only cookies, password hashing, CSRF protection, and Origin validation.
- **Database Migrations:** Version-controlled schema management using Alembic.
- **Production Deployment:** Frontend hosting through Vercel and a PostgreSQL database hosted on Neon.

---
-- **Admin Access Login Page
<img width="1908" height="873" alt="image" src="https://github.com/user-attachments/assets/b07f1c4c-f297-478d-ac2b-2b56537fc625" />

--** Dynamically upload all your new materials 
<img width="1908" height="878" alt="image" src="https://github.com/user-attachments/assets/b8858924-1181-402d-b3b1-fb2a4e439a48" />
<img width="1908" height="842" alt="image" src="https://github.com/user-attachments/assets/50f824b9-67b0-44f3-85a2-792447157e88" />



## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Validation | Pydantic |
| Authentication | JWT, secure HTTP-only cookies |
| Password Security | Argon2 |
| Database Migrations | Alembic |
| Email Integration | Resend |
| Frontend Hosting | Vercel |
| Database Hosting | Neon PostgreSQL |
| Version Control | Git and GitHub |

---

## Architecture

The application follows a frontend-backend architecture with a centralized relational database.

```text
                 VISITOR
                    |
                    v
          FRONTEND (HTML/CSS/JS)
                    |
                    | HTTPS / REST API
                    v
              FASTAPI BACKEND
                    |
          +---------+----------+
          |         |          |
          v         v          v
       SERVICES  SECURITY   VALIDATION
          |         |          |
          +---------+----------+
                    |
                    v
             SQLALCHEMY ORM
                    |
                    v
             POSTGRESQL DB
                    |
          +---------+----------+
          |                    |
          v                    v
      PUBLIC API          ADMIN API
          |                    |
          v                    v
     PORTFOLIO SITE       ADMIN DASHBOARD
```

### Backend Design

The backend separates API routes, business logic, database operations, schemas, and application configuration.

This makes the codebase easier to maintain and extend.

The general structure follows:

- **Routes:** Handle HTTP requests and responses.
- **Services:** Contain business logic and validation.
- **Repositories:** Handle database operations.
- **Models:** Define database tables and relationships.
- **Schemas:** Validate request data and structure API responses.
- **Core:** Contains application configuration, authentication, security, and shared utilities.

---

# Getting Started

You can use this repository as your own portfolio foundation.

You do not need to rebuild the entire application. Fork it, configure your environment, customize your content, and deploy your version.

## 1. Prerequisites

Before starting, install:

- Python 3.11 or newer.
- Git.
- PostgreSQL, or a hosted PostgreSQL database such as Neon.
- A code editor such as VS Code.
- A GitHub account.
- A Vercel account for frontend deployment.

You should have basic knowledge of Python, JavaScript, SQL, and REST APIs.

## 2. Fork and Clone the Repository

First, fork this repository to your GitHub account.

Then clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git

cd YOUR_REPOSITORY
```

## 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

**Windows**

```bash
python -m venv venv
venv\Scripts\activate
```

**Linux / macOS**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## 4. Environment Variables

Create a `.env` file inside the backend directory.

Use the following template and adjust variable names to match your application's settings:

```env
APP_NAME=My Portfolio API
ENVIRONMENT=development
DEBUG=true

DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE

JWT_SECRET_KEY=YOUR_LONG_RANDOM_SECRET
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

RESEND_API_KEY=YOUR_RESEND_API_KEY
CONTACT_NOTIFICATION_EMAIL=YOUR_EMAIL
```

Additional environment variables may be required depending on your configuration.

**Important:**

- Never commit your `.env` file.
- Never expose your database credentials or JWT secret.
- Use a different secret for production.
- Configure production CORS origins explicitly.
- Use HTTPS in production.

## 5. Database Setup

Create a PostgreSQL database or provision a Neon PostgreSQL database.

Update `DATABASE_URL` in your `.env` file.

Run database migrations:

```bash
alembic upgrade head
```

This creates the database schema using the migration history.

If your application requires an initial admin account, create it using your backend's admin provisioning process.

Do not hardcode administrator credentials in your source code.

## 6. Start the Backend

Run the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

Your backend should now be available at:

```text
http://127.0.0.1:8000
```

Explore the interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

Use the API documentation to inspect available endpoints and test your backend.

## 7. Configure the Frontend

Navigate to the frontend directory.

Configure the API base URL in your frontend configuration to point to your local backend:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api/v1";
```

Adjust the URL according to your actual frontend configuration.

For local development, you can use the VS Code Live Server extension or another static development server.

Open your portfolio in the browser and verify that the API-powered sections load correctly.

---

# Customize It as Your Own Portfolio

Once the application is running, start replacing the original content with your information.

### Personal Information

Update:

- Your name and professional title.
- Profile description.
- Email address.
- GitHub and LinkedIn links.
- Resume.
- Profile and social information.

### Projects

Use the admin dashboard to add your projects.

For each project, include:

- Project title.
- Description.
- Technologies used.
- GitHub repository.
- Live demo URL, if available.
- Relevant categories and skills.
- Publication status.

Focus on projects that demonstrate your actual engineering abilities.

### Skills

Organize your technical skills into meaningful categories, such as:

- Programming Languages.
- Backend Development.
- Machine Learning.
- Deep Learning.
- Databases.
- DevOps and Cloud.

### Experience and Education

Add your internships, professional experience, academic qualifications, and certifications.

### Blog

Use the blog CMS to publish technical articles, project walkthroughs, tutorials, and engineering lessons.

You can use it as your own technical writing platform.

---

# Admin Dashboard

The admin dashboard is the central content management interface.

Instead of editing frontend files whenever you want to update something, you can manage your portfolio through authenticated administrative endpoints.

The dashboard supports:

- Portfolio overview and analytics.
- Project management.
- Skills management.
- Experience management.
- Education management.
- Certifications management.
- Blog management.
- Contact message management.

### Security

The administrative functionality uses several security mechanisms:

- JWT-based authentication.
- Secure, HTTP-only authentication cookies.
- Argon2 password hashing.
- CSRF protection.
- Origin validation.
- Protected administrative routes.
- Input validation through Pydantic.

**Deployment note:** Configure your frontend and backend origins, cookie settings, and HTTPS requirements correctly before deploying. Do not treat hiding the admin URL as a security mechanism. Authentication and server-side authorization must always protect administrative operations.

---

# Deployment

The application can be deployed using separate frontend and backend hosting providers.

A suggested deployment architecture:

| Component | Suggested Platform |
|---|---|
| Frontend | Vercel |
| Backend | Any Python-compatible hosting provider |
| Database | Neon PostgreSQL |
| Source Code | GitHub |
| Email | Resend |

### Frontend Deployment

1. Push your frontend code to GitHub.
2. Import the repository into Vercel.
3. Configure the correct root directory and build settings.
4. Set your production API URL.
5. Deploy your frontend.
6. Configure your custom domain if desired.

### Backend Deployment

1. Deploy the FastAPI application to a Python-compatible hosting provider.
2. Configure production environment variables.
3. Connect your PostgreSQL database.
4. Run Alembic migrations.
5. Configure CORS to allow your actual frontend domain.
6. Verify authentication and API functionality.

### Database Deployment

Neon provides hosted PostgreSQL.

1. Create a Neon project.
2. Create or select a database.
3. Copy the connection string.
4. Configure the backend database URL.
5. Run database migrations.
6. Verify that the backend can communicate with the database.

Before going live, test the public APIs, admin authentication, contact form, email integration, and database operations.

---

# Making It Your Long-Term Platform

This project is designed to be extended rather than replaced every time your career evolves.

Some possible future enhancements include:

- Resume version management.
- Advanced analytics and reporting.
- Project image and document uploads.
- Search and filtering.
- SEO improvements.
- Rate limiting and abuse protection.
- Automated database backups.
- CI/CD pipelines.
- Automated testing.
- AI-powered portfolio assistant.
- RAG-based knowledge assistant.

You can introduce these features as your requirements grow.

You do not need to implement everything immediately.

**A good portfolio should evolve alongside its owner.**

---

# Contributing

Contributions, improvements, bug reports, and suggestions are welcome.

If you want to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.

Please keep contributions focused and maintain the existing architectural conventions.

---

# License

This project is distributed under the MIT License.

See the `LICENSE` file for details.

---

# Author

**Zulkarnain**

Computer Science Engineering Student | AI & Machine Learning Enthusiast | Backend Developer

- GitHub: https://github.com/Xulkarnain
- LinkedIn: https://www.linkedin.com/in/zulkarnain0

---

**Built with the belief that developers should own their digital presence, their data, and the tools they use to showcase their work.**

If you fork this project and build your own portfolio with it, make it yours.
