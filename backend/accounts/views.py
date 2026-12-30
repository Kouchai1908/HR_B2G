from rest_framework.response import Response
from rest_framework.views import APIView


class MeView(APIView):
    def get(self, request):
        user = request.user
        employee = getattr(user, "employee", None)
        return Response({
            "id": user.id,
            "username": user.username,
            "full_name": user.get_full_name() or user.username,
            "role": user.role,
            "role_label": user.get_role_display(),
            "employee": None if employee is None else {
                "employee_no": employee.employee_no,
                "unit": employee.unit.name,
                "position": employee.position.title if employee.position else None,
                "office": employee.office.name if employee.office else None,
            },
        })