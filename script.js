// Get modal elements
const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginTrigger = document.querySelector(".login");
const registerTrigger = document.querySelector(".btn-register");
const closeButtons = document.querySelectorAll(".close-btn");
const toggleRegisterLink = document.querySelector(".toggle-register");
const toggleLoginLink = document.querySelector(".toggle-login");

// Debug logging
console.log("Script.js loaded");
console.log("Login Form:", loginForm);
console.log("Register Form:", registerForm);
console.log("Login Modal:", loginModal);
console.log("Register Modal:", registerModal);

// ============ MODAL OPEN/CLOSE FUNCTIONALITY ============

// Open login modal
if (loginTrigger) {
    loginTrigger.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(loginModal);
    });
}

// Open register modal
if (registerTrigger) {
    registerTrigger.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(registerModal);
    });
}

// Close modal functionality
closeButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
        const modalId = btn.getAttribute("data-modal");
        const modal = document.getElementById(modalId);
        closeModal(modal);
    });
});

// Toggle between login and register
if (toggleRegisterLink) {
    toggleRegisterLink.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal(loginModal);
        openModal(registerModal);
    });
}

if (toggleLoginLink) {
    toggleLoginLink.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal(registerModal);
        openModal(loginModal);
    });
}

// Close modal when clicking outside the box
window.addEventListener("click", (event) => {
    if (event.target === loginModal) {
        closeModal(loginModal);
    }
    if (event.target === registerModal) {
        closeModal(registerModal);
    }
});

// Helper functions
function openModal(modal) {
    modal.classList.add("active");
}

function closeModal(modal) {
    modal.classList.remove("active");
}

// ============ MODAL TAB FUNCTIONALITY ============

// Handle tab switching for login modal
const loginTabs = loginModal ? loginModal.querySelectorAll(".modal-tab") : [];
loginTabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
        e.preventDefault();
        const role = tab.getAttribute("data-role");
        
        // Update active tab
        loginTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        // Update hidden input
        const roleInput = loginForm.querySelector('input[name="login-role"]');
        if (roleInput) {
            roleInput.value = role;
        }
        
        // Show/hide role-specific sections
        const loginRoleSections = loginForm.querySelectorAll(".role-section");
        loginRoleSections.forEach(section => {
            if (section.getAttribute("data-role") === role) {
                section.classList.remove("hidden");
            } else {
                section.classList.add("hidden");
            }
        });
        
        // Clear previous invalid field marking
        loginForm.querySelectorAll("input").forEach(input => {
            input.classList.remove("error");
        });
    });
});

// Handle tab switching for register modal
const registerTabs = registerModal ? registerModal.querySelectorAll(".modal-tab") : [];
registerTabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
        e.preventDefault();
        const role = tab.getAttribute("data-role");
        
        // Update active tab
        registerTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        // Update hidden input
        const roleInput = registerForm.querySelector('input[name="reg-role"]');
        if (roleInput) {
            roleInput.value = role;
        }
        
        // Show/hide role-specific sections
        const registerRoleSections = registerForm.querySelectorAll(".role-section");
        registerRoleSections.forEach(section => {
            if (section.getAttribute("data-role") === role) {
                section.classList.remove("hidden");
            } else {
                section.classList.add("hidden");
            }
        });
        
        // Clear previous invalid field marking
        registerForm.querySelectorAll("input").forEach(input => {
            input.classList.remove("error");
        });
    });
});

// ============ LOGIN FORM VALIDATION & SUBMISSION ============

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();
        console.log("Login form submitted");
        
        // Get selected role from hidden input
        const roleInput = loginForm.querySelector('input[name="login-role"]');
        const role = roleInput ? roleInput.value : 'traveller';
        console.log("Login role:", role);
        
        let email, password, userData;
        
        if (role === 'traveller') {
            email = document.getElementById("email").value.trim();
            password = document.getElementById("password").value;
            
            // Validation
            if (!email) {
                alert("Please enter your email address.");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Please enter a valid email address.");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters long.");
                return;
            }

            userData = {
                fullname: email.split('@')[0],
                email: email,
                role: 'traveller',
                timestamp: Date.now(),
                registeredDate: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            };
        } else {
            // Organizer login
            email = document.getElementById("org-email").value.trim();
            password = document.getElementById("org-password").value;
            const companyName = document.getElementById("org-company").value.trim();
            const license = document.getElementById("org-license").value.trim();
            
            // Validation
            if (!email) {
                alert("Please enter company email address.");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Please enter a valid email address.");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters long.");
                return;
            }

            if (!companyName) {
                alert("Please enter your company name.");
                return;
            }

            if (!license) {
                alert("Please enter license/registration number.");
                return;
            }

            userData = {
                fullname: companyName,
                email: email,
                companyName: companyName,
                license: license,
                role: 'organizer',
                timestamp: Date.now(),
                registeredDate: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            };
        }

        // SUCCESS: Store user data and redirect
        console.log("Login successful for:", email);
        console.log("Redirecting to:", role === 'organizer' ? 'organizer.html' : 'traveller.html');
        
        // Add user to registry and update current user
        addUserToRegistry(userData);
        localStorage.setItem('routelinkUser', JSON.stringify(userData));

        // Redirect based on role
        setTimeout(() => {
            if (role === 'organizer') {
                window.location.href = 'organizer.html';
            } else {
                window.location.href = 'traveller.html';
            }
        }, 100);
    });
} else {
    console.error("Login form not found!");
}

