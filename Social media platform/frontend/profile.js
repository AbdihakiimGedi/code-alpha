// Global variables
let currentUser = null;
let profileUserId = null;

// API base URL
const API_BASE_URL = 'http://localhost:5000';

// Initialize the profile page
document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();
    setupEventListeners();
    loadProfile();
});

// Check if user is authenticated
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        currentUser = JSON.parse(user);
        updateNavigation();
    } else {
        window.location.href = 'login.html';
    }
}

// Setup event listeners
function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Edit profile form
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleEditProfile);
    }
}

// Load user profile
async function loadProfile() {
    // Get user ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    profileUserId = urlParams.get('id');

    if (!profileUserId) {
        // If no ID in URL, use current user's ID
        profileUserId = currentUser.id;
    }

    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) loadingSpinner.style.display = 'block';

    try {
        const response = await fetch(`${API_BASE_URL}/users/${profileUserId}`);
        if (response.ok) {
            const data = await response.json();
            displayProfile(data);
        } else {
            console.error('Error loading profile');
            showError('Error loading profile. Please try again.');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showError('Error loading profile. Please try again.');
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display user profile
function displayProfile(data) {
    const { user, posts } = data;

    // Display profile header
    displayProfileHeader(user);

    // Display profile stats
    displayProfileStats(user);

    // Display profile actions (follow button, edit button)
    displayProfileActions(user);

    // Display user posts
    displayUserPosts(posts);
}

// Display profile header
function displayProfileHeader(user) {
    const profileHeader = document.getElementById('profileHeader');
    if (!profileHeader) return;

    const defaultAvatar = 'https://via.placeholder.com/120x120/1a73e8/ffffff?text=' + user.name.charAt(0).toUpperCase();

    profileHeader.innerHTML = `
        <img src="${user.profileImage || defaultAvatar}" alt="${user.name}" class="profile-avatar">
        <h1 class="profile-name">${user.name}</h1>
        <p class="profile-bio">${user.bio || 'No bio yet'}</p>
    `;
}

// Display profile stats
function displayProfileStats(user) {
    const profileStats = document.getElementById('profileStats');
    if (!profileStats) return;

    profileStats.innerHTML = `
        <div class="stat-item">
            <h3>${user._count.posts}</h3>
            <p>Posts</p>
        </div>
        <div class="stat-item">
            <h3>${user._count.followers}</h3>
            <p>Followers</p>
        </div>
        <div class="stat-item">
            <h3>${user._count.following}</h3>
            <p>Following</p>
        </div>
    `;
}

// Display profile actions
function displayProfileActions(user) {
    const profileActions = document.getElementById('profileActions');
    if (!profileActions) return;

    if (user.id === currentUser.id) {
        // Current user's profile - show edit button
        profileActions.innerHTML = `
            <button class="btn btn-primary" onclick="openEditProfileModal()">Edit Profile</button>
        `;
    } else {
        // Other user's profile - show follow button
        checkFollowStatus(user.id);
    }
}

// Check follow status
async function checkFollowStatus(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/follow/check/${currentUser.id}/${userId}`);
        if (response.ok) {
            const data = await response.json();
            displayFollowButton(userId, data.following);
        }
    } catch (error) {
        console.error('Error checking follow status:', error);
    }
}

// Display follow button
function displayFollowButton(userId, isFollowing) {
    const profileActions = document.getElementById('profileActions');
    if (!profileActions) return;

    const buttonText = isFollowing ? 'Unfollow' : 'Follow';
    const buttonClass = isFollowing ? 'btn-secondary' : 'btn-primary';

    profileActions.innerHTML = `
        <button class="btn ${buttonClass}" onclick="toggleFollow('${userId}')">${buttonText}</button>
    `;
}

// Toggle follow status
async function toggleFollow(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/follow`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                followerId: currentUser.id,
                followingId: userId
            })
        });

        if (response.ok) {
            const data = await response.json();
            // Reload profile to update stats
            loadProfile();
        } else {
            console.error('Error toggling follow');
        }
    } catch (error) {
        console.error('Error toggling follow:', error);
    }
}

