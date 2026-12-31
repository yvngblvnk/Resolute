from django.contrib import admin
from .models import Entry, Log, RoutineBlock, WeeklyReport

admin.site.register([Entry, Log, RoutineBlock, WeeklyReport])
