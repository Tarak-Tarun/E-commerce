"""
Celery application configuration
"""
from celery import Celery
from celery.schedules import crontab
from app.core.config import settings

# Create Celery app
celery_app = Celery(
    "ecommerce",
    broker=settings.celery_broker,
    backend=settings.celery_backend,
    include=[
        "app.tasks.email",
        "app.tasks.orders",
        "app.tasks.notifications",
    ]
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    worker_prefetch_multiplier=4,
    worker_max_tasks_per_child=1000,
    task_acks_late=True,  # Acknowledge tasks after completion
    task_reject_on_worker_lost=True,  # Reject tasks if worker crashes
    task_default_retry_delay=60,  # Retry after 60 seconds
    task_max_retries=3,  # Maximum 3 retries
)

# Task routes
celery_app.conf.task_routes = {
    "app.tasks.email.*": {"queue": "email"},
    "app.tasks.orders.*": {"queue": "orders"},
    "app.tasks.notifications.*": {"queue": "notifications"},
}

# Beat schedule for periodic tasks
celery_app.conf.beat_schedule = {
    "cleanup-expired-carts": {
        "task": "app.tasks.orders.cleanup_expired_carts",
        "schedule": crontab(hour="*/1"),  # Every hour
    },
    "cleanup-expired-sessions": {
        "task": "app.tasks.orders.cleanup_expired_sessions",
        "schedule": crontab(hour="2", minute="0"),  # Daily at 2 AM
    },
    "generate-daily-report": {
        "task": "app.tasks.orders.generate_daily_sales_report",
        "schedule": crontab(hour="1", minute="0"),  # Daily at 1 AM
    },
}
