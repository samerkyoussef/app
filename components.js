const getLeaveRequests = () => JSON.parse(localStorage.getItem('leaveRequests')) || [];
const saveLeaveRequests = (reqs) => localStorage.setItem('leaveRequests', JSON.stringify(reqs));

const getLeaveRequestHTML = (currentUser) => `
    <h2>New Request</h2>
    <p>Fill out the form below to submit your request.</p>
    <form id="leave-request-form" class="dashboard-form">
        <div class="form-grid">
            <div class="input-group">
                <label>Name</label>
                <input type="text" id="lr-fullname" required value="${currentUser ? currentUser.fullName : ''}" readonly>
            </div>
            <div class="input-group">
                <label>Department</label>
                <input type="text" id="lr-department" placeholder="e.g. Engineering" required>
            </div>
            <div class="input-group">
                <label>Type of leave</label>
                <select id="lr-type" required>
                    <option value="" disabled selected>Select Leave Type</option>
                    <option value="Annual">Annual Leave</option>
                    <option value="Sick">Sick Leave</option>
                    <option value="Casual">Casual Leave</option>
                    <option value="Maternity">Maternity Leave</option>
                    <option value="Paternity">Paternity Leave</option>
                    <option value="Bereavement">Bereavement Leave</option>
                    <option value="Unpaid">Unpaid Leave</option>
                </select>
            </div>
            <div class="input-group"></div>
            <div class="input-group">
                <label>Date of leave</label>
                <input type="date" id="lr-start" required>
            </div>
            <div class="input-group">
                <label>End of date leave</label>
                <input type="date" id="lr-end" required>
            </div>
            <div class="input-group full-width">
                <label>Reason</label>
                <textarea id="lr-reason" rows="4" placeholder="Please provide details..." required></textarea>
            </div>
            <div class="input-group full-width">
                <label>Attach file</label>
                <input type="file" id="lr-document" accept=".pdf, image/*">
            </div>
        </div>
        <button type="submit" class="btn-primary" style="margin-top: 20px; width: auto; padding: 12px 32px;">Send request</button>
    </form>
`;

function bindLeaveRequestForm(currentUser) {
    const form = document.getElementById('leave-request-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.btn-primary');
            const originalText = btn.textContent;
            
            btn.textContent = 'Sending...';
            btn.style.opacity = '0.8';
            btn.disabled = true;
            
            setTimeout(() => {
                const newRequest = {
                    id: Date.now().toString(),
                    employeeName: currentUser.fullName,
                    department: document.getElementById('lr-department').value,
                    type: document.getElementById('lr-type').value,
                    startDate: document.getElementById('lr-start').value,
                    endDate: document.getElementById('lr-end').value,
                    reason: document.getElementById('lr-reason').value,
                    status: 'Pending',
                    managerReason: '',
                    timestamp: new Date().toLocaleDateString()
                };
                
                const requests = getLeaveRequests();
                requests.push(newRequest);
                saveLeaveRequests(requests);

                btn.textContent = originalText;
                btn.style.opacity = '1';
                btn.disabled = false;
                
                alert('Leave request submitted successfully! It is now Pending Manager review.');
                form.reset();
            }, 1000);
        });
    }
}

const getEmployeeTrackRequestsHTML = (currentUser) => {
    // Show requests that are Pending OR responded but not yet "read" (moved to history)
    const requests = getLeaveRequests().filter(r => 
        r.employeeName === currentUser.fullName && 
        (r.status === 'Pending' || r.employeeRead === false)
    );
    
    if (requests.length === 0) {
        return `<h2>Request massages</h2><p>You currently have no pending or unread messages.</p>`;
    }
    
    const processedRequests = requests.filter(r => r.status !== 'Pending');
    const bulkButton = processedRequests.length > 1 ? `
        <button class="btn-primary move-all-btn" style="margin: 15px 0; width: auto; background: var(--primary-gradient); padding: 10px 20px; font-size: 14px;">
            Read All & Move to My Request's
        </button>
    ` : '';

    let rows = requests.reverse().map(r => `
        <div class="request-card glass-panel" style="margin-top:10px;">
            <div class="req-header">
                <h3>${r.type} Leave</h3>
                <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
            </div>
            <p><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
            <p><strong>Department:</strong> ${r.department}</p>
            <p><strong>Your Reason:</strong> ${r.reason}</p>
            ${r.status !== 'Pending' ? `
                <div class="message-response" style="margin-top: 15px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 12px; border-left: 4px solid ${r.status === 'Approved' ? '#4ade80' : '#f87171'};">
                    <p style="margin-bottom: 5px; font-weight: 600; color: ${r.status === 'Approved' ? '#4ade80' : '#f87171'};">
                        Response: Your request has been ${r.status}
                    </p>
                    ${r.status === 'Denied' ? `<p><strong>Reason for deny:</strong> ${r.managerReason || 'No reason provided.'}</p>` : '<p>Your request is approved. Have a great leave!</p>'}
                    <div class="req-actions" data-id="${r.id}" style="margin-top: 10px;">
                        <button class="btn-primary mark-read-btn" style="padding: 5px 15px; font-size: 13px; width: auto;">Mark as read & Move to My Request's</button>
                    </div>
                </div>
            ` : `<p style="margin-top: 10px; font-style: italic; color: var(--text-secondary);">Waiting for manager to see and approve/deny...</p>`}
        </div>
    `).join('');
    
    return `<h2>Request massages</h2>
            <p>Track your pending requests and read responses from management.</p>
            ${bulkButton}
            <div class="requests-container">${rows}</div>`;
};

