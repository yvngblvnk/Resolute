from django.urls import include, path
from rest_framework.authtoken.views import obtain_auth_token
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register("entries", views.EntryViewSet, basename="entry")
router.register("logs", views.LogViewSet)
router.register("routine", views.RoutineViewSet, basename="routine")

urlpatterns = [
    path("login/", obtain_auth_token),
    path("home/", views.home),
    path("weekly/run/", views.run_weekly),
    path("", include(router.urls)),
]
