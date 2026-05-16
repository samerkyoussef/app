document.addEventListener('DOMContentLoaded', () => {
    // Load user data from localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser && currentUser.role === 'hr') {
        document.getElementById('welcome-name').textContent = `Welcome HR manager, ${currentUser.fullName}`;
        document.getElementById('user-job-title').textContent = currentUser.jobTitle;
    } else if (currentUser && currentUser.role === 'manager') {
        window.location.href = 'manager_dashboard.html';
    } else if (currentUser && currentUser.role === 'employee') {
        window.location.href = 'dashboard.html';
    } else {
        window.location.href = 'index.html';
    }

    // Handle Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            localStorage.removeItem('activeTab_hr');
            window.location.href = 'index.html';
        });
    }

    // Sidebar navigation logic
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            localStorage.setItem('activeTab_hr', item.textContent.trim());
            
            const contentArea = document.querySelector('.content-area');
            const tabName = item.textContent.trim();
            if (tabName === 'New Request') {
                contentArea.innerHTML = typeof getLeaveRequestHTML === 'function' ? getLeaveRequestHTML(currentUser) : '';
                if (typeof bindLeaveRequestForm === 'function') bindLeaveRequestForm(currentUser);
            } else if (tabName === "Employees request’s") {
                contentArea.innerHTML = typeof getHRRequestsHTML === 'function' ? getHRRequestsHTML() : '';
                if (typeof bindManagerActions === 'function') bindManagerActions();
            } else if (tabName === "My request’s") {
                contentArea.innerHTML = typeof getManagerMyRequestsHTML === 'function' ? getManagerMyRequestsHTML(currentUser) : '';
                if (typeof bindEmployeeTrackActions === 'function') bindEmployeeTrackActions(currentUser);
            } else if (tabName === "Employee directory") {
                contentArea.innerHTML = typeof getHREmployeeDirectoryHTML === 'function' ? getHREmployeeDirectoryHTML() : '';
                if (typeof bindDirectoryActions === 'function') bindDirectoryActions();
            } else {
                contentArea.innerHTML = `
                    <h2>${tabName}</h2>
                    <p>HR administrative controls for ${tabName} will appear here.</p>
                `;
            }
        });
    });

    const savedTab = localStorage.getItem('activeTab_hr');
    let activeNav = null;
    
    if (savedTab) {
        activeNav = Array.from(navItems).find(nav => nav.textContent.trim() === savedTab);
    }
    
    if (!activeNav) {
        activeNav = document.querySelector('.sidebar-nav .nav-item.active');
    }

    if (activeNav) activeNav.click();
});
