document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in, redirect them
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        if (currentUser.role === 'hr') {
            window.location.href = 'hr_dashboard.html';
        } else if (currentUser.role === 'manager') {
            window.location.href = 'manager_dashboard.html';
        } else {
            window.location.href = 'dashboard.html';
        }
        return;
    }

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    const card = document.querySelector('.login-card');
    const usernameInput = document.getElementById('username');
    const loginJobTitleInput = document.getElementById('login-jobtitle');
    
    // Auto-fill Job Title if user already exists in localStorage
    if (usernameInput && loginJobTitleInput) {
        const updateJobTitleOnInput = () => {
            const username = usernameInput.value.toLowerCase().trim();
            const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
            const foundUser = savedUsers.find(u => u.username === username);
            if (foundUser && foundUser.jobTitle) {
                loginJobTitleInput.value = foundUser.jobTitle;
            }
        };
        usernameInput.addEventListener('input', updateJobTitleOnInput);
        usernameInput.addEventListener('change', updateJobTitleOnInput);
        usernameInput.addEventListener('blur', updateJobTitleOnInput);
    }
    
    // Routing function to handle view toggling based on URL hash
    function handleRouting() {
        if (window.location.hash === '#register') {
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
        } else {
            // Default is login
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        }
    }

    // Listen to browser forward/backward navigation and URL changes
    window.addEventListener('hashchange', handleRouting);
    
    // Execute routing on page load (handles reloads correctly)
    handleRouting();

    // Toggle to Register
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#register';
    });

    // Toggle to Login
    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#login';
    });

    // Login Form Submit
    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = loginForm.querySelector('.btn-primary');
            const originalText = btn.textContent;
            
            btn.textContent = 'Logging in...';
            btn.style.opacity = '0.8';
            btn.disabled = true;
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.opacity = '1';
                btn.disabled = false;
                
                const username = document.getElementById('username').value.toLowerCase().trim();
                const jobTitle = document.getElementById('login-jobtitle').value.trim();
                
                // Inference logic for role
                let role = 'employee';
                if (username.includes('hr')) role = 'hr';
                else if (username.includes('manager')) role = 'manager';
                
                // Also infer role from inputted job title
                const lowerTitle = jobTitle.toLowerCase();
                if (lowerTitle.includes('hr')) role = 'hr';
                else if (lowerTitle.includes('manager')) role = 'manager';
                
                // Check if user exists in local storage
                const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
                const foundUserIndex = savedUsers.findIndex(u => u.username === username);
                
                let userToLog;
                if (foundUserIndex !== -1) {
                    // Update job title and role for existing user
                    savedUsers[foundUserIndex].jobTitle = jobTitle;
                    savedUsers[foundUserIndex].role = role;
                    localStorage.setItem('users', JSON.stringify(savedUsers));
                    userToLog = savedUsers[foundUserIndex];
                } else {
                    // Create and register a new user on the fly
                    userToLog = {
                        fullName: username.charAt(0).toUpperCase() + username.slice(1),
                        jobTitle: jobTitle,
                        role: role,
                        username: username,
                        email: `${username}@example.com`
                    };
                    savedUsers.push(userToLog);
                    localStorage.setItem('users', JSON.stringify(savedUsers));
                }
                
                localStorage.setItem('currentUser', JSON.stringify(userToLog));
                
                // Redirect to correct dashboard
                if (userToLog.role === 'hr') {
                    window.location.href = 'hr_dashboard.html';
                } else if (userToLog.role === 'manager') {
                    window.location.href = 'manager_dashboard.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            }, 1000);
        });
    }

    // Register Form Submit
    if(registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }
            
            const btn = registerForm.querySelector('.btn-primary');
            const originalText = btn.textContent;
            
            btn.textContent = 'Creating account...';
            btn.style.opacity = '0.8';
            btn.disabled = true;
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.opacity = '1';
                btn.disabled = false;
                
                // Capture form values
                const fullName = document.getElementById('reg-fullname').value;
                const email = document.getElementById('reg-email').value;
                const jobTitle = document.getElementById('reg-jobtitle').value;
                
                // Infer role from job title
                let role = 'employee';
                const lowerTitle = jobTitle.toLowerCase();
                if (lowerTitle.includes('hr')) role = 'hr';
                else if (lowerTitle.includes('manager')) role = 'manager';
                
                const newUser = {
                    fullName: fullName,
                    email: email,
                    jobTitle: jobTitle,
                    role: role,
                    username: email.split('@')[0] // Simple username from email
                };
                
                // Store user data in localStorage
                const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
                savedUsers.push(newUser);
                localStorage.setItem('users', JSON.stringify(savedUsers));
                localStorage.setItem('currentUser', JSON.stringify(newUser));
                
                // Redirect immediately to correct dashboard
                if (role === 'hr') {
                    window.location.href = 'hr_dashboard.html';
                } else if (role === 'manager') {
                    window.location.href = 'manager_dashboard.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            }, 1000);
        });
    }
});
