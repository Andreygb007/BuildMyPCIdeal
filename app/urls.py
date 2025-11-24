# app/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('generate-pdf/', views.generate_recommendation_pdf, name='generate_pdf'), 
]