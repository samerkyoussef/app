#!/bin/bash
# Django Setup Script for HR Leave Management System
# This script helps set up the application from scratch

set -e  # Exit on error

echo "================================"
echo "HR Leave Management - Setup Script"
echo "================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 is not installed. Please install Python3.9 or higher."
    exit 1
fi

echo "✓ Python3 found: $(python3 --version)"
echo ""

# Step 1: Create virtual environment
echo "📦 Step 1: Creating virtual environment..."
if [ -d "venv" ]; then
    echo "Virtual environment already exists. Skipping..."
else
    python3 -m venv venv
    echo "✓ Virtual environment created"
fi

# Step 2: Activate virtual environment
echo ""
echo "🔌 Step 2: Activating virtual environment..."
source venv/bin/activate || . venv/Scripts/activate
echo "✓ Virtual environment activated"

# Step 3: Upgrade pip
echo ""
echo "🔄 Step 3: Upgrading pip..."
pip install --upgrade pip -q
echo "✓ Pip upgraded"

# Step 4: Install requirements
echo ""
echo "📥 Step 4: Installing dependencies..."
pip install -r requirements.txt -q
echo "✓ Dependencies installed"

# Step 5: Run migrations
echo ""
echo "🗄️ Step 5: Running database migrations..."
python manage.py makemigrations
python manage.py migrate
echo "✓ Database migrations completed"

# Step 6: Create superuser
echo ""
echo "👤 Step 6: Creating superuser..."
echo "You'll be prompted to create an admin account."
python manage.py createsuperuser

# Step 7: Collect static files
echo ""
echo "🎨 Step 7: Collecting static files..."
python manage.py collectstatic --noinput -q
echo "✓ Static files collected"

# Step 8: Create sample data (optional)
echo ""
echo "📊 Step 8: Would you like to create sample data? (y/n)"
read -r sample_data
if [ "$sample_data" = "y" ] || [ "$sample_data" = "Y" ]; then
    python manage.py shell << EOF
from django.contrib.auth.models import User
from accounts.models import UserProfile, LeaveBalance, Company
from datetime import date

# Create company
company, _ = Company.objects.get_or_create(
    name='Sample Company',
    defaults={'annual_leave_allocation': 20}
)
print('✓ Sample company created')

# Create HR user
hr_user, created = User.objects.get_or_create(
    username='hr_admin',
    defaults={'first_name': 'HR', 'last_name': 'Admin', 'email': 'hr@company.com'}
)
if created:
    hr_user.set_password('hr_admin')
    hr_user.save()
    hr_profile = UserProfile.objects.create(
        user=hr_user,
        company=company,
        job_title='HR Manager',
        department='Administration',
        role='HR',
        phone='+1-555-0001'
    )
    print('✓ HR user created (username: hr_admin, password: hr_admin)')
else:
    print('⚠️ HR user already exists')

# Create Manager user
manager_user, created = User.objects.get_or_create(
    username='manager',
    defaults={'first_name': 'John', 'last_name': 'Manager', 'email': 'manager@company.com'}
)
if created:
    manager_user.set_password('manager')
    manager_user.save()
    manager_profile = UserProfile.objects.create(
        user=manager_user,
        company=company,
        job_title='Department Manager',
        department='Engineering',
        role='Manager',
        phone='+1-555-0002'
    )
    print('✓ Manager user created (username: manager, password: manager)')
else:
    print('⚠️ Manager user already exists')

# Create Employee user
employee_user, created = User.objects.get_or_create(
    username='employee',
    defaults={'first_name': 'Jane', 'last_name': 'Employee', 'email': 'employee@company.com'}
)
if created:
    employee_user.set_password('employee')
    employee_user.save()
    employee_profile = UserProfile.objects.create(
        user=employee_user,
        company=company,
        job_title='Software Engineer',
        department='Engineering',
        role='Employee',
        phone='+1-555-0003',
        employee_id='EMP-00001'
    )
    # Create leave balance
    LeaveBalance.objects.get_or_create(
        employee=employee_profile,
        year=date.today().year,
        defaults={'total_days': 20, 'used_days': 0}
    )
    print('✓ Employee user created (username: employee, password: employee)')
else:
    print('⚠️ Employee user already exists')

print('')
print('✓ Sample data created successfully!')
EOF
fi

echo ""
echo "================================"
echo "✅ Setup completed!"
echo "================================"
echo ""
echo "To start the development server, run:"
echo "  source venv/bin/activate  # On Windows: venv\\Scripts\\activate"
echo "  python manage.py runserver"
echo ""
echo "Then visit: http://localhost:8000"
echo ""
echo "Admin panel: http://localhost:8000/admin"
echo ""
