import os
import sys
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hr_leave_management.settings')
django.setup()

from django.core.management import call_command
from django.contrib.auth.models import User
from accounts.models import UserProfile, LeaveRequest
import datetime

def main():
    print("🚀 Initializing Django Leave Management Database...")
    
    # 1. Run migrations
    print("⚙️ Running makemigrations...")
    call_command('makemigrations', 'accounts')
    
    print("⚙️ Running migrate...")
    call_command('migrate')
    
    # 2. Check if seed data already exists
    if User.objects.exists():
        print("⚠️ Database already contains users. Skipping account seeding to avoid duplicates.")
        sys.exit(0)
        
    print("🌱 Seeding Users & Custom User Profiles...")

    # Define User seeds
    # Format: (username, password, full_name, job_title, department)
    seeds = [
        ('hr_alice', 'hr_alice', 'Alice Johnson', 'HR Manager', 'Human Resources'),
        ('manager_bob', 'manager_bob', 'Bob Miller', 'Engineering Manager', 'Engineering'),
        ('employee_jane', 'employee_jane', 'Jane Smith', 'Software Engineer', 'Engineering'),
        ('employee_mark', 'employee_mark', 'Mark Davis', 'QA Specialist', 'Quality Assurance')
    ]

    users = {}
    for username, password, full_name, job_title, department in seeds:
        # Split preloaded names into first and last name
        names = full_name.split(' ', 1)
        first_name = names[0]
        last_name = names[1] if len(names) > 1 else ''
        
        # Create standard User with separate first_name and last_name
        user = User.objects.create_user(
            username=username, 
            password=password, 
            first_name=first_name,
            last_name=last_name
        )
        
        # Create custom UserProfile
        profile = UserProfile.objects.create(
            user=user,
            job_title=job_title,
            department=department
        )
        users[username] = user
        print(f"✅ Created {profile.role.upper()}: {full_name} (username: {username}, password: {username})")

    print("🌱 Seeding Leave Requests...")
    
    # Simple leaves
    leaves = [
        {
            'employee': users['employee_jane'],
            'leave_type': 'Annual',
            'start_date': datetime.date.today() + datetime.timedelta(days=10),
            'end_date': datetime.date.today() + datetime.timedelta(days=15),
            'reason': 'Visiting family during summer break.',
            'status': 'Pending'
        },
        {
            'employee': users['employee_mark'],
            'leave_type': 'Sick',
            'start_date': datetime.date.today() - datetime.timedelta(days=5),
            'end_date': datetime.date.today() - datetime.timedelta(days=3),
            'reason': 'Severe dental surgery recovery.',
            'status': 'Approved',
            'employee_read': True,
            'is_filed': True
        },
        {
            'employee': users['employee_jane'],
            'leave_type': 'Casual',
            'start_date': datetime.date.today() - datetime.timedelta(days=1),
            'end_date': datetime.date.today() + datetime.timedelta(days=1),
            'reason': 'Personal household matters.',
            'status': 'Approved',
            'employee_read': False, # Unread response alert!
            'is_filed': False # Shows in active lists!
        },
        {
            'employee': users['employee_mark'],
            'leave_type': 'Annual',
            'start_date': datetime.date.today() + datetime.timedelta(days=30),
            'end_date': datetime.date.today() + datetime.timedelta(days=40),
            'reason': 'Annual summer vacation trip.',
            'status': 'Denied',
            'manager_reason': 'Peak deployment cycles are ongoing during these dates.',
            'employee_read': False,
            'is_filed': False
        }
    ]

    for lf in leaves:
        req = LeaveRequest.objects.create(**lf)
        print(f"✅ Created Leave: {req.employee.username} - {req.leave_type} ({req.status})")

    print("\n🎉 Seeding completed successfully! To run the application, run:")
    print("👉 python manage.py runserver\n")

if __name__ == '__main__':
    main()
