// Organizer script: save trips, render trips, and view bookings for each trip
document.addEventListener('DOMContentLoaded', () => {
    // ============ MOBILE NAVIGATION CLICK-TO-EXPAND ============

    // Handle mobile navigation icon click
    const sideNavLinks = document.querySelectorAll(".side-nav a");
    sideNavLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            // Only expand on mobile (480px or less)
            if (window.innerWidth <= 480) {
                // Allow default behavior for nav-links, only expand text-only links
                const isNavLink = link.classList.contains('nav-link');
                if (!isNavLink) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Toggle expanded state
                    link.classList.toggle("expanded");
                    
                    // Close other expanded items
                    sideNavLinks.forEach(otherLink => {
                        if (otherLink !== link && otherLink.classList.contains("expanded")) {
                            otherLink.classList.remove("expanded");
                        }
                    });
                }
            }
        });
    });

    // Close expanded nav items when clicking outside
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".side-nav")) {
            sideNavLinks.forEach(link => {
                if (link.classList.contains("expanded")) {
                    link.classList.remove("expanded");
                }
            });
        }
    });

    const tripForm = document.querySelector('.trip-form');
    const tripsTbody = document.getElementById('trips-tbody');
    const bookingsTbody = document.getElementById('bookings-tbody');
    const viewModal = document.getElementById('viewBookingsModal');
    const bookingsList = document.getElementById('bookingsList');
    const organizerProfileModal = document.getElementById('organizerProfileModal');
    const logoutButton = document.querySelector('.btn-logout');
    const closeButtons = document.querySelectorAll('.close-btn');
    const navLinks = document.querySelectorAll('.nav-link');
    const sectionTitle = document.getElementById('section-title');

    // Modal open/close helpers
    function openModal(modal) {
        if (modal) modal.classList.add('active');
    }

    function closeModal(modal) {
        if (modal) modal.classList.remove('active');
    }

    // Section visibility
    function showSection(sectionId) {
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
        });
        const activeSection = document.getElementById(sectionId);
        if (activeSection) activeSection.style.display = 'block';
    }

    // Sidebar navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            
            // Update active state
            navLinks.forEach(n => n.classList.remove('active'));
            link.classList.add('active');

            // Show appropriate section
            if (section === 'overview') {
                sectionTitle.textContent = 'Dashboard Overview';
                showSection('overview-section');
                updateStats();
            } else if (section === 'trips') {
                sectionTitle.textContent = 'My Trips';
                showSection('trips-section');
                renderTripsTable();
            } else if (section === 'bookings') {
                sectionTitle.textContent = 'All Bookings';
                showSection('bookings-section');
                renderBookingsTable();
            } else if (section === 'earnings') {
                sectionTitle.textContent = 'Earnings';
                showSection('earnings-section');
                renderEarningsStatement();
            }
        });
    });

    // Close modal buttons
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = btn.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            closeModal(modal);
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === organizerProfileModal) {
            closeModal(organizerProfileModal);
        }
        if (event.target === viewModal) {
            closeModal(viewModal);
        }
    });

    function getTrips() {
        // Only return trips uploaded by organizers (strict source)
        return JSON.parse(localStorage.getItem('routelinkTrips')) || [];
    }

    function saveTrips(trips) {
        localStorage.setItem('routelinkTrips', JSON.stringify(trips));
    }

    function getBookings() {
        return JSON.parse(localStorage.getItem('routelinkBookings')) || [];
    }

    function saveBookings(bookings) {
        localStorage.setItem('routelinkBookings', JSON.stringify(bookings));
    }

    function updateStats() {
        const trips = getTrips();
        const bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
        
        // Calculate total revenue from all bookings
        const totalRevenue = bookings.reduce((sum, booking) => {
            const amount = parseInt(booking.totalAmount) || 0;
            return sum + amount;
        }, 0);

        document.getElementById('total-trips').textContent = trips.length;
        document.getElementById('total-bookings').textContent = bookings.length;
        document.getElementById('total-revenue').textContent = '₦' + totalRevenue.toLocaleString();
    }

    function renderTripsTable() {
        const trips = getTrips();
        if (!tripsTbody) return;
        tripsTbody.innerHTML = '';
        if (trips.length === 0) {
            tripsTbody.innerHTML = '<tr><td colspan="5">No trips found. Add a trip using the form above.</td></tr>';
            return;
        }

        trips.forEach(trip => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${trip.route}</td>
                <td>${trip.date || '-'}</td>
                <td>${trip.time || '-'}</td>
                <td><span class="status ${trip.status || 'active'}">${(trip.status || 'Active')}</span></td>
                <td>
                    <button class="edit" data-id="${trip.id}" title="Edit"><i class="fas fa-pencil"></i></button>
                    <button class="cancel" data-id="${trip.id}" title="Cancel Trip"><i class="fas fa-trash-alt"></i></button>
                    <button class="view" data-id="${trip.id}" title="View Bookings"><i class="fas fa-eye"></i></button>
                </td>
            `;
            tripsTbody.appendChild(tr);
        });

        // attach view handlers
        tripsTbody.querySelectorAll('button.view').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                openViewBookings(id);
            });
        });

        // attach cancel handler (simple removal)
        tripsTbody.querySelectorAll('button.cancel').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                if (!confirm('Cancel this trip?')) return;
                let trips = getTrips();
                trips = trips.filter(t => t.id != id);
                saveTrips(trips);
                renderTripsTable();
            });
        });
    }

    function renderBookingsTable() {
        const bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
        if (!bookingsTbody) return;
        bookingsTbody.innerHTML = '';
        
        if (bookings.length === 0) {
            bookingsTbody.innerHTML = '<tr><td colspan="7">No bookings yet.</td></tr>';
            return;
        }

        bookings.forEach(booking => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${booking.passengerName || '-'}</td>
                <td>${booking.route || '-'}</td>
                <td>${booking.time || '-'}</td>
                <td>${booking.passengerEmail || '-'}</td>
                <td>${booking.passengerPhone || '-'}</td>
                <td>${booking.bookingRef || '-'}</td>
                <td><span class="status ${(booking.bookingStatus || 'pending').toLowerCase()}">${booking.bookingStatus || 'Pending'}</span></td>
            `;
            bookingsTbody.appendChild(tr);
        });
    }

    function openViewBookings(tripId) {
        const trips = getTrips();
        const trip = trips.find(t => t.id == tripId);
        if (!trip) {
            bookingsList.innerHTML = '<p>No trip found.</p>';
            if (viewModal) openModal(viewModal);
            return;
        }

        const bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];

        // Prefer exact match by tripId when available, otherwise fall back to route+time
        const matched = bookings.filter(b => {
            if (b.tripId) return b.tripId == trip.id;
            const sameRoute = b.route === trip.route;
            const sameTime = b.time === trip.time;
            return sameRoute && sameTime;
        });

        if (matched.length === 0) {
            bookingsList.innerHTML = '<p>No bookings for this trip yet.</p>';
        } else {
            bookingsList.innerHTML = '';
            const ul = document.createElement('ul');
            matched.forEach(b => {
                const li = document.createElement('li');
                li.style.marginBottom = '8px';
                li.innerHTML = `<strong>${b.passengerName}</strong> — ${b.passengerEmail} — ${b.passengerPhone || 'N/A'}<br>Ref: ${b.bookingRef} — ${b.bookingDate}`;
                ul.appendChild(li);
            });
            bookingsList.appendChild(ul);
        }

        // show modal
        if (viewModal) openModal(viewModal);
    }

    function loadOrganizerProfile() {
        const user = JSON.parse(localStorage.getItem('routelinkUser')) || null;
        const avatar = document.getElementById('organizerAvatar');
        if (user && user.role === 'organizer') {
            if (avatar) avatar.innerHTML = '<i class="fas fa-user-circle"></i>';
            if (avatar) avatar.title = user.fullname + ' (' + user.email + ')';
        } else {
            if (avatar) avatar.innerHTML = '<i class="fas fa-user"></i>';
            if (avatar) avatar.title = 'Not logged in as organizer';
        }
    }

    // Avatar click to open profile modal
    const organizerAvatar = document.getElementById('organizerAvatar');
    if (organizerAvatar) {
        organizerAvatar.addEventListener('click', (e) => {
            e.preventDefault();
            const user = JSON.parse(localStorage.getItem('routelinkUser')) || {};
            document.getElementById('org-name').textContent = user.fullname || 'Not set';
            document.getElementById('org-email').textContent = user.email || 'Not set';
            document.getElementById('org-date').textContent = user.registeredDate || 'Not set';
            openModal(organizerProfileModal);
        });
    }

    // Logout button handler
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('routelinkUser');
            console.log('Organizer logged out');
            window.location.href = 'index.html';
        });
    }

    // handle form submit to add a trip
    if (tripForm) {
        tripForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = tripForm.querySelectorAll('input, select');
            const from = inputs[0]?.value.trim();
            const to = inputs[1]?.value.trim();
            const date = inputs[2]?.value;
            const time = inputs[3]?.value;
            const busType = inputs[4]?.value || '';
            const seats = inputs[5]?.value || '';
            const price = inputs[6]?.value || '';

            if (!from || !to || !date || !time) {
                alert('Please fill in the required fields: From, To, Date, Time.');
                return;
            }

            const organizer = (JSON.parse(localStorage.getItem('routelinkUser')) || {}).email || 'organizer@local';

            const trip = {
                id: Date.now().toString(),
                // include organizer id/email so trips are clearly owned
                organizerId: organizer,
                route: `${from} to ${to}`,
                from,
                to,
                date,
                time,
                busType,
                seats,
                price,
                organizer,
                status: 'Active'
            };

            const trips = getTrips();
            trips.push(trip);
            saveTrips(trips);
            updateStats();
            tripForm.reset();
            alert('Trip added successfully');
        });
    }

    // ============ EARNINGS SECTION ============
    
    function renderEarningsStatement() {
        const bookings = getBookings();
        const trips = getTrips();
        
        // Calculate earnings summary
        const summary = calculateEarningsSummary(bookings, trips);
        
        // Update summary cards
        document.getElementById('summary-total-revenue').textContent = `₦${summary.totalRevenue.toLocaleString()}`;
        document.getElementById('summary-completed').textContent = summary.completedBookings;
        document.getElementById('summary-pending').textContent = `₦${summary.pendingEarnings.toLocaleString()}`;
        document.getElementById('summary-monthly').textContent = `₦${summary.monthlyEarnings.toLocaleString()}`;
        
        // Render earnings table (all time initially)
        renderEarningsTable(bookings, trips, 'all');
        
        // Set up filter listener
        const earningsFilter = document.getElementById('earnings-filter');
        if (earningsFilter) {
            earningsFilter.addEventListener('change', (e) => {
                renderEarningsTable(bookings, trips, e.target.value);
            });
        }
    }

    function calculateEarningsSummary(bookings, trips) {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        let totalRevenue = 0;
        let completedBookings = 0;
        let pendingEarnings = 0;
        let monthlyEarnings = 0;
        
        bookings.forEach(booking => {
            const trip = trips.find(t => t.id === booking.tripId);
            if (trip) {
                const amount = parseFloat(trip.price) || 0;
                
                if (booking.bookingStatus === 'Confirmed') {
                    totalRevenue += amount;
                    completedBookings++;
                    
                    // Check if booking is from current month
                    const bookingDate = new Date(booking.bookingDate || Date.now());
                    if (bookingDate.getMonth() === currentMonth && bookingDate.getFullYear() === currentYear) {
                        monthlyEarnings += amount;
                    }
                } else if (booking.bookingStatus === 'Pending' || booking.bookingStatus === 'Pending Payment') {
                    pendingEarnings += amount;
                }
            }
        });
        
        return {
            totalRevenue,
            completedBookings,
            pendingEarnings,
            monthlyEarnings
        };
    }

    function renderEarningsTable(bookings, trips, filterType = 'all') {
        const earningsTbody = document.getElementById('earnings-tbody');
        if (!earningsTbody) return;
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        // Filter bookings based on criteria
        let filteredBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.bookingDate || Date.now());
            
            switch(filterType) {
                case 'month':
                    return bookingDate.getMonth() === currentMonth && bookingDate.getFullYear() === currentYear;
                case 'week':
                    return bookingDate >= oneWeekAgo;
                default:
                    return true;
            }
        });
        
        // Sort by date (newest first)
        filteredBookings.sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));
        
        // Clear existing rows
        earningsTbody.innerHTML = '';
        
        if (filteredBookings.length === 0) {
            earningsTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px; color: #999;">No earnings found</td></tr>';
            return;
        }
        
        // Render rows
        filteredBookings.forEach(booking => {
            const trip = trips.find(t => t.id === booking.tripId);
            if (trip) {
                const row = document.createElement('tr');
                const amount = parseFloat(booking.totalAmount) || parseFloat(trip.price) || 0;
                const bookingDate = new Date(booking.bookingDate || Date.now()).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
                
                const statusClass = booking.bookingStatus === 'Confirmed' ? 'completed' : 'pending';
                
                row.innerHTML = `
                    <td>${bookingDate}</td>
                    <td>${trip.route}</td>
                    <td>${booking.passengerName || 'Unknown'}</td>
                    <td style="font-family: monospace; font-weight: 600;">${booking.bookingRef}</td>
                    <td><span class="earnings-amount">₦${amount.toLocaleString()}</span></td>
                    <td><span class="earnings-status ${statusClass}">${booking.bookingStatus}</span></td>
                `;
                
                earningsTbody.appendChild(row);
            }
        });
    }

    // Initialize earnings on page load
    renderEarningsStatement();    updateStats();
    loadOrganizerProfile();
});