// Display user posts
function displayUserPosts(posts) {
    const userPostsFeed = document.getElementById('userPostsFeed');
    if (!userPostsFeed) return;

    if (posts.length === 0) {
        userPostsFeed.innerHTML = '<p class="no-posts">No posts yet.</p>';
        return;
    }

    userPostsFeed.innerHTML = posts.map(post => createPostHTML(post)).join('');
}

// Create HTML for a single post
function createPostHTML(post) {
    const postTime = new Date(post.createdAt).toLocaleDateString();
    const defaultAvatar = 'https://via.placeholder.com/40x40/1a73e8/ffffff?text=' + post.user.name.charAt(0).toUpperCase();

    return `
        <div class="post-card" data-post-id="${post.id}">
            <div class="post-header">
                <img src="${post.user.profileImage || defaultAvatar}" alt="${post.user.name}" class="post-avatar">
                <div class="post-user-info">
                    <h4>${post.user.name}</h4>
                    <span class="post-time">${postTime}</span>
                </div>
            </div>
            
            <div class="post-content">${post.content}</div>
            
            ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Post image" class="post-image">` : ''}
            
            <div class="post-actions">
                <div class="post-action" onclick="toggleLike('${post.id}')" data-post-id="${post.id}">
                    <i class="fas fa-heart"></i>
                    <span>${post._count.likes || 0}</span>
                </div>
                <div class="post-action" onclick="viewPost('${post.id}')">
                    <i class="fas fa-comment"></i>
                    <span>${post._count.comments || 0}</span>
                </div>
                ${post.userId === currentUser.id ? `
                    <div class="post-action" onclick="deletePost('${post.id}')">
                        <i class="fas fa-trash"></i>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Toggle like on a post
async function toggleLike(postId) {
    try {
        const response = await fetch(`${API_BASE_URL}/likes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                postId: postId,
                userId: currentUser.id
            })
        });

        if (response.ok) {
            // Reload profile to update post stats
            loadProfile();
        } else {
            console.error('Error toggling like');
        }
    } catch (error) {
        console.error('Error toggling like:', error);
    }
}

// View a single post
function viewPost(postId) {
    window.location.href = `post.html?id=${postId}`;
}

// Delete a post
async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                userId: currentUser.id
            })
        });

        if (response.ok) {
            // Reload profile
            loadProfile();
            alert('Post deleted successfully!');
        } else {
            console.error('Error deleting post');
            alert('Error deleting post. Please try again.');
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        alert('Error deleting post. Please try again.');
    }
}

// Open edit profile modal
function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (!modal) return;

    // Populate form with current values
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('editName').value = user.name || '';
    document.getElementById('editBio').value = user.bio || '';
    document.getElementById('editProfileImage').value = user.profileImage || '';

    modal.style.display = 'block';
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Handle edit profile form submission
async function handleEditProfile(event) {
    event.preventDefault();

    const name = document.getElementById('editName').value;
    const bio = document.getElementById('editBio').value;
    const profileImage = document.getElementById('editProfileImage').value;

    try {
        const response = await fetch(`${API_BASE_URL}/users/${currentUser.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                name,
                bio,
                profileImage
            })
        });

        if (response.ok) {
            const updatedUser = await response.json();

            // Update localStorage
            const user = JSON.parse(localStorage.getItem('user'));
            user.name = updatedUser.name;
            user.bio = updatedUser.bio;
            user.profileImage = updatedUser.profileImage;
            localStorage.setItem('user', JSON.stringify(user));

            // Close modal and reload profile
            closeModal('editProfileModal');
            loadProfile();

            alert('Profile updated successfully!');
        } else {
            const error = await response.json();
            alert(error.error || 'Error updating profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile. Please try again.');
    }
}

// Update navigation based on user status
function updateNavigation() {
    const profileLink = document.querySelector('a[href="profile.html"]');
    if (profileLink && currentUser) {
        profileLink.href = `profile.html?id=${currentUser.id}`;
    }
}

// Logout user
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    window.location.href = 'login.html';
}

// Show error message
function showError(message) {
    // You can implement a proper error display system here
    alert(message);
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};