// Global Event Delegation for dynamic buttons
document.addEventListener('click', (e) => {
    // 1. Handle Mark as Read
    const markReadBtn = e.target.closest('.mark-read-btn');
    if (markReadBtn) {
        const id = markReadBtn.closest('.req-actions').dataset.id;
        const requests = getLeaveRequests();
        const idx = requests.findIndex(r => r.id === id);
        if (idx !== -1) {
            requests[idx].employeeRead = true;
            saveLeaveRequests(requests);
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            const navItems = Array.from(document.querySelectorAll('.sidebar-nav .nav-item'));
            const historyTab = navItems.find(nav => {
                const text = nav.textContent.trim().toLowerCase();
                return text.includes('history request') || text.includes('my request’s');
            });
            
            if (historyTab) {
                historyTab.click();
            } else {
                const contentArea = document.querySelector('.content-area');
                if (contentArea) {
                    contentArea.innerHTML = getEmployeeTrackRequestsHTML(currentUser);
                }
            }
        }
        return;
    }

    // 2. Handle Manager Approve
    const approveBtn = e.target.closest('.btn-approve');
    if (approveBtn) {
        const id = approveBtn.closest('.req-actions').dataset.id;
        processRequest(id, 'Approved');
        return;
    }

    // 3. Handle Manager Deny
    const denyBtn = e.target.closest('.btn-deny');
    if (denyBtn) {
        const id = denyBtn.closest('.req-actions').dataset.id;
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const isHR = currentUser && currentUser.role === 'hr';
        
        let reason = '';
        if (!isHR) {
            reason = prompt("Please provide a reason for denying this request:");
            if (reason === null) return; // User cancelled
            if (reason.trim() === '') {
                alert("Reason is required to deny a request.");
                return;
            }
        } else {
            reason = prompt("Reason for denial (optional for HR):") || "";
            if (reason === null) return;
        }
        
        processRequest(id, 'Denied', reason);
        return;
    }

    // 4. Handle Move All to History
    const moveAllBtn = e.target.closest('.move-all-btn');
    if (moveAllBtn) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const requests = getLeaveRequests();
        let changed = false;
        
        requests.forEach(r => {
            if (r.employeeName === currentUser.fullName && r.status !== 'Pending' && r.employeeRead === false) {
                r.employeeRead = true;
                changed = true;
            }
        });

        if (changed) {
            saveLeaveRequests(requests);
            const navItems = Array.from(document.querySelectorAll('.sidebar-nav .nav-item'));
            const historyTab = navItems.find(nav => {
                const text = nav.textContent.trim().toLowerCase();
                return text.includes('history request') || text.includes('my request’s');
            });
            
            if (historyTab) {
                historyTab.click();
            }
        }
        return;
    }

    // 5. Handle HR File to Profile
    const fileBtn = e.target.closest('.btn-file');
    if (fileBtn) {
        const id = fileBtn.closest('.req-actions').dataset.id;
        const requests = getLeaveRequests();
        const idx = requests.findIndex(r => r.id === id);
        if (idx !== -1) {
            requests[idx].isFiled = true;
            saveLeaveRequests(requests);
            alert("Request moved to Employee's profile folder.");
            document.querySelector('.content-area').innerHTML = getHRRequestsHTML();
        }
        return;
    }

    // 6. Handle View Tab Toggle
    const viewTab = e.target.closest('.view-tab');
    if (viewTab) {
        window.hrViewState = viewTab.dataset.view;
        document.querySelector('.content-area').innerHTML = getHRRequestsHTML();
        return;
    }

    // 7. Handle Folder Click
    const folderCard = e.target.closest('.folder-card');
    if (folderCard) {
        const empName = folderCard.dataset.name;
        showEmployeeProfileModal(empName);
        return;
    }

    // 8. Handle Delete History Record (HR Only)
    const deleteHistoryBtn = e.target.closest('.delete-history-btn');
    if (deleteHistoryBtn) {
        const id = deleteHistoryBtn.closest('.req-actions').dataset.id;
        if (confirm("Are you sure you want to permanently delete this history record?")) {
            const requests = getLeaveRequests();
            const filtered = requests.filter(r => r.id !== id);
            saveLeaveRequests(filtered);
            
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            document.querySelector('.content-area').innerHTML = getEmployeeHistoryRequestsHTML(currentUser);
        }
        return;
    }

    // 9. Handle Edit History Record (HR Only)
    const editHistoryBtn = e.target.closest('.edit-history-btn');
    if (editHistoryBtn) {
        const id = editHistoryBtn.closest('.req-actions').dataset.id;
        showEditHistoryModal(id);
        return;
    }

    // 10. Handle Archive History Record (HR Only)
    const historyFileBtn = e.target.closest('.history-file-btn');
    if (historyFileBtn) {
        const id = historyFileBtn.closest('.req-actions').dataset.id;
        const requests = getLeaveRequests();
        const idx = requests.findIndex(r => r.id === id);
        if (idx !== -1) {
            requests[idx].isFiled = true;
            saveLeaveRequests(requests);
            alert("Record archived to Employee's profile folder.");
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            document.querySelector('.content-area').innerHTML = getEmployeeHistoryRequestsHTML(currentUser);
        }
        return;
    }

    // 11. Handle History View Tab Toggle
    const historyViewTab = e.target.closest('.history-view-tab');
    if (historyViewTab) {
        window.hrHistoryViewState = historyViewTab.dataset.view;
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        document.querySelector('.content-area').innerHTML = getEmployeeHistoryRequestsHTML(currentUser);
        return;
    }

    // 12. Handle Bulk Archive (History)
    const bulkArchiveBtn = e.target.closest('.bulk-archive-btn');
    if (bulkArchiveBtn) {
        const requests = getLeaveRequests();
        let changed = false;
        requests.forEach(r => {
            if (r.status !== 'Pending' && !r.isFiled) {
                r.isFiled = true;
                changed = true;
            }
        });
        if (changed) {
            saveLeaveRequests(requests);
            alert("All history records have been moved to their respective profile folders.");
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            document.querySelector('.content-area').innerHTML = getEmployeeHistoryRequestsHTML(currentUser);
        }
        return;
    }
});

