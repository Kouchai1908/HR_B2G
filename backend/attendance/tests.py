from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.test import SimpleTestCase

from .models import AttendanceRule, DailyAttendance
from .services import calculate_day

DILI = ZoneInfo("Asia/Dili")
Status = DailyAttendance.Status


def at(h, m, s=0):
    return datetime(2025, 1, 13, h, m, s, tzinfo=DILI)


class CalculateDayTests(SimpleTestCase):
    def setUp(self):
        self.rule = AttendanceRule(
            name="Regular", punches_per_day=4,
            work_start=time(8, 0), work_end=time(17, 30),
            break_start=time(12, 30), break_end=time(14, 0),
            late_tolerance_minutes=15,
        )

    def test_excel_example_13_01_2025(self):
        r = calculate_day([at(9, 8, 8), at(12, 30, 32), at(13, 47, 51), at(18, 13, 19)], self.rule)
        self.assertEqual(r["morning_duration"], timedelta(hours=3, minutes=22, seconds=24))
        self.assertEqual(r["afternoon_duration"], timedelta(hours=4, minutes=25, seconds=28))
        self.assertEqual(r["total_duration"], timedelta(hours=7, minutes=47, seconds=52))
        self.assertEqual(r["status"], Status.LATE)  # 09:08 > 08:15

    def test_order_does_not_matter(self):
        r = calculate_day([at(18, 13, 19), at(9, 8, 8), at(13, 47, 51), at(12, 30, 32)], self.rule)
        self.assertEqual(r["total_duration"], timedelta(hours=7, minutes=47, seconds=52))

    def test_on_time_within_tolerance(self):
        r = calculate_day([at(8, 10), at(12, 30), at(14, 0), at(17, 30)], self.rule)
        self.assertEqual(r["status"], Status.PRESENT)

    def test_missing_punch_is_incomplete(self):
        r = calculate_day([at(8, 0), at(17, 30)], self.rule)
        self.assertEqual(r["status"], Status.INCOMPLETE)
        self.assertIsNone(r["total_duration"])

    def test_no_punch_is_absent(self):
        r = calculate_day([], self.rule)
        self.assertEqual(r["status"], Status.ABSENT)

    def test_two_punch_rule(self):
        self.rule.punches_per_day = 2
        r = calculate_day([at(8, 0), at(17, 0)], self.rule)
        self.assertEqual(r["total_duration"], timedelta(hours=9))
        self.assertEqual(r["status"], Status.PRESENT)