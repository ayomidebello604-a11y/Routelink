
document.getElementById("greetings").textContent = "Welcome" 
// Get profile elements
const profileModal = document.getElementById("profileModal");
const profileAvatar = document.querySelector(".profile-avatar");
const profileNavItem = document.querySelector(".sidebar-nav .nav-item:last-child");
const closeBtn = document.querySelector('.close-btn[data-modal="profileModal"]');
const logoutBtn = document.querySelector(".btn-logout");

// Get booking elements
const bookNowButtons = document.querySelectorAll(".btn-book");

// Get sidebar nav items
const dashboardNav = document.querySelector(".sidebar-nav .nav-item:nth-child(1)");
const myTripsNav = document.querySelector(".sidebar-nav .nav-item:nth-child(2)");
const myBookingsNav = document.querySelector(".sidebar-nav .nav-item:nth-child(3)");

// Get trips container
const tripsContainer = document.getElementById("trips-container");
const sectionTitle = document.getElementById("section-title");

console.log("Profile Avatar:", profileAvatar);
console.log("Book Now Buttons:", bookNowButtons);

// ============ MOBILE NAVIGATION CLICK-TO-EXPAND ============

// Handle mobile navigation icon click
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach(item => {
    item.addEventListener("click", (e) => {
        // Only expand on mobile (480px or less)
        if (window.innerWidth <= 480) {
            e.stopPropagation();
            
            // Toggle expanded state
            // item.classList.toggle("expanded");
            
            // Close other expanded items
            navItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains("expanded")) {
                    otherItem.classList.remove("expanded");
                }
            });
        }
    });
});

// Close expanded nav items when clicking outside
document.addEventListener("click", (e) => {
    if (!e.target.closest(".sidebar-nav")) {
        navItems.forEach(item => {
            if (item.classList.contains("expanded")) {
                item.classList.remove("expanded");
            }
        });
    }
});

// ============ MODAL OPEN/CLOSE FUNCTIONALITY ============

function openModal(modal) {
    if (modal) {
        modal.classList.add("active");
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.remove("active");
    }
}

// Open profile modal when clicking profile avatar
if (profileAvatar) {
    profileAvatar.addEventListener("click", (e) => {
        e.preventDefault();
        loadUserProfile();
        openModal(profileModal);
    });
}

// Open profile modal when clicking Profile nav item
if (profileNavItem) {
    profileNavItem.addEventListener("click", (e) => {
        e.preventDefault();
        loadUserProfile();
        openModal(profileModal);
    });
}

// Close button functionality
if (closeBtn) {
    closeBtn.addEventListener("click", () => {
        closeModal(profileModal);
    });
}

// Close modal when clicking outside
window.addEventListener("click", (event) => {
    if (event.target === profileModal) {
        closeModal(profileModal);
    }
});

// ============ LOAD AND DISPLAY USER PROFILE ============

function loadUserProfile() {
    // Get user data from localStorage
    const userDataJson = localStorage.getItem('routelinkUser');
    
    if (userDataJson) {
        try {
            const userData = JSON.parse(userDataJson);
            document.getElementById("greetings").textContent = "Welcome" +"," + userData.fullname

            // Display user data in modal
            document.getElementById("profile-name").textContent = userData.fullname || "Not set";
            document.getElementById("profile-email").textContent = userData.email || "Not set";
            document.getElementById("profile-date").textContent = userData.registeredDate || "Not set";
            
            console.log("User profile loaded:", userData);
        } catch (error) {
            console.error("Error parsing user data:", error);
            showDefaultProfile();
        }
    } else {
        console.log("No user data found in localStorage");
        showDefaultProfile();
    }
}

function showDefaultProfile() {
    document.getElementById("profile-name").textContent = "Guest User";
    document.getElementById("profile-email").textContent = "Not registered";
    document.getElementById("profile-date").textContent = "Not set";
}

// ============ LOGOUT FUNCTIONALITY ============

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        // Clear user data from localStorage
        localStorage.removeItem('routelinkUser');
        console.log("User logged out");
        
        // Redirect to home page
        window.location.href = "index.html";
    });
}

// Load user profile on page load
window.addEventListener("DOMContentLoaded", () => {
    console.log("Page loaded, checking for user data...");
    // Remove any legacy trips that weren't uploaded by organizers
    const allTrips = JSON.parse(localStorage.getItem('routelinkTrips')) || [];
    const organizerTrips = allTrips.filter(t => t.organizerId);
    if (allTrips.length !== organizerTrips.length) {
        localStorage.setItem('routelinkTrips', JSON.stringify(organizerTrips));
    }

    // Ensure available trips render from organizer uploads on load
    showAvailableTrips();
    // Load profile info if present
    loadUserProfile();
});

// ============ BOOKING FUNCTIONALITY ============

function attachBookNowListeners() {
    bookNowButtons.forEach(button => {
        button.addEventListener("click", (e) => {
            e.preventDefault();
            const route = button.getAttribute("data-route");
            const time = button.getAttribute("data-time");
            const price = button.getAttribute("data-price");
            
            const tripData = {
                route: route,
                time: time,
                price: price
            };
            
            console.log("Selected trip:", tripData);
            
            // Store trip data in sessionStorage
            sessionStorage.setItem('selectedTrip', JSON.stringify(tripData));
            
            // Navigate to booking page
            window.location.href = "booking.html";
        });
    });
}

// ============ MY TRIPS / MY BOOKINGS FUNCTIONALITY ============