function bindEmployeeTrackActions(currentUser) {
    // This function is now legacy as we use global delegation, 
    // but kept as empty to avoid breaking existing calls until refactored.
}

function bindManagerActions() {
    // This function is now legacy as we use global delegation.
}

const getEmployeeHistoryRequestsHTML = (currentUser) => {
    const isHR = currentUser && currentUser.role === 'hr';
    const activeViewState = isHR ? (window.hrHistoryViewState || 'list') : 'list';
    
    const requests = getLeaveRequests().filter(r => {
        if (isHR) {
            return r.status !== 'Pending'; // HR sees all processed history
        }
        // Employee sees requests that have been marked as "read" (moved from messages)
        return r.employeeName === currentUser.fullName && r.status !== 'Pending' && r.employeeRead === true;
    });
    
    const title = isHR ? "All History Requests" : "My Request’s";
    const subTitle = isHR ? "Complete records of all processed leave requests in the system." : "Archive of your completed and read leave requests:";

    let content = '';
    
    if (activeViewState === 'list') {
        const unfiledCount = requests.filter(r => !r.isFiled).length;
        const bulkBtn = (isHR && unfiledCount > 1) ? `
            <button class="btn-primary bulk-archive-btn" style="margin-bottom: 20px; width: auto; font-size: 14px; padding: 10px 20px; background: var(--primary-gradient);">
                📂 Move All Unfiled to Archive Folders
            </button>
        ` : '';

        if (requests.length === 0) {
            content = `<p style="margin-top: 20px;">No requests in your archive yet.</p>`;
        } else {
            let rows = requests.slice().reverse().map(r => `
                <div class="request-card glass-panel" style="margin-top:10px;">
                    <div class="req-header">
                        <h3>${isHR ? r.employeeName + ' - ' : ''}${r.type} Leave</h3>
                        <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
                    </div>
                    <p><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
                    <p><strong>Department:</strong> ${r.department}</p>
                    <p><strong>Reason:</strong> ${r.reason}</p>
                    ${r.managerReason ? `<p class="denied-reason" style="border-left-color: ${r.status === 'Approved' ? '#4ade80' : '#ef4444'};"><strong>${r.status === 'Denied' ? "Manager's Reason" : "Manager Note"}:</strong> ${r.managerReason}</p>` : ''}
                    ${isHR ? `
                    <div class="req-actions" data-id="${r.id}" style="margin-top: 15px;">
                        <button class="delete-history-btn" style="padding: 8px 16px; border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.3); background: rgba(239, 68, 68, 0.1); color: #f87171; font-weight: 600; cursor: pointer;">Delete Record</button>
                        ${!r.isFiled ? `<button class="history-file-btn" style="padding: 8px 16px; border-radius: 8px; border: 1px solid rgba(139, 92, 246, 0.3); background: var(--primary-gradient); color: white; font-weight: 600; cursor: pointer;">Move to Archive Folder</button>` : ''}
                    </div>
                    ` : ''}
                </div>
            `).join('');
            content = `${bulkBtn}<div class="requests-container">${rows}</div>`;
        }
    } else {
        content = getHRProfileFoldersHTML();
    }
    
    return `
        <div class="hr-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2>${title}</h2>
            ${isHR ? `
            <div class="view-tabs">
                <button class="view-tab history-view-tab ${activeViewState === 'list' ? 'active' : ''}" data-view="list">History List</button>
                <button class="view-tab history-view-tab ${activeViewState === 'folders' ? 'active' : ''}" data-view="folders">Archive Folders</button>
            </div>
            ` : ''}
        </div>
        <p>${subTitle}</p>
        ${content}
    `;
};

