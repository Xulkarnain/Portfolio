
from fastapi import APIRouter


from app.api.routes import (
    health,
    projects,
    skills,
    experiences,
    education,
    certifications,
    blog,
    contact,

)
from app.api.routes.admin import auth, projects as admin_projects , skill as admin_skills , experiences as admin_experiences , education as admin_education , certifications as admin_certifications , posts as admin_posts
from app.api.routes.admin.contact_messages import router as admin_contact_messages_router 
from app.api.routes.admin import dashboard as admin_dashboard
from app.api.routes.admin import visitor_analytics
from app.api.routes import visitor

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(projects.router)
api_router.include_router(skills.router)
api_router.include_router(experiences.router)
api_router.include_router(education.router)
api_router.include_router(certifications.router)
api_router.include_router(blog.router)
api_router.include_router(contact.router)

api_router.include_router(auth.router)
api_router.include_router(admin_projects.router)
api_router.include_router(admin_skills.router)
api_router.include_router(admin_experiences.router)
api_router.include_router(admin_education.router)
api_router.include_router(admin_certifications.router)
api_router.include_router(admin_posts.router)
api_router.include_router(admin_contact_messages_router)
api_router.include_router(admin_dashboard.router)
api_router.include_router(visitor_analytics.router)
api_router.include_router(visitor.router)