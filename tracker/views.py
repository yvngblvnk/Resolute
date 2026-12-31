import os
from django.utils.crypto import constant_time_compare
from rest_framework import viewsets
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response
from .analysis import generate_report
from .models import Entry, Log, RoutineBlock, WeeklyReport
from .serializers import *


class EntryViewSet(viewsets.ModelViewSet):
    serializer_class = EntrySerializer

    def get_queryset(self):
        qs = Entry.objects.prefetch_related("logs").order_by("-created_at")
        tab = self.request.query_params.get("tab")
        return qs.filter(tab=tab) if tab else qs


class LogViewSet(viewsets.ModelViewSet):
    queryset = Log.objects.all()
    serializer_class = LogSerializer


class RoutineViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = RoutineSerializer

    def get_queryset(self):
        day = self.request.query_params.get("day")
        qs = RoutineBlock.objects.all()
        return qs.filter(day_type=day) if day else qs


@api_view(["GET"])
def home(request):
    report = WeeklyReport.objects.first()
    tabs = {}
    for tab in Entry.Tab.values:
        scores = [e.progress() for e in Entry.objects.filter(tab=tab)]
        tabs[tab] = round(sum(scores) / len(scores)) if scores else 0
    return Response({"report": ReportSerializer(report).data if report else None,
                     "tabs": tabs})


@api_view(["POST"])
@authentication_classes([])
@permission_classes([])
def run_weekly(request):
    secret = os.getenv("CRON_SECRET", "")
    if not secret or not constant_time_compare(request.headers.get("X-Cron-Secret", ""), secret):
        return Response(status=403)
    return Response(ReportSerializer(generate_report()).data)