function showEditHistoryModal(id) {
    const requests = getLeaveRequests();
    const req = requests.find(r => r.id === id);
    if (!req) return;

    let modal = document.getElementById('edit-history-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'edit-history-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-card glass-panel" style="background: rgba(15, 23, 42, 0.98); max-width: 600px;">
            <div class="modal-header">
                <h3>Edit History Record: ${req.employeeName}</h3>
                <button class="close-btn" onclick="document.getElementById('edit-history-modal').style.display='none'">&times;</button>
            </div>
            <form id="edit-history-form" class="dashboard-form" style="margin-top: 10px;">
                <div class="form-grid">
                    <div class="input-group">
                        <label>Leave Type</label>
                        <input type="text" id="edit-history-type" value="${req.type}" required>
                    </div>
                    <div class="input-group">
                        <label>Status</label>
                        <select id="edit-history-status" required>
                            <option value="Approved" ${req.status === 'Approved' ? 'selected' : ''}>Approved</option>
                            <option value="Denied" ${req.status === 'Denied' ? 'selected' : ''}>Denied</option>
                        </select>
                    </div>
                    <div class="input-group">
                        <label>Start Date</label>
                        <input type="date" id="edit-history-start" value="${req.startDate}" required>
                    </div>
                    <div class="input-group">
                        <label>End Date</label>
                        <input type="date" id="edit-history-end" value="${req.endDate}" required>
                    </div>
                    <div class="input-group full-width">
                        <label>Reason</label>
                        <textarea id="edit-history-reason" rows="3" required>${req.reason}</textarea>
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="margin-top: 20px;">Save Changes</button>
            </form>
        </div>
    `;
    modal.style.display = 'flex';

    document.getElementById('edit-history-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const updatedReqs = getLeaveRequests();
        const idx = updatedReqs.findIndex(r => r.id === id);
        if (idx !== -1) {
            updatedReqs[idx].type = document.getElementById('edit-history-type').value;
            updatedReqs[idx].status = document.getElementById('edit-history-status').value;
            updatedReqs[idx].startDate = document.getElementById('edit-history-start').value;
            updatedReqs[idx].endDate = document.getElementById('edit-history-end').value;
            updatedReqs[idx].reason = document.getElementById('edit-history-reason').value;
            
            saveLeaveRequests(updatedReqs);
            modal.style.display = 'none';
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            document.querySelector('.content-area').innerHTML = getEmployeeHistoryRequestsHTML(currentUser);
            alert("Record updated successfully.");
        }
    });
}

const getManagerRequestsHTML = () => {
    const requests = getLeaveRequests().filter(r => r.status === 'Pending');
    
    if (requests.length === 0) {
        return `<h2>Employee Request’s</h2><p>No pending employee requests to review at the moment.</p>`;
    }
    
    let rows = requests.reverse().map(r => `
        <div class="request-card glass-panel" style="margin-top:10px;">
            <div class="req-header">
                <div class="emp-meta">
                    <h3 style="margin-bottom: 4px;">${r.employeeName}</h3>
                    <p style="font-size: 13px; color: var(--primary-color); font-weight: 600;">${r.department} Department</p>
                </div>
                <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
            </div>
            <div class="req-body" style="margin-top: 15px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <p><strong>Type of leave:</strong> ${r.type}</p>
                <p><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
                <p class="full-width" style="grid-column: 1 / -1;"><strong>Reason:</strong> ${r.reason}</p>
            </div>
            <div class="req-actions" data-id="${r.id}" style="margin-top: 20px; display: flex; gap: 10px;">
                <button class="btn-approve" style="flex: 1; padding: 12px; background: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4); border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Approve</button>
                <button class="btn-deny" style="flex: 1; padding: 12px; background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Deny</button>
            </div>
        </div>
    `).join('');
    
    return `<h2>Employee Request’s</h2>
            <p>Review and process leave requests from all departments. Approved requests will automatically update employee leave balances and notify HR.</p>
            <div class="requests-container">${rows}</div>`;
};

// Function specifically for manager's own requests (they see everything: active and history)
const getManagerMyRequestsHTML = (currentUser) => {
    const requests = getLeaveRequests().filter(r => r.employeeName === currentUser.fullName);
    
    if (requests.length === 0) {
        return `<h2>My Request’s</h2><p>You haven't submitted any leave requests for yourself yet.</p>`;
    }
    
    let rows = requests.reverse().map(r => `
        <div class="request-card glass-panel" style="margin-top:10px;">
            <div class="req-header">
                <h3>${r.type} Leave</h3>
                <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
            </div>
            <p><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
            <p><strong>Reason:</strong> ${r.reason}</p>
            ${r.status !== 'Pending' ? `
                <div class="message-response" style="margin-top: 10px; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 8px; border-left: 4px solid ${r.status === 'Approved' ? '#4ade80' : '#f87171'};">
                    <p><strong>Status Update:</strong> Your request was ${r.status}</p>
                    ${r.managerReason ? `<p><strong>Manager/HR Note:</strong> ${r.managerReason}</p>` : ''}
                </div>
            ` : '<p style="font-style: italic; color: var(--text-secondary); margin-top: 10px;">Currently pending review...</p>'}
        </div>
    `).join('');
    
    return `<h2>My Request’s</h2>
            <p>Complete history of leave requests you have taken.</p>
            <div class="requests-container">${rows}</div>`;
};

// Manager actions are now handled by global event delegation above.

function processRequest(id, status, managerReason = '') {
    const requests = getLeaveRequests();
    const idx = requests.findIndex(r => r.id === id);
    if (idx !== -1) {
        requests[idx].status = status;
        requests[idx].managerReason = managerReason;
        requests[idx].employeeRead = false;
        saveLeaveRequests(requests);

        if (status === 'Approved') {
            const req = requests[idx];
            
            // Parse dates locally to avoid timezone shifting to previous day/year
            const [sYear, sMonth, sDay] = req.startDate.split('-');
            const [eYear, eMonth, eDay] = req.endDate.split('-');
            const startDate = new Date(sYear, sMonth - 1, sDay);
            const endDate = new Date(eYear, eMonth - 1, eDay);
            
            let daysTaken = 0;
            let current = new Date(startDate);
            while (current <= endDate) {
                const day = current.getDay();
                if (day !== 0 && day !== 6) daysTaken++;
                current.setDate(current.getDate() + 1);
            }
            if(daysTaken === 0) daysTaken = 1;

            const reqYear = sYear;
            window.directoryState = window.directoryState || { year: new Date().getFullYear().toString(), month: 'All' };
            const allDirData = getEmployeeDirectoryData(reqYear);
            
            const empIndex = allDirData.findIndex(e => e.name.toLowerCase().trim() === req.employeeName.toLowerCase().trim());
            if (empIndex !== -1) {
                allDirData[empIndex].daysOfLeave += daysTaken;
                allDirData[empIndex].dateLeave = req.startDate;
                saveEmployeeDirectoryData(reqYear, allDirData);
            } else {
                allDirData.unshift({
                    id: Date.now().toString(),
                    name: req.employeeName,
                    position: "Employee",
                    department: req.department,
                    dateLeave: req.startDate,
                    carryDays: 0,
                    employeeDays: 20,
                    daysOfLeave: daysTaken,
                    note: `Auto-added from Approved Request`
                });
                saveEmployeeDirectoryData(reqYear, allDirData);
            }
        }

        alert(`Request \${status} successfully. Copies sent to Employee and HR.`);
        const contentArea = document.querySelector('.content-area');
        if (contentArea.innerHTML.includes('Employee Requests (HR View)')) {
            contentArea.innerHTML = getHRRequestsHTML();
        } else {
            contentArea.innerHTML = getManagerRequestsHTML();
            bindManagerActions();
        }
    }
}

