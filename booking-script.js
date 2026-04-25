// ============ TRIP DATA RETRIEVAL ============

let tripData = null;
let seatCount = 1;

// Get trip data from sessionStorage (passed from traveller.html)
window.addEventListener("DOMContentLoaded", () => {
    tripData = JSON.parse(sessionStorage.getItem('selectedTrip'));
    console.log("Trip data:", tripData);
    
    if (!tripData) {
        alert("No trip selected. Redirecting...");
        window.location.href = "traveller.html";
        return;
    }
    
    // Pre-fill passenger info from localStorage if available
    const userData = JSON.parse(localStorage.getItem('routelinkUser'));
    if (userData) {
        document.getElementById("passenger-name").value = userData.fullname || '';
        document.getElementById("passenger-email").value = userData.email || '';
    }
    
    // Display trip details
    displayTripDetails();
    
    // Attach event listeners
    attachEventListeners();
});

function displayTripDetails() {
    const priceValue = tripData.price.replace(',', '');
    
    document.getElementById("trip-route").textContent = tripData.route;
    document.getElementById("trip-time").textContent = tripData.time;
    document.getElementById("trip-price").textContent = "₦" + tripData.price;
    
    updateTotalPrice(priceValue);
}

function attachEventListeners() {
    // Seat count controls
    document.getElementById("increase-seats").addEventListener("click", () => {
        const seatInput = document.getElementById("seat-count");
        if (parseInt(seatInput.value) < 10) {
            seatInput.value = parseInt(seatInput.value) + 1;
            seatCount = parseInt(seatInput.value);
            updateTotalPrice(tripData.price.replace(',', ''));
        }
    });
    
    document.getElementById("decrease-seats").addEventListener("click", () => {
        const seatInput = document.getElementById("seat-count");
        if (parseInt(seatInput.value) > 1) {
            seatInput.value = parseInt(seatInput.value) - 1;
            seatCount = parseInt(seatInput.value);
            updateTotalPrice(tripData.price.replace(',', ''));
        }
    });
    
    // Payment method switching
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener("change", (e) => {
            switchPaymentMethod(e.target.value);
        });
    });
    
    // Confirm booking
    document.getElementById("confirm-booking-btn").addEventListener("click", confirmBooking);
}

function updateTotalPrice(pricePerSeat) {
    const total = parseInt(pricePerSeat) * seatCount;
    const formattedTotal = total.toLocaleString();
    document.getElementById("total-amount").textContent = "₦" + formattedTotal;
}

function switchPaymentMethod(method) {
    document.getElementById("cardPayment").style.display = method === "card" ? "block" : "none";
    document.getElementById("bankPayment").style.display = method === "bank" ? "block" : "none";
    document.getElementById("mobilePayment").style.display = method === "mobile" ? "block" : "none";
}

function confirmBooking() {
    // Validate passenger form
    const form = document.getElementById("passengerForm");
    if (!form.checkValidity()) {
        alert("Please fill in all passenger information");
        return;
    }
    
    const passengerName = document.getElementById("passenger-name").value;
    const passengerEmail = document.getElementById("passenger-email").value;
    const passengerPhone = document.getElementById("passenger-phone").value;
    const seatPreference = document.getElementById("seat-preference").value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    // Get total amount
    const totalText = document.getElementById("total-amount").textContent;
    const totalAmount = totalText.replace('₦', '').replace(/,/g, '');
    
    // Create booking object
    const booking = {
        id: Date.now(),
        tripId: tripData.id || null,
        route: tripData.route,
        time: tripData.time,
        price: tripData.price,
        totalAmount: totalAmount,
        seatCount: seatCount,
        seatPreference: seatPreference,
        passengerName: passengerName,
        passengerEmail: passengerEmail,
        passengerPhone: passengerPhone,
        paymentMethod: paymentMethod,
        bookingDate: new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        timestamp: Date.now(),
        bookingStatus: 'Pending Payment',
        bookingRef: 'BK' + Date.now().toString().slice(-6)
    };
    
    console.log("Booking data:", booking);
    
    // Store booking temporarily (it will be confirmed after payment)
    sessionStorage.setItem('currentBooking', JSON.stringify(booking));
    
    // TODO: Integrate payment gateway here
    // For now, we'll proceed directly
    alert(`Booking prepared!\nReference: ${booking.bookingRef}\nAmount: ₦${totalAmount}\n\nPayment integration will be added here.`);
    
    // After successful payment, save to localStorage
    // For now, we'll simulate successful payment
    simulatePayment(booking);
}

function simulatePayment(booking) {
    // Simulate payment processing
    setTimeout(() => {
        // Update booking status to confirmed
        booking.bookingStatus = 'Confirmed';
        
        // Get existing bookings
        let bookings = JSON.parse(localStorage.getItem('routelinkBookings')) || [];
        
        // Add new booking
        bookings.push(booking);
        localStorage.setItem('routelinkBookings', JSON.stringify(bookings));
        
        console.log("Booking confirmed:", booking);
        
        // Show success message
        alert(`Booking Confirmed!\n\nReference: ${booking.bookingRef}\nPassenger: ${booking.passengerName}\nRoute: ${booking.route}\nTotal: ₦${booking.totalAmount}\n\nA confirmation email has been sent to ${booking.passengerEmail}`);
        
        // Redirect to traveller dashboard
        sessionStorage.removeItem('selectedTrip');
        sessionStorage.removeItem('currentBooking');
        window.location.href = "traveller.html";
    }, 1000);
}

function goBack() {
    sessionStorage.removeItem('selectedTrip');
    window.location.href = "traveller.html";
}

// Handle browser back button
window.addEventListener("beforeunload", () => {
    // Clean up session storage if needed
});
