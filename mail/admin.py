from django.contrib import admin
from .models import Email, User
# Register your models here.

@admin.register(Email)
class AdminEmail(admin.ModelAdmin):
    fields = ['user', 'sender', 'recipients', 'subject', 'body']

@admin.register(User)
class AdminUser(admin.ModelAdmin):
    fields = []