const getHRRequestsHTML = () => {
    const requests = getLeaveRequests();
    const activeViewState = window.hrViewState || 'list';
    
    let content = '';
    
    if (activeViewState === 'list') {
        const unfiledRequests = requests.filter(r => !r.isFiled);
        if (unfiledRequests.length === 0) {
            content = `<p style="margin-top: 20px;">No new unfiled requests in the system.</p>`;
        } else {
            let rows = unfiledRequests.slice().reverse().map(r => `
                <div class="request-card glass-panel" style="margin-top:10px;">
                    <div class="req-header">
                        <div class="emp-meta">
                            <h3 style="margin-bottom: 4px;">${r.employeeName}</h3>
                            <p style="font-size: 13px; color: var(--primary-color);">${r.department} Dept | ${r.type} Leave</p>
                        </div>
                        <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
                    </div>
                    <div class="req-body" style="margin-top: 15px;">
                        <p><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
                        <p style="margin-top: 8px;"><strong>Reason:</strong> ${r.reason}</p>
                        ${r.managerReason ? `<p class="denied-reason" style="margin-top: 10px; border-left-color: ${r.status === 'Approved' ? '#4ade80' : '#ef4444'};"><strong>Note:</strong> ${r.managerReason}</p>` : ''}
                        
                        <!-- Attachment Link Mockup -->
                        <div class="attachment-info" style="margin-top: 15px; padding: 10px; background: rgba(255,255,255,0.03); border-radius: 8px; display: flex; align-items: center; gap: 10px; border: 1px dashed rgba(255,255,255,0.1);">
                            <span style="font-size: 20px;">📄</span>
                            <div style="flex: 1;">
                                <p style="font-size: 12px; font-weight: 600;">leave_attachment_${r.id.slice(-4)}.pdf</p>
                                <p style="font-size: 11px; color: var(--text-secondary);">2.4 MB</p>
                            </div>
                            <button class="btn-primary" style="width: auto; padding: 6px 12px; font-size: 11px; background: rgba(139, 92, 246, 0.2); color: #a78bfa; border: 1px solid rgba(139, 92, 246, 0.4);" onclick="alert('Downloading attachment...')">Download</button>
                        </div>
                    </div>
                    <div class="req-actions" data-id="${r.id}" style="margin-top: 20px; display: flex; gap: 10px;">
                        ${r.status === 'Pending' ? `
                            <button class="btn-approve" style="flex: 1; padding: 8px; border-radius: 8px; border: 1px solid #4ade80; background: rgba(34, 197, 94, 0.1); color: #4ade80; font-weight: 600; cursor: pointer;">Approve</button>
                            <button class="btn-deny" style="flex: 1; padding: 8px; border-radius: 8px; border: 1px solid #f87171; background: rgba(239, 68, 68, 0.1); color: #f87171; font-weight: 600; cursor: pointer;">Deny</button>
                        ` : ''}
                        <button class="btn-file" style="flex: 1; padding: 8px; border-radius: 8px; border: 1px solid var(--primary-color); background: var(--primary-gradient); color: white; font-weight: 600; cursor: pointer;">Move to Archive</button>
                    </div>
                </div>
            `).join('');
            content = `<div class="requests-container">${rows}</div>`;
        }
    } else {
        content = getHRProfileFoldersHTML();
    }
    
    return `
        <div class="hr-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2>Employee Request’s</h2>
            <div class="view-tabs">
                <button class="view-tab ${activeViewState === 'list' ? 'active' : ''}" data-view="list">Requests List</button>
                <button class="view-tab ${activeViewState === 'folders' ? 'active' : ''}" data-view="folders">Profile Folders</button>
            </div>
        </div>
        <p>Monitor all leave requests. You can review reasons, download attachments, and archive records for permanent storage.</p>
        ${content}
    `;
};