// Dashboard view
if (dashboardNav) {
    dashboardNav.addEventListener("click", () => {
        updateActiveNav(dashboardNav);
        showAvailableTrips();
    });
}

// My Trips view
if (myTripsNav) {
    myTripsNav.addEventListener("click", () => {
        updateActiveNav(myTripsNav);
        showMyTrips();
    });
}

// My Bookings view
if (myBookingsNav) {
    myBookingsNav.addEventListener("click", () => {
        updateActiveNav(myBookingsNav);
        showMyBookings();
    });
}

function updateActiveNav(selectedNav) {
    document.querySelectorAll(".sidebar-nav .nav-item").forEach(item => {
        item.classList.remove("active");
    });
    selectedNav.classList.add("active");
}

function showAvailableTrips() {
    sectionTitle.textContent = "Available Trips";

    // Load trips published by organizers only
    const trips = (JSON.parse(localStorage.getItem('routelinkTrips')) || []).filter(t => t.organizerId);

    if (!trips || trips.length === 0) {
        tripsContainer.innerHTML = '<p class="no-data">No trips available right now. Please check back later.</p>';
        return;
    }

    // Render trip cards from stored organizer trips
    let availableTripsHTML = '';
    trips.forEach(trip => {
        const priceText = trip.price ? `₦${trip.price}` : '₦0';
        availableTripsHTML += `
            <div class="trip-card">
                <div class="card-header">
                    <span class="route">${trip.route}</span>
                    <span class="time">${trip.time || '-'} ${trip.date ? '(' + trip.date + ')' : ''}</span>
                </div>
                <div class="price">${priceText}</div>
                <div class="seats">Seats left: ${trip.seats || 'N/A'} Seats</div>
                <button class="btn-book" data-id="${trip.id}" data-route="${trip.route}" data-time="${trip.time || ''}" data-price="${trip.price || ''}">Book Now</button>
            </div>
        `;
    });

    tripsContainer.innerHTML = availableTripsHTML;
    // Re-query book buttons and re-attach listeners
    document.querySelectorAll('.btn-book').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const route = btn.getAttribute('data-route');
            const time = btn.getAttribute('data-time');
            const price = btn.getAttribute('data-price');

                const tripData = {
                    id: btn.getAttribute('data-id'),
                    route: route,
                    time: time,
                    price: price
                };

            sessionStorage.setItem('selectedTrip', JSON.stringify(tripData));
            window.location.href = 'booking.html';
        });
    });
}

function showMyTrips() {
    sectionTitle.textContent = "My Trips";
    
    const bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
    
    if (bookings.length === 0) {
        tripsContainer.innerHTML = '<p class="no-data">You haven\'t booked any trips yet. <a href="#" class="book-link">Book a trip now</a></p>';
        const bookLink = document.querySelector(".book-link");
        if (bookLink) {
            bookLink.addEventListener("click", (e) => {
                e.preventDefault();
                showAvailableTrips();
                updateActiveNav(dashboardNav);
            });
        }
        return;
    }
    
    let tripsHTML = '';
    bookings.forEach(booking => {
        tripsHTML += `
            <div class="trip-card">
                <div class="card-header">
                    <span class="route">${booking.route}</span>
                    <span class="time">${booking.time}</span>
                </div>
                <div class="price">₦${booking.price}</div>
                <div class="booking-ref">Ref: ${booking.bookingRef}</div>
                <div class="booking-status ${booking.bookingStatus.toLowerCase()}">${booking.bookingStatus}</div>
                <button class="btn-cancel" data-id="${booking.id}">Cancel Booking</button>
            </div>
        `;
    });
    
    tripsContainer.innerHTML = tripsHTML;
    
    // Attach cancel listeners
    document.querySelectorAll(".btn-cancel").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            if (confirm("Are you sure you want to cancel this booking?")) {
                cancelBooking(id);
                showMyTrips();
            }
        });
    });
}

function showMyBookings() {
    sectionTitle.textContent = "My Bookings";
    
    const bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
    
    if (bookings.length === 0) {
        tripsContainer.innerHTML = '<p class="no-data">You have no bookings. <a href="#" class="book-link">Book a trip now</a></p>';
        const bookLink = document.querySelector(".book-link");
        if (bookLink) {
            bookLink.addEventListener("click", (e) => {
                e.preventDefault();
                showAvailableTrips();
                updateActiveNav(dashboardNav);
            });
        }
        return;
    }
    
    let bookingsHTML = '';
    bookings.forEach((booking, index) => {
        bookingsHTML += `
            <div class="trip-card">
                <div class="card-header">
                    <span class="route">${booking.route}</span>
                    <span class="time">${booking.time}</span>
                </div>
                <div class="booking-details">
                    <div class="seats-info">Passengers: ${booking.seatCount}</div>
                    <div class="price-breakdown">₦${booking.price} × ${booking.seatCount}</div>
                </div>
                <div class="price" style="font-weight: bold; font-size: 1.1em;">Total: ₦${booking.totalAmount}</div>
                <div class="booking-ref">Reference: ${booking.bookingRef}</div>
                <div class="booking-date">Booked: ${booking.bookingDate}</div>
                <div class="booking-status ${booking.bookingStatus.toLowerCase()}">${booking.bookingStatus}</div>
            </div>
        `;
    });
    
    tripsContainer.innerHTML = bookingsHTML;
}

function cancelBooking(id) {
    let bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
    bookings = bookings.filter(booking => booking.id != id);
    localStorage.setItem('routelinkBookings', JSON.stringify(bookings));
    alert("Booking cancelled successfully");
}
