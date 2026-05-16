# HR Leave Management System

A modern, production-ready Django web application for managing employee leave requests with role-based access control. Built with a beautiful glassmorphism UI design.

## Features

✅ **Role-Based Access Control**
- HR Manager: Full system administration, employee management, leave approval
- Manager: Team leave request approval, departmental oversight  
- Employee: Submit leave requests, track status, view history

✅ **Leave Management Workflow**
- Employee submits leave request with reason and dates
- Manager/HR reviews and approves or denies with optional notes
- Real-time leave balance tracking
- Automated leave balance updates
- Comprehensive request history and archiving

✅ **Employee Management (HR Only)**
- Create and manage employee accounts
- Organize employees by department
- Leave balance allocation and rollover
- Employee profile archive viewing
- Deactivate inactive employees

✅ **Security & Validation**
- Django authentication with hashed passwords
- CSRF protection on all forms
- Role-based view protection with decorators
- Form validation and error handling
- Secure file upload handling
- Environment-based configuration

✅ **Modern UI**
- Responsive glassmorphism design
- Animated gradient backgrounds
- Mobile-friendly dashboard
- Clean, intuitive navigation
- Real-time notifications

## Technology Stack

- **Backend**: Django 4.2
- **Database**: SQLite (development) / PostgreSQL (production)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: Django built-in user authentication
- **Server**: Gunicorn (production)

## Prerequisites

- Python 3.9+
- pip or conda
- PostgreSQL (optional, for production)
- Git

## Installation

### 1. Clone and Setup

```bash
# Clone or download the project
cd hr_leave_management

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Environment Configuration

```bash
# Copy .env.example to .env (already provided with defaults)
# For development, the provided .env should work as-is
# For production, update .env with your settings

# View and customize if needed:
# nano .env  # or open in your editor
```

### 3. Database Setup

```bash
# Create initial migrations
python manage.py makemigrations

# Apply migrations to create database
python manage.py migrate

# Create superuser for Django admin
python manage.py createsuperuser
# Follow prompts to create admin account
```

### 4. Create Static Files

```bash
# Collect static files
python manage.py collectstatic --noinput

# Create logs directory
mkdir logs
```

### 5. Run Development Server

```bash
python manage.py runserver

# Access the application:
# http://localhost:8000
# Admin panel: http://localhost:8000/admin
```

## Demo Login Credentials

### Sample Users (Create via Django Admin)

**HR Manager**
- Username: `hr_admin`
- Password: `hr_admin`
- Role: HR
- Department: Administration

**Manager**
- Username: `manager_dept1`
- Password: `manager_dept1`
- Role: Manager
- Department: Engineering

**Employee**
- Username: `employee1`
- Password: `employee1`
- Role: Employee
- Department: Engineering

Or create users through the Django admin panel: `http://localhost:8000/admin`

## Usage Guide

### For Employees

1. **Login** with your credentials
2. **Submit Leave Request**:
   - Navigate to "New Request"
   - Select leave type (Annual, Sick, etc.)
   - Choose start and end dates
   - Add reason for leave
   - Submit for approval
3. **Track Requests**:
   - View pending, approved, and denied requests
   - See current leave balance
   - Archive old requests
4. **Manage Profile**:
   - View personal information
   - Check leave history

### For Managers

1. **Review Pending Requests**:
   - See team members' leave requests
   - Approve with automatic balance update
   - Deny with required reason
2. **Team Oversight**:
   - View department leave calendar
   - Track team member availability
3. **Employee Directory**:
   - Browse departmental staff
   - View employee details

### For HR

1. **Admin Dashboard**:
   - View system-wide statistics
   - See all pending requests
   - Monitor employee overview
2. **Employee Management**:
   - Add new employees
   - Edit employee information
   - Deactivate employees
   - View employment records
   - Archive employee leave history
3. **Leave Management**:
   - Approve/deny any leave request
   - Set leave allocations
   - Perform annual rollover
   - Generate reports

## Database Models

### Company
- Company information and settings
- Annual leave allocation policy

### UserProfile
- Extended user information with roles
- Department and job title
- Contact information

### Employee
- Employment details
- Salary and dates
- Emergency contact

### LeaveRequest
- Leave request tracking
- Status workflow (Pending → Approved/Denied)
- Manager comments and approvals

### LeaveBalance
- Annual leave tracking per employee
- Automatic balance calculation

### Notification
- System notifications
- Leave status updates

### Attachment
- Document file storage
- Leave request attachments

## Directory Structure

```
hr_leave_management/
├── manage.py
├── requirements.txt
├── .env
├── .env.example
├── README.md
├── db.sqlite3
├── hr_leave_management/
│   ├── settings.py          # Django configuration
│   ├── urls.py              # URL routing
│   ├── wsgi.py              # Production server config
│   └── asgi.py
├── accounts/
│   ├── models.py            # Database models
│   ├── views.py             # View logic
│   ├── forms.py             # Form definitions
│   ├── urls.py              # Account URLs
│   ├── admin.py             # Admin configuration
│   ├── decorators.py        # Role-based decorators
│   └── migrations/
├── templates/
│   ├── base.html            # Base template
│   ├── accounts/            # Auth templates
│   ├── dashboard/           # Dashboard templates
│   ├── leave/               # Leave management
│   ├── hr/                  # HR specific pages
│   └── notifications/       # Notification templates
├── static/
│   ├── css/                 # Stylesheets
│   ├── js/                  # JavaScript
│   └── images/              # Images
├── media/                   # User uploaded files
├── logs/                    # Application logs
└── staticfiles/             # Production static files
```

