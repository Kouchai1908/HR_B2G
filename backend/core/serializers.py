from rest_framework import serializers

from .models import ClientSettings


class ClientSettingsSerializer(serializers.ModelSerializer):
    languages = serializers.SerializerMethodField()
    features = serializers.SerializerMethodField()
    logo = serializers.SerializerMethodField()

    class Meta:
        model = ClientSettings
        fields = [
            "org_name", "short_name", "logo",
            "primary_color", "secondary_color",
            "default_language", "languages", "features",
        ]

    def get_languages(self, obj):
        return [code for code in ("tet", "pt", "en", "id") if getattr(obj, f"lang_{code}")]

    def get_features(self, obj):
        return {
            "overtime": obj.feature_overtime,
            "training": obj.feature_training,
            "recruitment": obj.feature_recruitment,
            "kpi": obj.feature_kpi,
            "face": obj.feature_face,
        }
    
    def get_logo(self, obj):
        return obj.logo.url if obj.logo else None