// ============ REGISTER FORM VALIDATION & SUBMISSION ============

if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();
        console.log("Register form submitted");
        
        // Get selected role from hidden input
        const roleInput = registerForm.querySelector('input[name="reg-role"]');
        const role = roleInput ? roleInput.value : 'traveller';
        console.log("Register role:", role);
        
        let fullname, email, password, confirmPassword, userData;

        if (role === 'traveller') {
            fullname = document.getElementById("fullname").value.trim();
            email = document.getElementById("reg-email").value.trim();
            password = document.getElementById("reg-password").value;
            confirmPassword = document.getElementById("confirm-password").value;

            // Validation
            if (!fullname) {
                alert("Please enter your full name.");
                return;
            }

            if (fullname.length < 3) {
                alert("Name must be at least 3 characters long.");
                return;
            }

            if (!email) {
                alert("Please enter your email address.");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Please enter a valid email address.");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters long.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            userData = {
                fullname: fullname,
                email: email,
                role: 'traveller',
                timestamp: Date.now(),
                registeredDate: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            };
        } else {
            // Organizer registration
            const companyName = document.getElementById("org-company-name").value.trim();
            const contactPerson = document.getElementById("org-contact-person").value.trim();
            const email = document.getElementById("org-company-email").value.trim();
            const phone = document.getElementById("org-phone").value.trim();
            const license = document.getElementById("org-license-number").value.trim();
            password = document.getElementById("org-reg-password").value;
            confirmPassword = document.getElementById("org-confirm-password").value;

            // Validation
            if (!companyName) {
                alert("Please enter your company name.");
                return;
            }

            if (!contactPerson) {
                alert("Please enter contact person name.");
                return;
            }

            if (companyName.length < 3) {
                alert("Company name must be at least 3 characters long.");
                return;
            }

            if (!email) {
                alert("Please enter company email address.");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Please enter a valid email address.");
                return;
            }

            if (!phone) {
                alert("Please enter phone number.");
                return;
            }

            if (!license) {
                alert("Please enter license/registration number.");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters long.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            userData = {
                fullname: companyName,
                contactPerson: contactPerson,
                email: email,
                companyName: companyName,
                phone: phone,
                license: license,
                role: 'organizer',
                timestamp: Date.now(),
                registeredDate: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })
            };
        }

        // SUCCESS: Account created, store and redirect
        console.log("Registration successful for:", userData.fullname, userData.email);
        console.log("Redirecting to:", userData.role === 'organizer' ? 'organizer.html' : 'traveller.html');
        
        // Add user to registry and update current user
        addUserToRegistry(userData);
        localStorage.setItem('routelinkUser', JSON.stringify(userData));
        console.log("User data saved:", userData);
        
        alert("Account created successfully! Welcome to RouteLink.");
        closeModal(registerModal);
        
        // Clear the form
        registerForm.reset();
        
        // Redirect based on selected role
        setTimeout(() => {
            if (userData.role === 'organizer') {
                window.location.href = 'organizer.html';
            } else {
                window.location.href = 'traveller.html';
            }
        }, 100);
    });
} else {
    console.error("Register form not found!");
}

// ============ HELPER FUNCTION: ADD USER TO REGISTRY ============

function addUserToRegistry(userData) {
    // Get existing users registry or create new one
    let usersRegistry = [];
    const registryData = localStorage.getItem('routelinkUsersRegistry');
    
    if (registryData) {
        try {
            usersRegistry = JSON.parse(registryData);
        } catch (error) {
            console.error('Error parsing users registry:', error);
            usersRegistry = [];
        }
    }
    
    // Check if user already exists and update, otherwise add new
    const userIndex = usersRegistry.findIndex(u => u.email === userData.email);
    if (userIndex > -1) {
        usersRegistry[userIndex] = userData;
    } else {
        usersRegistry.push(userData);
    }
    
    // Save updated registry
    localStorage.setItem('routelinkUsersRegistry', JSON.stringify(usersRegistry));
}

// ============ HELPER FUNCTION: EMAIL VALIDATION ============

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Clear forms when modals are closed
if (loginModal) {
    loginModal.addEventListener("click", (e) => {
        if (e.target === loginModal) {
            loginForm.reset();
        }
    });
}

if (registerModal) {
    registerModal.addEventListener("click", (e) => {
        if (e.target === registerModal) {
            registerForm.reset();
        }
    });
}
