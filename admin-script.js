// Admin Dashboard Script
// Handles admin dashboard initialization and data population

let revenueChart = null;
let bookingsChart = null;
let lastCheckedTime = localStorage.getItem('adminLastChecked') || 0;

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    
    if (isLoggedIn) {
        showDashboard();
        initializeAdminDashboard();
    } else {
        showLoginPage();
        setupLoginForm();
    }
});

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleAdminLogin();
    });
}

function handleAdminLogin() {
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Simple validation (in production, this would be server-side)
    if (email === 'admin@routelink.com' && password === "1234") {
        // Store login state
        sessionStorage.setItem('adminLoggedIn', 'true');
        if (rememberMe) {
            localStorage.setItem('adminEmail', email);
        }
        
        // Show dashboard
        showDashboard();
        initializeAdminDashboard();
    } else {
        alert('Please enter valid credentials');
    }
}

function showLoginPage() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('dashboardPage').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('dashboardPage').style.display = 'flex';
}

function logoutAdmin() {
    sessionStorage.removeItem('adminLoggedIn');
    showLoginPage();
    document.getElementById('loginForm').reset();
    alert("Admin logged out")
    window.location.href = 'index.html'
}

function initializeAdminDashboard() {
    setupNavigation();
    setupMenuToggle();
    setupNotifications();
    updateDashboard();
}

function setupMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sideNav = document.getElementById('sideNav');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sideNav.classList.toggle('active');
        });
        
        // Close menu when a link is clicked
        sideNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                sideNav.classList.remove('active');
            });
        });
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.side-nav a');
    const sectionTitle = document.getElementById('section-title');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Hide all sections
            const sections = document.querySelectorAll('.content-section');
            sections.forEach(s => s.style.display = 'none');
            
            // Show selected section
            const selectedSection = document.getElementById(section + '-section');
            if (selectedSection) {
                selectedSection.style.display = 'block';
            }
            
            // Update title
            const titles = {
                dashboard: 'Admin Overview',
                users: 'Users Management',
                organizers: 'Organizers Management',
                trips: 'Available Trips',
                earnings: 'Platform Earnings',
                settings: 'Settings'
            };
            sectionTitle.textContent = titles[section] || 'Admin Dashboard';
            
            // Load section-specific data
            if (section === 'dashboard') {
                updateDashboard();
            } else if (section === 'users') {
                populateUserTable();
            } else if (section === 'organizers') {
                populateOrganizerTable();
            } else if (section === 'trips') {
                populateTripsTable();
            } else if (section === 'earnings') {
                populateEarningsTable();
            }
        });
    });
}

function updateDashboard() {
    updateUserStatistics();
    updateTripStatistics();
    updateRevenueStatistics();
    initializeCharts();
}

function updateUserStatistics() {
    const users = getAllUsers();
    const travellerCount = users.filter(user => user.role === 'traveller').length;
    const organizerCount = users.filter(user => user.role === 'organizer').length;
    
    document.getElementById('total-users-count').textContent = travellerCount;
    document.getElementById('total-organizers-count').textContent = organizerCount;
}

function updateTripStatistics() {
    const trips = getTrips();
    document.getElementById('total-trips-count').textContent = trips.length;
}

function updateRevenueStatistics() {
    const bookings = getBookings();
    const totalRevenue = bookings.reduce((sum, booking) => {
        const amount = parseInt(booking.totalAmount) || 0;
        return sum + amount;
    }, 0);
    
    document.getElementById('total-revenue-count').textContent = '₦' + totalRevenue.toLocaleString();
}

