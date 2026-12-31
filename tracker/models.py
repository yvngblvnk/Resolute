from django.db import models
from django.utils import timezone


class Entry(models.Model):
    """One card inside a tab."""
    class Tab(models.TextChoices):
        GOALS = "goals"
        PROJECTS = "projects"
        SKILLS = "skills"
        ACHIEVEMENTS = "achievements"
        WORKOUTS = "workouts"
        FINANCES = "finances"
        CHRISTIANITY = "christianity"
        RESTORATION = "restoration"

    tab = models.CharField(max_length=20, choices=Tab.choices)
    title = models.CharField(max_length=200)
    details = models.TextField(blank=True)
    # e.g. 12 books, 5000 kwacha, 90 clean days. Default 100 = percent.
    target = models.DecimalField(max_digits=12, decimal_places=2, default=100)
    unit = models.CharField(max_length=30, default="%")
    start_date = models.DateField(default=timezone.localdate)
    due_date = models.DateField(null=True, blank=True)
    # Lets a skill or project sit under a goal
    parent = models.ForeignKey("self", null=True, blank=True,
                               on_delete=models.SET_NULL, related_name="children")
    created_at = models.DateTimeField(auto_now_add=True)

    def clean_days(self):
        slip = self.logs.filter(is_slip=True).order_by("-date").first()
        since = slip.date if slip else self.start_date
        return max((timezone.localdate() - since).days, 0)

    def progress(self):
        if self.target <= 0:
            return 0
        if self.tab == self.Tab.RESTORATION:
            done = self.clean_days()
        else:
            done = self.logs.aggregate(t=models.Sum("amount"))["t"] or 0
        return max(0, min(100, round(float(done) / float(self.target) * 100)))

    def __str__(self):
        return f"{self.tab}: {self.title}"


class Log(models.Model):
    """A note and/or progress added to an entry."""
    entry = models.ForeignKey(Entry, on_delete=models.CASCADE, related_name="logs")
    date = models.DateField(default=timezone.localdate)
    note = models.TextField(blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    is_slip = models.BooleanField(default=False)  # Restoration only

    class Meta:
        ordering = ["-date", "-id"]


class RoutineBlock(models.Model):
    """The fixed daily workflow."""
    day_type = models.CharField(max_length=10, default="weekday", choices=[
        ("weekday", "Weekday"), ("saturday", "Saturday"), ("sunday", "Sunday")])
    order = models.PositiveSmallIntegerField(default=0)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    activity = models.CharField(max_length=200)
    details = models.TextField(blank=True)

    class Meta:
        ordering = ["day_type", "order"]


class WeeklyReport(models.Model):
    week_ending = models.DateField(unique=True)
    content = models.TextField()

    class Meta:
        ordering = ["-week_ending"]