const getHRProfileFoldersHTML = () => {
    const employees = getEmployeeDirectoryData(new Date().getFullYear().toString());
    const requests = getLeaveRequests();
    
    // Group employees by department
    const depts = {};
    employees.forEach(emp => {
        if (!depts[emp.department]) depts[emp.department] = [];
        depts[emp.department].push(emp);
    });

    if (Object.keys(depts).length === 0) {
        return `<p style="margin-top: 20px;">No employee data available to create folders.</p>`;
    }

    let deptHTML = Object.keys(depts).sort().map(dept => {
        const empFolders = depts[dept].sort((a,b) => a.name.localeCompare(b.name)).map(emp => {
            const empRequestCount = requests.filter(r => r.employeeName === emp.name && r.isFiled).length;
            return `
                <div class="folder-card" data-name="${emp.name}">
                    <div class="folder-icon">📂</div>
                    <div class="folder-name">${emp.name}</div>
                    ${empRequestCount > 0 ? `<div class="folder-count">${empRequestCount}</div>` : ''}
                </div>
            `;
        }).join('');

        return `
            <div class="dept-group">
                <div class="dept-title">
                    <span>📁</span>
                    ${dept} Department
                </div>
                <div class="folders-grid">
                    ${empFolders}
                </div>
            </div>
        `;
    }).join('');

    return `<div class="folders-section">${deptHTML}</div>`;
};