function populateUserTable() {
    const users = getAllUsers();
    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #999;">No users registered yet</td></tr>';
        return;
    }

    users.filter(u => u.role === 'traveller').forEach((user, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${user.fullName || user.fullname || user.name || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td><span class="status-badge active">Traveller</span></td>
            <td>
                <button class="action-btn" onclick="viewUserDetails('${user.email}')">View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function populateOrganizerTable() {
    const users = getAllUsers();
    const tbody = document.getElementById('organizers-tbody');
    tbody.innerHTML = '';

    const organizers = users.filter(u => u.role === 'organizer');
    
    if (organizers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">No organizers registered yet</td></tr>';
        return;
    }

    organizers.forEach((org, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${org.companyName || 'N/A'}</td>
            <td>${org.email || 'N/A'}</td>
            <td>${org.phone || 'N/A'}</td>
            <td>${org.license || 'N/A'}</td>
            <td>
                <button class="action-btn" onclick="viewOrganizerDetails('${org.email}')">View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function populateTripsTable() {
    const trips = getTrips();
    const tbody = document.getElementById('trips-tbody');
    tbody.innerHTML = '';

    if (trips.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px; color: #999;">No trips available yet</td></tr>';
        return;
    }

    trips.forEach((trip, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${trip.route || 'N/A'}</td>
            <td>${trip.date || 'N/A'}</td>
            <td>${trip.time || 'N/A'}</td>
            <td>₦${trip.price ? parseInt(trip.price).toLocaleString() : '0'}</td>
            <td>${trip.seats || 'N/A'}</td>
            <td>${trip.organizerId || 'N/A'}</td>
            <td><span class="status-badge active">${trip.status || 'Active'}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function populateEarningsTable() {
    const bookings = getBookings();
    const trips = getTrips();
    
    // Calculate earnings summary
    const totalRevenue = bookings.reduce((sum, b) => sum + (parseInt(b.totalAmount) || 0), 0);
    const confirmedBookings = bookings.filter(b => b.bookingStatus === 'Confirmed').length;
    const pendingBookings = bookings.filter(b => b.bookingStatus === 'Pending').length;
    
    // Populate summary cards
    const summaryDiv = document.getElementById('earnings-summary');
    summaryDiv.innerHTML = `
        <div class="summary-card">
            <p>Total Revenue</p>
            <h3>₦${totalRevenue.toLocaleString()}</h3>
        </div>
        <div class="summary-card">
            <p>Confirmed Bookings</p>
            <h3>${confirmedBookings}</h3>
        </div>
        <div class="summary-card">
            <p>Pending Bookings</p>
            <h3>${pendingBookings}</h3>
        </div>
        <div class="summary-card">
            <p>Total Transactions</p>
            <h3>${bookings.length}</h3>
        </div>
    `;
    
    // Populate earnings table
    const tbody = document.getElementById('earnings-tbody');
    tbody.innerHTML = '';

    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">No bookings yet</td></tr>';
        return;
    }

    bookings.forEach((booking, index) => {
        const row = document.createElement('tr');
        const statusClass = booking.bookingStatus === 'Confirmed' ? 'confirmed' : 'pending';
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${booking.bookingDate || 'N/A'}</td>
            <td>${booking.route || 'N/A'}</td>
            <td>${booking.passengerName || 'N/A'}</td>
            <td>₦${booking.totalAmount ? parseInt(booking.totalAmount).toLocaleString() : '0'}</td>
            <td><span class="status-badge ${statusClass}">${booking.bookingStatus || 'Pending'}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function initializeCharts() {
    const bookings = getBookings();
    
    // Calculate monthly revenue
    const monthlyData = calculateMonthlyRevenue(bookings);
    
    // Revenue chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx && revenueCtx.getContext) {
        if (revenueChart) revenueChart.destroy();
        
        revenueChart = new Chart(revenueCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: monthlyData.labels,
                datasets: [{
                    label: 'Revenue',
                    data: monthlyData.data,
                    borderColor: '#f39c12',
                    backgroundColor: 'rgba(243, 156, 18, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { 
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }
    
    // Bookings chart (by status)
    const bookingsCtx = document.getElementById('bookingsChart');
    if (bookingsCtx && bookingsCtx.getContext) {
        if (bookingsChart) bookingsChart.destroy();
        
        const confirmedCount = bookings.filter(b => b.bookingStatus === 'Confirmed').length;
        const pendingCount = bookings.filter(b => b.bookingStatus === 'Pending').length;
        
        bookingsChart = new Chart(bookingsCtx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Confirmed', 'Pending'],
                datasets: [{
                    data: [confirmedCount, pendingCount],
                    backgroundColor: ['#10b981', '#fbbf24'],
                    borderColor: ['#065f46', '#b45309']
                }]
            },
            options: { 
                responsive: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
}

function calculateMonthlyRevenue(bookings) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenue = new Array(12).fill(0);
    
    bookings.forEach(booking => {
        try {
            const date = new Date(booking.bookingDate);
            const month = date.getMonth();
            const amount = parseInt(booking.totalAmount) || 0;
            monthlyRevenue[month] += amount;
        } catch (e) {
            // Skip invalid dates
        }
    });
    
    return {
        labels: months,
        data: monthlyRevenue
    };
}

function getAllUsers() {
    const registryData = localStorage.getItem('routelinkUsersRegistry');
    
    if (!registryData) {
        return [];
    }
    
    try {
        const users = JSON.parse(registryData);
        return Array.isArray(users) ? users : [];
    } catch (error) {
        console.error('Error parsing users registry:', error);
        return [];
    }
}

function getTrips() {
    try {
        return JSON.parse(localStorage.getItem('routelinkTrips')) || [];
    } catch (error) {
        console.error('Error parsing trips:', error);
        return [];
    }
}

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem('routelinkBookings')) || [];
    } catch (error) {
        console.error('Error parsing bookings:', error);
        return [];
    }
}

function viewUserDetails(email) {
    const users = getAllUsers();
    const user = users.find(u => u.email === email);
    
    if (user) {
        const userName = user.fullName || user.fullname || user.name || 'N/A';
        alert(`
User Details:
Name: ${userName}
Email: ${user.email || 'N/A'}
Role: Traveller
Registered: ${user.registeredDate || 'N/A'}
        `);
    }
}

function viewOrganizerDetails(email) {
    const users = getAllUsers();
    const org = users.find(u => u.email === email && u.role === 'organizer');
    
    if (org) {
        alert(`
Organizer Details:
Company: ${org.companyName || 'N/A'}
Email: ${org.email || 'N/A'}
Phone: ${org.phone || 'N/A'}
License: ${org.license || 'N/A'}
Registered: ${org.registeredDate || 'N/A'}
        `);
    }
}

function setupNotifications() {
    // Initialize adminLastChecked if not set (first time visiting)
    if (!localStorage.getItem('adminLastChecked')) {
        localStorage.setItem('adminLastChecked', '0');
    }
    
    const notificationBell = document.querySelector('.notification-bell');
    
    if (notificationBell) {
        notificationBell.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showNotificationsPage();
        });
    }
    
    updateNotificationCounts();
}

function showNotificationsPage() {
    const navLinks = document.querySelectorAll('.side-nav a');
    const sectionTitle = document.getElementById('section-title');
    const sections = document.querySelectorAll('.content-section');
    
    // Hide all sections
    sections.forEach(s => s.style.display = 'none');
    
    // Show notifications section
    const notificationsSection = document.getElementById('notifications-section');
    if (notificationsSection) {
        notificationsSection.style.display = 'block';
    }
    
    // Remove active from all nav links
    navLinks.forEach(l => l.classList.remove('active'));
    
    // Update title
    sectionTitle.textContent = 'Activity Notifications';
    
    // Populate notifications FIRST (before marking as checked)
    populateNotificationsFeed();
    
    // THEN mark as checked and update count (red badge becomes 0)
    localStorage.setItem('adminLastChecked', Date.now().toString());
    updateNotificationCounts();
}


function populateNotificationsFeed() {
    const notificationsList = document.getElementById('notifications-list');
    const notifications = generateNotifications();
    
    if (notifications.length === 0) {
        notificationsList.innerHTML = `
            <div class="notification-empty">
                <i class="fa-solid fa-bell-slash"></i>
                <p>No new notifications</p>
            </div>
        `;
        return;
    }
    
    // Clear the list
    notificationsList.innerHTML = '';
    
    // Add each notification
    notifications.forEach(notif => {
        const notifDiv = document.createElement('div');
        notifDiv.className = 'notification-item';
        notifDiv.innerHTML = `
            <i class="${notif.icon}"></i>
            <div class="notification-item-content">
                <p>${notif.message}</p>
                <small>${notif.time}</small>
            </div>
        `;
        notificationsList.appendChild(notifDiv);
    });
}

function generateNotifications() {
    const notifications = [];
    const users = getAllUsers();
    const trips = getTrips();
    const bookings = getBookings();
    
    let lastChecked = parseInt(localStorage.getItem('adminLastChecked')) || (Date.now() - 24 * 60 * 60 * 1000);
    
    // Add new users
    users.forEach(u => {
        if (u.role === 'traveller') {
            const userTime = u.timestamp || (new Date(u.registeredDate).getTime() || 0);
            if (userTime > lastChecked) {
                notifications.push({
                    icon: 'fa-solid fa-user-plus',
                    message: `New user <strong>${u.email}</strong> just registered.`,
                    time: new Date(userTime).toLocaleString(),
                    timestamp: userTime
                });
            }
        }
    });
    
    // Add new organizers
    users.forEach(u => {
        if (u.role === 'organizer') {
            const userTime = u.timestamp || (new Date(u.registeredDate).getTime() || 0);
            if (userTime > lastChecked) {
                notifications.push({
                    icon: 'fa-solid fa-building',
                    message: `Organizer <strong>${u.companyName}</strong> just registered.`,
                    time: new Date(userTime).toLocaleString(),
                    timestamp: userTime
                });
            }
        }
    });
    
    // Add new trips
    trips.forEach(t => {
        const tripTime = parseInt(t.id) || 0;
        if (tripTime > lastChecked) {
            const organizerEmail = t.organizerId || 'Unknown';
            notifications.push({
                icon: 'fa-solid fa-route',
                message: `A new trip from <strong>${t.from} to ${t.to}</strong> just added by organizer <strong>${organizerEmail}</strong>.`,
                time: new Date(tripTime).toLocaleString(),
                timestamp: tripTime
            });
        }
    });
    
    // Add new bookings
    bookings.forEach(b => {
        const bookTime = b.timestamp || (b.bookingDate ? new Date(b.bookingDate).getTime() : 0) || 0;
        if (bookTime > lastChecked) {
            const seatCount = b.seatCount || b.seatPreference || 1;
            notifications.push({
                icon: 'fa-solid fa-ticket',
                message: `User <strong>${b.passengerEmail}</strong> just booked <strong>${seatCount} seat${seatCount > 1 ? 's' : ''}</strong> in the trip from <strong>${b.route}</strong>.`,
                time: new Date(bookTime).toLocaleString(),
                timestamp: bookTime
            });
        }
    });
    
    // Sort by timestamp (newest first)
    return notifications.sort((a, b) => b.timestamp - a.timestamp);
}

function clearNotifications() {
    localStorage.setItem('adminLastChecked', Date.now().toString());
    updateNotificationCounts();
    populateNotificationsFeed();
}

function updateNotificationCounts() {
    const users = getAllUsers();
    const trips = getTrips();
    const bookings = getBookings();
    
    let lastChecked = parseInt(localStorage.getItem('adminLastChecked')) || (Date.now() - 24 * 60 * 60 * 1000);
    
    // Count new users (travellers)
    const newUsers = users.filter(u => {
        if (u.role !== 'traveller') return false;
        const userTime = u.timestamp || (new Date(u.registeredDate).getTime() || 0);
        return userTime > lastChecked;
    }).length;
    
    // Count new organizers
    const newOrganizers = users.filter(u => {
        if (u.role !== 'organizer') return false;
        const userTime = u.timestamp || (new Date(u.registeredDate).getTime() || 0);
        return userTime > lastChecked;
    }).length;
    
    // Count new trips
    const newTrips = trips.filter(t => {
        const tripTime = parseInt(t.id) || 0;
        return tripTime > lastChecked;
    }).length;
    
    // Count new bookings
    const newBookings = bookings.filter(b => {
        const bookTime = b.timestamp || (b.bookingDate ? new Date(b.bookingDate).getTime() : 0) || 0;
        return bookTime > lastChecked;
    }).length;
    
    const totalNotifications = newUsers + newOrganizers + newTrips + newBookings;
    
    // Update badge count
    const badgeElement = document.getElementById('notification-count');
    if (badgeElement) {
        badgeElement.textContent = totalNotifications;
    }
}

function printEarningsReport() {
    // Create a new window for printing
    const printWindow = window.open('', '', 'width=800,height=600');
    
    const bookings = getBookings();
    const totalRevenue = bookings.reduce((sum, b) => sum + (parseInt(b.totalAmount) || 0), 0);
    const confirmedBookings = bookings.filter(b => b.bookingStatus === 'Confirmed').length;
    const pendingBookings = bookings.filter(b => b.bookingStatus === 'Pending').length;
    
    // Generate HTML for print
    const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Platform Earnings Report - RouteLink</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { margin: 0; color: #f39c12; }
                .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
                .summary-item { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
                .summary-item h3 { margin: 0 0 10px; color: #333; }
                .summary-item p { margin: 0; font-size: 24px; font-weight: bold; color: #f39c12; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th { background: #f39c12; color: white; padding: 12px; text-align: left; }
                td { padding: 10px; border-bottom: 1px solid #ddd; }
                tr:nth-child(even) { background: #f9f9f9; }
                .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>RouteLink</h1>
                <h2>Platform Earnings Report</h2>
                <p>Generated on ${new Date().toLocaleString()}</p>
            </div>
            
            <div class="summary">
                <div class="summary-item">
                    <h3>Total Revenue</h3>
                    <p>₦${totalRevenue.toLocaleString()}</p>
                </div>
                <div class="summary-item">
                    <h3>Confirmed Bookings</h3>
                    <p>${confirmedBookings}</p>
                </div>
                <div class="summary-item">
                    <h3>Pending Bookings</h3>
                    <p>${pendingBookings}</p>
                </div>
            </div>
            
            <h3>Detailed Transactions</h3>
            <table>
                <tr>
                    <th>Date</th>
                    <th>Route</th>
                    <th>Passenger</th>
                    <th>Amount</th>
                    <th>Status</th>
                </tr>
                ${bookings.map(b => `
                    <tr>
                        <td>${b.bookingDate || 'N/A'}</td>
                        <td>${b.route || 'N/A'}</td>
                        <td>${b.passengerName || 'N/A'}</td>
                        <td>₦${(parseInt(b.totalAmount) || 0).toLocaleString()}</td>
                        <td>${b.bookingStatus || 'Pending'}</td>
                    </tr>
                `).join('')}
            </table>
            
            <div class="footer">
                <p>This report is confidential and for RouteLink Admin use only.</p>
            </div>
            
            <script>
                window.print();
                window.close();
            </script>
        </body>
        </html>
    `;
    
    printWindow.document.write(printHTML);
    printWindow.document.close();
}

// Refresh statistics periodically (every 10 seconds)
setInterval(() => {
    updateUserStatistics();
    updateTripStatistics();
    updateRevenueStatistics();
    updateNotificationCounts();
}, 10000);
