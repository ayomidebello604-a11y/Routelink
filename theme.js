// ============ THEME TOGGLE FUNCTIONALITY ============
// Centralized theme management across all pages

// Load and apply saved theme immediately (before DOM loaded)
(function() {
    const savedTheme = localStorage.getItem('routelink-theme') || 'dark-mode';
    if (savedTheme === 'light-mode') {
        document.documentElement.classList.add('light-mode-root');
    }
})();

// Setup theme toggle after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Find all theme toggle buttons on the page
    const themeToggles = document.querySelectorAll('.theme-toggle');
    if (themeToggles.length === 0) return; // Exit if no toggle buttons on this page
    
    // Get saved theme preference from localStorage
    const savedTheme = localStorage.getItem('routelink-theme') || 'dark-mode';
    
    // Apply the saved theme
    if (savedTheme === 'light-mode') {
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.add('dark-mode');
        document.body.classList.remove('light-mode');
    }
    
    // Update all toggle icons
    updateAllThemeIcons();
    
    // Add click event listener to all theme toggle buttons
    themeToggles.forEach(themeToggle => {
        themeToggle.addEventListener('click', () => {
            // Toggle dark mode class
            document.body.classList.toggle('dark-mode');
            document.body.classList.toggle('light-mode');
            
            // Get current theme
            const isDarkMode = document.body.classList.contains('dark-mode');
            
            // Save preference to localStorage with consistent key
            localStorage.setItem('routelink-theme', isDarkMode ? 'dark-mode' : 'light-mode');
            
            // Update all icons
            updateAllThemeIcons();
            
            console.log('Theme switched to:', isDarkMode ? 'dark-mode' : 'light-mode');
        });
    });
    
    console.log('Theme switcher initialized');
});

// Function to update all theme icons
function updateAllThemeIcons() {
    const themeToggles = document.querySelectorAll('.theme-toggle');
    const isDarkMode = document.body.classList.contains('dark-mode');
    
    themeToggles.forEach(themeToggle => {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            if (isDarkMode) {
                // Dark mode active, show sun icon
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                // Light mode active, show moon icon
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }
    });
}
