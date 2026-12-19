from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase

from organization.models import Employee, OrgUnit

from .models import AttendancePunch, AttendanceRule, DailyAttendance
from .services import calculate_day, recompute_day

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

class RecomputeDayTests(TestCase):
    def setUp(self):
        rule = AttendanceRule.objects.create(
            name="Regular", punches_per_day=4,
            work_start=time(8, 0), work_end=time(17, 30),
            break_start=time(12, 30), break_end=time(14, 0),
            late_tolerance_minutes=15,
        )
        user = get_user_model().objects.create_user(username="emp1")
        unit = OrgUnit.objects.create(name="Test Dir", code="T-DIR", type=OrgUnit.Type.DIRECTORATE)
        self.emp = Employee.objects.create(user=user, employee_no="E-1", unit=unit, attendance_rule=rule)

    def add_punches(self, *times):
        for ts in times:
            AttendancePunch.objects.create(employee=self.emp, timestamp=ts, source="fingerprint")

    def test_saves_daily_from_punches(self):
        self.add_punches(at(9, 8, 8), at(12, 30, 32), at(13, 47, 51), at(18, 13, 19))
        daily = recompute_day(self.emp, date(2025, 1, 13))
        self.assertEqual(daily.total_duration, timedelta(hours=7, minutes=47, seconds=52))
        self.assertEqual(daily.status, Status.LATE)

    def test_recompute_twice_keeps_one_row_and_comment(self):
        self.add_punches(at(8, 0), at(12, 30), at(14, 0), at(17, 30))
        daily = recompute_day(self.emp, date(2025, 1, 13))
        daily.comment = "Checked by HR"
        daily.save()
        recompute_day(self.emp, date(2025, 1, 13))
        self.assertEqual(DailyAttendance.objects.count(), 1)
        self.assertEqual(DailyAttendance.objects.get().comment, "Checked by HR")

    def test_other_day_punch_is_ignored(self):
        self.add_punches(at(8, 0), datetime(2025, 1, 14, 9, 0, tzinfo=DILI))
        daily = recompute_day(self.emp, date(2025, 1, 13))
        self.assertEqual(daily.status, Status.INCOMPLETE)  # hanya 1 punch di tanggal 13