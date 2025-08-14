let usersData = [];
let isLoading = false;

// DOM elements
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const usersContainer = document.getElementById('usersContainer');
const loadBtn = document.getElementById('loadBtn');
const reloadBtn = document.getElementById('reloadBtn');
const statsEl = document.getElementById('stats');
const userCountEl = document.getElementById('userCount');
const errorMessageEl = document.getElementById('errorMessage');

// Show loading state
function showLoading() {
    isLoading = true;
    loadingEl.style.display = 'block';
    errorEl.style.display = 'none';
    usersContainer.innerHTML = '';
    statsEl.style.display = 'none';
    loadBtn.disabled = true;
    reloadBtn.disabled = true;
}

// Hide loading state
function hideLoading() {
    isLoading = false;
    loadingEl.style.display = 'none';
    loadBtn.disabled = false;
    reloadBtn.disabled = false;
}

// Show error state
function showError(message) {
    hideLoading();
    errorEl.style.display = 'block';
    errorMessageEl.textContent = message;
    statsEl.style.display = 'none';
}

// Show success state
function showSuccess(userCount) {
    statsEl.style.display = 'block';
    userCountEl.textContent = `${userCount} Users Loaded`;
    loadBtn.style.display = 'none';
    reloadBtn.style.display = 'inline-block';
}

// Generate user avatar initials
function getInitials(name) {
    return name.split(' ')
              .map(word => word.charAt(0))
              .join('')
              .toUpperCase()
              .substring(0, 2);
}
function createUserCard(user) {
    return `
        <div class="user-card">
            <div class="user-header">
                <div class="user-avatar">
                    ${getInitials(user.name)}
                </div>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <span class="username">@${user.username}</span>
                </div>
            </div>

            <div class="contact-info">
                <div class="contact-item">
                    <span class="contact-icon">📧</span>
                    <span class="contact-text">${user.email}</span>
                </div>
                <div class="contact-item">
                    <span class="contact-icon">📞</span>
                    <span class="contact-text">${user.phone}</span>
                </div>
                <div class="contact-item">
                    <span class="contact-icon">🌐</span>
                    <span class="contact-text">${user.website}</span>
                </div>
            </div>

            <div class="address-section">
                <h4>📍 Address</h4>
                <div class="address-details">
                    ${user.address.street} ${user.address.suite}<br>
                    ${user.address.city}, ${user.address.zipcode}<br>
                    <small>Coordinates: ${user.address.geo.lat}, ${user.address.geo.lng}</small>
                </div>
            </div>

            <div class="company-info">
                <h4>🏢 ${user.company.name}</h4>
                <p>"${user.company.catchPhrase}"</p>
            </div>
        </div>
    `;
}

// Display users on the page
function displayUsers(users) {
    usersContainer.innerHTML = users.map(createUserCard).join('');
    
    // Add stagger animation
    const cards = document.querySelectorAll('.user-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Smooth scroll to users section after loading
function scrollToUsers() {
    usersContainer.scrollIntoView({ behavior: 'smooth' });
}

// Fetch users from API
async function fetchUsers() {
    // Prevent multiple simultaneous requests
    if (isLoading) return;

    showLoading();

    try {
        console.log('Fetching users from API...');
        
        const response = await fetch('https://jsonplaceholder.typicode.com/users', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Parse JSON data
        const users = await response.json();
        
        console.log('Users fetched successfully:', users.length);
        
        // Validate data
        if (!Array.isArray(users) || users.length === 0) {
            throw new Error('No user data received from API');
        }

        // Store data globally
        usersData = users;
        
        // Display users
        displayUsers(users);
        
        // Hide loading and show success
        hideLoading();
        showSuccess(users.length);
        scrollToUsers(); // Scroll to users section

    } catch (error) {
        console.error('Error fetching users:', error);
        
        // Determine error type and show appropriate message
        let errorMessage = '';
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorMessage = 'Network error: Please check your internet connection and try again.';
        } else if (error.message.includes('HTTP')) {
            errorMessage = `Server error: ${error.message}`;
        } else {
            errorMessage = `Error: ${error.message}`;
        }
        
        showError(errorMessage);
    }
}

// Reload users (same as fetch but with different button)
function reloadUsers() {
    console.log('Reloading user data...');
    fetchUsers();
}

// Initialize the application
function init() {
    console.log('User Data Fetcher initialized');
    console.log('Click "Load Users" to fetch data from the API');
    
    // Test if fetch is available
    if (typeof fetch === 'undefined') {
        showError('Fetch API is not supported in this browser');
        return;
    }
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('Connection restored');
});

window.addEventListener('offline', () => {
    console.log('Connection lost');
});