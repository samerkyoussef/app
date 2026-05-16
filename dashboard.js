document.addEventListener('DOMContentLoaded', () => {
    // Load user data from localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser) {
        document.getElementById('welcome-name').textContent = `Welcome, ${currentUser.fullName}`;
        document.getElementById('user-job-title').textContent = currentUser.jobTitle;
    } else {
        // If no user is logged in, redirect to index
        window.location.href = 'index.html';
    }

    // Handle Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            localStorage.removeItem('activeTab_employee');
            window.location.href = 'index.html';
        });
    }

    // Sidebar navigation logic (visual only for now)
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            localStorage.setItem('activeTab_employee', item.textContent.trim());
            
            const contentArea = document.querySelector('.content-area');
            const tabName = item.textContent.trim();
            if (tabName === 'New Request') {
                contentArea.innerHTML = typeof getLeaveRequestHTML === 'function' ? getLeaveRequestHTML(currentUser) : '';
                if (typeof bindLeaveRequestForm === 'function') bindLeaveRequestForm(currentUser);
            } else if (tabName === 'My request’s') {
                contentArea.innerHTML = typeof getEmployeeTrackRequestsHTML === 'function' ? getEmployeeTrackRequestsHTML(currentUser) : '';
                if (typeof bindEmployeeTrackActions === 'function') bindEmployeeTrackActions(currentUser);
            } else if (tabName === 'Request massages') {
                contentArea.innerHTML = `
                    <h2>Request Messages</h2>
                    <p>View your messages here.</p>
                `;
            } else {
                contentArea.innerHTML = `
                    <h2>${tabName}</h2>
                    <p>This section is currently under development. Content for ${tabName} will appear here.</p>
                `;
            }
        });
    });

    const savedTab = localStorage.getItem('activeTab_employee');
    let activeNav = null;
    
    if (savedTab) {
        activeNav = Array.from(navItems).find(nav => nav.textContent.trim() === savedTab);
    }
    
    if (!activeNav) {
        activeNav = document.querySelector('.sidebar-nav .nav-item.active');
    }

    if (activeNav) activeNav.click();
});
