# 2027 backend

## Run locally
    pip install -r requirements.txt
    export DEBUG=1
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver

## Render (Web Service)
Build command: `bash build.sh`
Start command: `gunicorn config.wsgi --timeout 120`
Environment variables: DATABASE_URL (Neon), SECRET_KEY, GEMINI_API_KEY, CRON_SECRET,
DJANGO_SUPERUSER_USERNAME, DJANGO_SUPERUSER_EMAIL, DJANGO_SUPERUSER_PASSWORD,
CORS_ORIGINS (frontend URL, later)

## GitHub secrets
APP_URL (no trailing slash) and CRON_SECRET (same value as Render)

## API (send `Authorization: Token <token>`)
- POST /api/login/ {username, password}
- GET /api/home/
- /api/entries/?tab=goals
- /api/logs/
- GET /api/routine/ (edit at /admin/)
