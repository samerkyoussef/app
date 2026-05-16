document.addEventListener('DOMContentLoaded', () => {
    // Load user data from localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser && currentUser.role === 'manager') {
        document.getElementById('welcome-name').textContent = `Welcome Manager, ${currentUser.fullName}`;
        document.getElementById('user-job-title').textContent = currentUser.jobTitle;
    } else if (currentUser && currentUser.role === 'employee') {
        // Redirect to employee dashboard if wrong role
        window.location.href = 'dashboard.html';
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
            localStorage.removeItem('activeTab_manager');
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
            localStorage.setItem('activeTab_manager', item.textContent.trim());
            
            const contentArea = document.querySelector('.content-area');
            const tabName = item.textContent.trim();
            if (tabName === 'New request') {
                contentArea.innerHTML = typeof getLeaveRequestHTML === 'function' ? getLeaveRequestHTML(currentUser) : '';
                if (typeof bindLeaveRequestForm === 'function') bindLeaveRequestForm(currentUser);
            } else if (tabName === "Employee Request’s") {
                contentArea.innerHTML = typeof getManagerRequestsHTML === 'function' ? getManagerRequestsHTML() : '';
                if (typeof bindManagerActions === 'function') bindManagerActions();
            } else if (tabName === "My Request’s") {
                contentArea.innerHTML = typeof getManagerMyRequestsHTML === 'function' ? getManagerMyRequestsHTML(currentUser) : '';
                if (typeof bindEmployeeTrackActions === 'function') bindEmployeeTrackActions(currentUser);
            } else {
                contentArea.innerHTML = `
                    <h2>${tabName}</h2>
                    <p>Manager controls for ${tabName} will appear here.</p>
                `;
            }
        });
    });

    const savedTab = localStorage.getItem('activeTab_manager');
    let activeNav = null;
    
    if (savedTab) {
        activeNav = Array.from(navItems).find(nav => nav.textContent.trim() === savedTab);
    }
    
    if (!activeNav) {
        activeNav = document.querySelector('.sidebar-nav .nav-item.active');
    }

    if (activeNav) activeNav.click();
});
