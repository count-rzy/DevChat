from django.urls import path

from .views import dispatch

urlpatterns = [
    path("device/<slug:action>/", dispatch),
    path("conversations/<int:conversation_id>/<slug:action>/", dispatch),
]
