from rest_framework import serializers
from .models import Entry, Log, RoutineBlock, WeeklyReport


class LogSerializer(serializers.ModelSerializer):
    class Meta:
        model = Log
        fields = "__all__"


class EntrySerializer(serializers.ModelSerializer):
    logs = LogSerializer(many=True, read_only=True)
    progress = serializers.IntegerField(read_only=True)

    class Meta:
        model = Entry
        fields = "__all__"


class RoutineSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoutineBlock
        fields = "__all__"


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklyReport
        fields = "__all__"
