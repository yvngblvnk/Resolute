import os
from datetime import timedelta
import requests
from django.utils import timezone
from .models import Entry, WeeklyReport

PRIVATE = {Entry.Tab.RESTORATION, Entry.Tab.FINANCES}


def build_summary():
    since = timezone.localdate() - timedelta(days=6)
    lines = []
    for i, e in enumerate(Entry.objects.all(), 1):
        # Private tabs: numbers only, no titles or notes leave the server
        private = e.tab in PRIVATE
        line = f"[{e.tab}] {f'Item {i}' if private else e.title}: {e.progress()}% done"
        week = e.logs.filter(date__gte=since)
        line += f", {week.count()} logs this week"
        if e.tab == Entry.Tab.RESTORATION:
            line += f", {e.clean_days()} clean days"
        elif not private:
            notes = "; ".join(l.note[:200] for l in week[:5] if l.note)
            if notes:
                line += f". Notes: {notes}"
        lines.append(line)
    return "\n".join(lines)


def generate_report():
    model = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
    prompt = ("You are a supportive, honest coach. Using this week's tracker data, write "
              "under 250 words in plain English: how things are going, what slipped, and "
              "3 practical tips. Do not invent facts.\n\n" + (build_summary() or "No entries yet."))
    r = requests.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
        json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=90)
    r.raise_for_status()
    text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    report, _ = WeeklyReport.objects.update_or_create(
        week_ending=timezone.localdate(), defaults={"content": text})
    return report
