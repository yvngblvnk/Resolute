from django.db import migrations

SLEEP = ("22:00", "04:00", "Sleep (6 hrs)", "In order to avoid you know what ahead. To be able to work effectively.")
GOD = "Bible study, prayer, committing the day's plans to Him"
DAYS = {
    "weekday": [
        SLEEP,
        ("04:00", "05:30", "Give your first hours to God", GOD),
        ("05:30", "06:30", "Get ready for work", ""),
        ("06:30", "16:00", "Work", ""),
        ("16:00", "18:00", "Knock off and get home", "Home before 18:00, the earlier the better."),
        ("18:00", "19:00", "Workout", "Make a home gym. Work out from home."),
        ("19:00", "19:30", "Bath", ""),
        ("19:30", "19:40", "Brush teeth", ""),
        ("20:00", "21:00", "Be with the family", ""),
        ("21:00", "22:00", "Read a book", ""),
    ],
    "saturday": [
        SLEEP,
        ("04:00", "06:00", "Time with God", GOD),
        ("06:00", "10:00", "Work the yard", "Garden, backyard gym, trash"),
        ("10:00", "11:00", "Freshen up", "Bath, brush teeth, trim up"),
        ("11:00", "13:00", "Read books under the tree", ""),
        ("13:00", "14:00", "Rest up", ""),
        ("14:00", "15:00", "Watch something", "The Chosen"),
        ("15:00", "17:30", "Go play ball", "With your own ball"),
        ("17:30", "18:00", "Get home and refresh", ""),
        ("18:00", "21:00", "Spend time with family", ""),
        ("21:00", "22:00", "Watch a sermon", "Myles Munroe, Derek Prince or Jim Rohn"),
    ],
    "sunday": [
        (None, None, "Church, Church, Church", ""),
        (None, None, "Meditate and plan", "Meditate on the teaching and plan for the next day."),
    ],
}


def load(apps, schema_editor):
    Block = apps.get_model("tracker", "RoutineBlock")
    for day, rows in DAYS.items():
        for i, (start, end, activity, details) in enumerate(rows):
            Block.objects.create(day_type=day, order=i, start_time=start,
                                 end_time=end, activity=activity, details=details)


class Migration(migrations.Migration):
    dependencies = [("tracker", "0002_routine_days")]
    operations = [migrations.RunPython(load, migrations.RunPython.noop)]