## Configuration

### Environment Variables

Key settings in `.env`:

```
SECRET_KEY          # Django secret (change in production!)
DEBUG               # Debug mode (False in production)
ALLOWED_HOSTS       # Allowed domain names
DATABASE_ENGINE     # SQLite or PostgreSQL
DATABASE_NAME       # Database name
DATABASE_USER       # DB user (PostgreSQL only)
DATABASE_PASSWORD   # DB password (PostgreSQL only)
DATABASE_HOST       # DB host (PostgreSQL only)
SECURE_SSL_REDIRECT # Force HTTPS in production
```

### Using PostgreSQL (Production)

1. Install PostgreSQL
2. Create database: `createdb hr_leave_db`
3. Update `.env`:
   ```
   DATABASE_ENGINE=django.db.backends.postgresql
   DATABASE_NAME=hr_leave_db
   DATABASE_USER=postgres
   DATABASE_PASSWORD=your_password
   DATABASE_HOST=localhost
   DATABASE_PORT=5432
   ```
4. Run migrations: `python manage.py migrate`

## Deployment

### Production Checklist

```bash
# 1. Update .env for production
SECRET_KEY=<strong-random-key>
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
SECURE_SSL_REDIRECT=True
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True

# 2. Collect static files
python manage.py collectstatic --noinput

# 3. Run migrations
python manage.py migrate

# 4. Create superuser
python manage.py createsuperuser
```

### Using Gunicorn

```bash
# Install gunicorn (in requirements.txt)
pip install gunicorn

# Run with gunicorn
gunicorn hr_leave_management.wsgi:application --bind 0.0.0.0:8000

# For production, use systemd service or supervisor
```

### Docker (Optional)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["gunicorn", "hr_leave_management.wsgi:application", "--bind", "0.0.0.0:8000"]
```

### Nginx Configuration (Optional)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /static/ {
        alias /app/staticfiles/;
    }

    location /media/ {
        alias /app/media/;
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Admin Panel

Access Django admin at `/admin`:

- Manage users and roles
- Create and edit company information
- Monitor all leave requests
- Generate reports
- Configure system settings

## Troubleshooting

### Database Issues
```bash
# Reset database (development only!)
python manage.py migrate zero accounts
python manage.py migrate

# Fresh start
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### Static Files Not Loading
```bash
python manage.py collectstatic --clear --noinput
```

### Permission Denied
- Ensure user has correct role assigned
- Check UserProfile exists for the user
- Verify role field value (HR, Manager, or Employee)

### Port Already in Use
```bash
# Use different port
python manage.py runserver 8001
```

## Security Best Practices

✅ **Implemented:**
- CSRF protection on all forms
- SQL injection prevention (Django ORM)
- XSS protection in templates
- Secure password hashing (Django default)
- Role-based access control
- Environment variable for sensitive data

✅ **For Production:**
- Set DEBUG=False
- Use strong SECRET_KEY
- Enable HTTPS (SECURE_SSL_REDIRECT=True)
- Set secure cookie flags
- Configure allowed hosts correctly
- Use environment variables for secrets
- Regular security updates

## Performance Optimization

- Database query optimization with select_related/prefetch_related
- Caching strategies for frequently accessed data
- Static file compression and minification
- Database indexing on frequently queried fields
- Pagination for large datasets

## Testing

```bash
# Run tests
python manage.py test

# Run with coverage
pytest --cov=accounts

# Run specific test
pytest accounts/tests/test_views.py
```

## API Endpoints

### Authentication
- `POST /accounts/login/` - User login
- `POST /accounts/signup/` - User registration
- `GET /accounts/logout/` - User logout

### Dashboard
- `GET /accounts/dashboard/` - Main dashboard
- `GET /accounts/dashboard/employee/` - Employee dashboard
- `GET /accounts/dashboard/hr/` - HR dashboard
- `GET /accounts/dashboard/manager/` - Manager dashboard

### Leave Requests
- `GET /accounts/leave/new/` - New request form
- `POST /accounts/leave/new/` - Submit leave request
- `GET /accounts/leave/<id>/` - View request detail
- `POST /accounts/leave/<id>/approve/` - Approve request
- `POST /accounts/leave/<id>/deny/` - Deny request
- `GET /accounts/leave/pending/` - Pending requests
- `GET /accounts/leave/history/` - Request history

### Employee Management (HR)
- `GET /accounts/employees/` - Employee directory
- `GET /accounts/employee/add/` - Add employee form
- `POST /accounts/employee/add/` - Create employee
- `GET /accounts/employee/<id>/edit/` - Edit form
- `POST /accounts/employee/<id>/edit/` - Update employee
- `POST /accounts/employee/<id>/delete/` - Deactivate employee

### API
- `GET /accounts/api/stats/` - User statistics (JSON)
- `GET /accounts/api/leave-balance/` - Leave balance (JSON)

## License

This project is provided as-is for commercial use.

## Support

For issues and questions:
1. Check the Troubleshooting section
2. Review Django documentation: https://docs.djangoproject.com/
3. Check error logs in `logs/django.log`

## Future Enhancements

- Email notifications for leave requests
- Advanced leave calendar visualization
- Excel/PDF report generation
- Two-factor authentication
- Leave carryover policies
- Batch employee import
- Mobile app (React Native)
- Integration with payroll systems
- Advanced analytics and dashboards
- Automated backup system

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**Author:** HR Leave Management Team

Enjoy your modern HR Leave Management System!