function showEmployeeProfileModal(empName) {
    const requests = getLeaveRequests().filter(r => r.employeeName === empName && r.isFiled);
    
    let content = '';
    if (requests.length === 0) {
        content = `<p style="color: var(--text-secondary); text-align: center; padding: 40px 0;">No filed requests in this profile.</p>`;
    } else {
        content = requests.reverse().map(r => `
            <div class="request-card" style="background: rgba(255,255,255,0.03); margin-bottom: 10px; border: 1px solid rgba(255,255,255,0.05);">
                <div class="req-header">
                    <h4 style="color: white; font-size: 15px;">${r.type} Leave</h4>
                    <span class="badge ${r.status.toLowerCase()}">${r.status}</span>
                </div>
                <p style="font-size: 13px;"><strong>Dates:</strong> ${r.startDate} to ${r.endDate}</p>
                <p style="font-size: 13px;"><strong>Reason:</strong> ${r.reason}</p>
                ${r.status === 'Denied' ? `<p class="denied-reason" style="font-size: 12px; margin-top: 8px;"><strong>Manager's Reason:</strong> ${r.managerReason}</p>` : ''}
            </div>
        `).join('');
    }

    // Reuse or create a modal container
    let modal = document.getElementById('profile-folder-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'profile-folder-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-card glass-panel" style="background: rgba(15, 23, 42, 0.98); max-width: 500px;">
            <div class="modal-header">
                <h3>Employee Profile: ${empName}</h3>
                <button class="close-btn" onclick="document.getElementById('profile-folder-modal').style.display='none'">&times;</button>
            </div>
            <div style="max-height: 400px; overflow-y: auto; padding-right: 5px;">
                <h4 style="margin-bottom: 15px; color: var(--text-secondary); font-size: 14px;">Filed Requests Archive</h4>
                ${content}
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

window.directoryState = window.directoryState || {
    year: new Date().getFullYear().toString(),
    month: 'All'
};

const getEmployeeDirectoryData = (year) => {
    let allData = JSON.parse(localStorage.getItem('employeeDirectoryYears'));
    if (!allData) {
        let oldData = JSON.parse(localStorage.getItem('employeeDirectory'));
        if (!oldData) {
            oldData = [
                { id: "1", name: "John Doe", position: "Senior Engineer", department: "Engineering", dateOfCreation: "2022-01-15", dateLeave: "2026-06-15", carryDays: 5, employeeDays: 20, daysOfLeave: 10, note: "Approved for June" },
                { id: "2", name: "Jane Smith", position: "Product Manager", department: "Product", dateOfCreation: "2021-05-10", dateLeave: "2026-05-10", carryDays: 2, employeeDays: 22, daysOfLeave: 5, note: "Requires update" },
                { id: "3", name: "Mike Johnson", position: "QA Tester", department: "Engineering", dateOfCreation: "2023-08-01", dateLeave: "2026-08-01", carryDays: 0, employeeDays: 20, daysOfLeave: 0, note: "No leaves taken" },
                { id: "4", name: "Sarah Williams", position: "Designer", department: "Design", dateOfCreation: "2020-04-20", dateLeave: "2026-04-20", carryDays: 4, employeeDays: 20, daysOfLeave: 15, note: "Maternity incoming" },
                { id: "5", name: "Employee User", position: "Team Member", department: "Marketing", dateOfCreation: "2024-02-15", dateLeave: "-", carryDays: 3, employeeDays: 20, daysOfLeave: 2, note: "Standard setup" }
            ];
        } else {
            oldData = oldData.map((emp, i) => ({...emp, id: emp.id || Date.now().toString() + i}));
        }
        allData = { "2026": oldData };
        localStorage.setItem('employeeDirectoryYears', JSON.stringify(allData));
    }
    
    if (!allData[year]) {
        let yearInt = parseInt(year);
        let prevYear = (yearInt - 1).toString();
        
        // If it's the start year 2026, we don't rollover from previous year
        if (yearInt === 2026) {
            allData[year] = allData["2026"] || []; 
        } else if (allData[prevYear]) {
            allData[year] = allData[prevYear].map(emp => {
                // Rollover: carry date (new) = remaining days (old)
                const remaining = (emp.carryDays + emp.employeeDays) - emp.daysOfLeave;
                return {
                    ...emp,
                    id: Date.now().toString() + Math.random(),
                    dateLeave: "-", // Reset taken days for new year
                    carryDays: remaining > 0 ? remaining : 0,
                    employeeDays: 20,
                    daysOfLeave: 0,
                    note: `Rolled over from ${prevYear}`
                };
            });
        } else {
            allData[year] = []; 
        }
        localStorage.setItem('employeeDirectoryYears', JSON.stringify(allData));
    }
    return allData[year];
};

const saveEmployeeDirectoryData = (year, data) => {
    let allData = JSON.parse(localStorage.getItem('employeeDirectoryYears')) || {};
    allData[year] = data;
    localStorage.setItem('employeeDirectoryYears', JSON.stringify(allData));
};

const getHREmployeeDirectoryHTML = () => {
    const year = window.directoryState.year || '2026';
    const month = window.directoryState.month || 'All';
    let employees = getEmployeeDirectoryData(year);
    
    if (month !== "All") {
        employees = employees.filter(emp => {
            if (emp.dateLeave === "-") return false;
            const [sYear, sMonth, sDay] = emp.dateLeave.split('-');
            return parseInt(sMonth).toString() === month;
        });
    }

    // Generate Year Options 2026-2050
    let yearOptions = '';
    for (let y = 2026; y <= 2050; y++) {
        yearOptions += `<option value="${y}" ${year === y.toString() ? 'selected' : ''}>${y}</option>`;
    }

    let rows = employees.map((emp) => {
        const remainingDays = (emp.carryDays + emp.employeeDays) - emp.daysOfLeave;
        const statusClass = remainingDays < 5 ? 'denied' : (remainingDays > 15 ? 'approved' : 'pending');
        return `
            <tr>
                <td><strong>${emp.name}</strong></td>
                <td>${emp.position}</td>
                <td>${emp.dateLeave || '-'}</td>
                <td>${emp.carryDays}</td>
                <td>${emp.employeeDays}</td>
                <td><span class="badge ${statusClass}">${remainingDays}</span></td>
                <td><span class="directory-note">${emp.note}</span></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="action-btn edit-btn" data-id="${emp.id}" title="Edit">✏️</button>
                        <button class="action-btn delete-btn" data-id="${emp.id}" title="Delete">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    return `
        <div class="directory-header" style="flex-wrap: wrap; gap: 15px;">
            <h2>Employee directory</h2>
            
            <div class="table-filters" style="display: flex; gap: 10px; align-items: center; background: rgba(0,0,0,0.2); padding: 5px 15px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
                <label style="color: white; font-size: 13px;">Year:</label>
                <select id="filter-year" class="glass-select">
                    ${yearOptions}
                </select>
                
                <label style="color: white; font-size: 13px; margin-left: 10px;">Month:</label>
                <select id="filter-month" class="glass-select">
                    <option value="All" ${month==='All'?'selected':''}>All Months</option>
                    <option value="1" ${month==='1'?'selected':''}>January</option>
                    <option value="2" ${month==='2'?'selected':''}>February</option>
                    <option value="3" ${month==='3'?'selected':''}>March</option>
                    <option value="4" ${month==='4'?'selected':''}>April</option>
                    <option value="5" ${month==='5'?'selected':''}>May</option>
                    <option value="6" ${month==='6'?'selected':''}>June</option>
                    <option value="7" ${month==='7'?'selected':''}>July</option>
                    <option value="8" ${month==='8'?'selected':''}>August</option>
                    <option value="9" ${month==='9'?'selected':''}>September</option>
                    <option value="10" ${month==='10'?'selected':''}>October</option>
                    <option value="11" ${month==='11'?'selected':''}>November</option>
                    <option value="12" ${month==='12'?'selected':''}>December</option>
                </select>
            </div>

            <div style="display: flex; gap: 10px;">
                <button id="export-pdf-btn" class="btn-primary" style="padding: 8px 16px; font-size: 14px; width: auto; background: rgba(239, 68, 68, 0.8);">Export PDF</button>
                <button id="export-csv-btn" class="btn-primary" style="padding: 8px 16px; font-size: 14px; width: auto; background: rgba(34, 197, 94, 0.8);">Export Excel (CSV)</button>
                <button id="add-employee-btn" class="btn-primary" style="padding: 8px 16px; font-size: 14px; width: auto;">+ Add Employee</button>
            </div>
        </div>
        <p>Manage employee leave records from 2026 to 2050. Carry days are automatically rolled over each year.</p>
        
        <div class="table-container glass-panel" style="margin-top: 24px; overflow-x: auto; padding: 0;">
            <table class="dashboard-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>position</th>
                        <th>date of leave</th>
                        <th>carry date</th>
                        <th>the days have</th>
                        <th>remaing days</th>
                        <th>note</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </div>

        <div id="add-employee-modal" class="modal-overlay" style="display: none;">
            <div class="modal-card glass-panel" style="background: rgba(15, 23, 42, 0.95);">
                <div class="modal-header">
                    <h3 id="modal-title">Add New Employee</h3>
                    <button id="close-modal-btn" class="close-btn">&times;</button>
                </div>
                <input type="hidden" id="dir-edit-id" value="-1">
                <form id="add-employee-form" class="dashboard-form" style="margin-top: 10px;">
                    <div class="form-grid">
                        <div class="input-group">
                            <label>Name</label>
                            <input type="text" id="dir-name" required>
                        </div>
                        <div class="input-group">
                            <label>position</label>
                            <input type="text" id="dir-position" required>
                        </div>
                        <div class="input-group">
                            <label>Department</label>
                            <input type="text" id="dir-department" required>
                        </div>
                        <div class="input-group">
                            <label>date of leave (Last Taken)</label>
                            <input type="date" id="dir-dateleave" required>
                        </div>
                        <div class="input-group">
                            <label>carry date</label>
                            <input type="number" id="dir-carry" value="0" min="0" required>
                        </div>
                        <div class="input-group">
                            <label>the days have</label>
                            <input type="number" id="dir-empdays" value="20" min="0" required>
                        </div>
                        <div class="input-group">
                            <label>Days already taken</label>
                            <input type="number" id="dir-taken" value="0" min="0" required>
                        </div>
                        <div class="input-group full-width">
                            <label>note</label>
                            <input type="text" id="dir-note" placeholder="Optional">
                        </div>
                    </div>
                    <button type="submit" class="btn-primary" style="margin-top: 20px;">Save Employee</button>
                </form>
            </div>
        </div>
    `;
};

function bindDirectoryActions() {
    const filterYear = document.getElementById('filter-year');
    const filterMonth = document.getElementById('filter-month');
    
    if (filterYear) {
        filterYear.addEventListener('change', (e) => {
            window.directoryState.year = e.target.value;
            document.querySelector('.content-area').innerHTML = getHREmployeeDirectoryHTML();
            bindDirectoryActions();
        });
    }

    if (filterMonth) {
        filterMonth.addEventListener('change', (e) => {
            window.directoryState.month = e.target.value;
            document.querySelector('.content-area').innerHTML = getHREmployeeDirectoryHTML();
            bindDirectoryActions();
        });
    }

    const btnCSV = document.getElementById('export-csv-btn');
    const btnPDF = document.getElementById('export-pdf-btn');

    if (btnCSV) {
        btnCSV.addEventListener('click', () => {
            const table = document.querySelector('.dashboard-table');
            if (!table) return;
            
            let csv = [];
            const rows = table.querySelectorAll('tr');
            
            for (let i = 0; i < rows.length; i++) {
                let row = [], cols = rows[i].querySelectorAll('td, th');
                for (let j = 0; j < cols.length; j++) {
                    let data = cols[j].innerText.replace(/"/g, '""');
                    row.push('"' + data + '"');
                }
                csv.push(row.join(','));
            }
            
            const csvFile = new Blob([csv.join('\n')], { type: 'text/csv' });
            const downloadLink = document.createElement('a');
            downloadLink.download = 'employee_directory.csv';
            downloadLink.href = window.URL.createObjectURL(csvFile);
            downloadLink.style.display = 'none';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        });
    }

    if (btnPDF) {
        btnPDF.addEventListener('click', () => {
            window.print();
        });
    }

    const addBtn = document.getElementById('add-employee-btn');
    const modal = document.getElementById('add-employee-modal');
    const closeBtn = document.getElementById('close-modal-btn');
    const form = document.getElementById('add-employee-form');

    if (addBtn && modal) {
        addBtn.addEventListener('click', () => {
            document.getElementById('modal-title').textContent = 'Add New Employee';
            document.getElementById('dir-edit-id').value = '-1';
            form.reset();
            modal.style.display = 'flex';
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.style.display = 'none');
    }

    const tableContainer = document.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-btn');
            const deleteBtn = e.target.closest('.delete-btn');
            const data = getEmployeeDirectoryData(window.directoryState.year);

            if (editBtn) {
                const id = editBtn.dataset.id;
                const emp = data.find(e => e.id === id);
                if(emp) {
                    document.getElementById('modal-title').textContent = 'Edit Employee';
                    document.getElementById('dir-edit-id').value = id;
                    
                    document.getElementById('dir-name').value = emp.name;
                    document.getElementById('dir-position').value = emp.position;
                    document.getElementById('dir-department').value = emp.department;
                    document.getElementById('dir-dateleave').value = (emp.dateLeave && emp.dateLeave !== '-') ? emp.dateLeave : '';
                    document.getElementById('dir-carry').value = emp.carryDays;
                    document.getElementById('dir-empdays').value = emp.employeeDays;
                    document.getElementById('dir-taken').value = emp.daysOfLeave;
                    document.getElementById('dir-note').value = emp.note;
                    
                    modal.style.display = 'flex';
                }
            }

            if (deleteBtn) {
                const id = deleteBtn.dataset.id;
                const index = data.findIndex(e => e.id === id);
                if (index !== -1 && confirm(`Are you sure you want to delete ${data[index].name}?`)) {
                    data.splice(index, 1);
                    saveEmployeeDirectoryData(window.directoryState.year, data);
                    document.querySelector('.content-area').innerHTML = getHREmployeeDirectoryHTML();
                    bindDirectoryActions();
                }
            }
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const editId = document.getElementById('dir-edit-id').value;
            const newEmp = {
                id: editId !== '-1' ? editId : Date.now().toString(),
                name: document.getElementById('dir-name').value,
                position: document.getElementById('dir-position').value,
                department: document.getElementById('dir-department').value,
                dateLeave: document.getElementById('dir-dateleave').value || "-",
                carryDays: parseInt(document.getElementById('dir-carry').value) || 0,
                employeeDays: parseInt(document.getElementById('dir-empdays').value) || 0,
                daysOfLeave: parseInt(document.getElementById('dir-taken').value) || 0,
                note: document.getElementById('dir-note').value || ""
            };

            const data = getEmployeeDirectoryData(window.directoryState.year);
            
            if (editId !== '-1') {
                const index = data.findIndex(e => e.id === editId);
                if (index !== -1) data[index] = newEmp;
            } else {
                data.unshift(newEmp);
            }
            saveEmployeeDirectoryData(window.directoryState.year, data);

            modal.style.display = 'none';
            document.querySelector('.content-area').innerHTML = getHREmployeeDirectoryHTML();
            bindDirectoryActions();
        });
    }
}
