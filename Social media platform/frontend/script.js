// Global variables
let currentUser = null;
let selectedImageFile = null;

// API base URL
const API_BASE_URL = 'http://localhost:5000';

// Initialize the app
document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();
    setupEventListeners();
    loadPosts();
});

// Check if user is authenticated
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        currentUser = JSON.parse(user);
        updateNavigation();
    } else {
        showLoginModal();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Image file input
    const imageInput = document.getElementById('postImage');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageSelect);
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Profile link
    const profileLink = document.getElementById('profileLink');
    if (profileLink) {
        profileLink.addEventListener('click', function (e) {
            e.preventDefault();
            if (currentUser) {
                window.location.href = `profile.html?id=${currentUser.id}`;
            }
        });
    }
}

// Handle image selection
function handleImageSelect(event) {
    const file = event.target.files[0];
    if (file) {
        selectedImageFile = file;
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('previewImg').src = e.target.result;
            document.getElementById('imagePreview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// Remove selected image
function removeImage() {
    selectedImageFile = null;
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('postImage').value = '';
}

// Create a new post
async function createPost() {
    if (!currentUser) {
        showLoginModal();
        return;
    }

    const content = document.getElementById('postContent').value.trim();
    if (!content) {
        alert('Please write something to post!');
        return;
    }

    try {
        const postData = {
            userId: currentUser.id,
            content: content,
            imageUrl: null
        };

        // For now, we'll just use the content. In a real app, you'd upload the image to a server
        if (selectedImageFile) {
            // Convert image to base64 for demo purposes
            const reader = new FileReader();
            reader.onload = function (e) {
                postData.imageUrl = e.target.result;
                submitPost(postData);
            };
            reader.readAsDataURL(selectedImageFile);
        } else {
            submitPost(postData);
        }
    } catch (error) {
        console.error('Error creating post:', error);
        alert('Error creating post. Please try again.');
    }
}

// Submit post to API
async function submitPost(postData) {
    try {
        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(postData)
        });

        if (response.ok) {
            // Clear form
            document.getElementById('postContent').value = '';
            removeImage();

            // Reload posts
            loadPosts();

            alert('Post created successfully!');
        } else {
            const error = await response.json();
            alert(error.error || 'Error creating post');
        }
    } catch (error) {
        console.error('Error submitting post:', error);
        alert('Error creating post. Please try again.');
    }
}

// Load posts from API
async function loadPosts() {
    const postsFeed = document.getElementById('postsFeed');
    const loadingSpinner = document.getElementById('loadingSpinner');

    if (loadingSpinner) loadingSpinner.style.display = 'block';
    if (postsFeed) postsFeed.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/posts`);
        if (response.ok) {
            const posts = await response.json();
            displayPosts(posts);
        } else {
            console.error('Error loading posts');
            if (postsFeed) postsFeed.innerHTML = '<p class="error">Error loading posts. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error loading posts:', error);
        if (postsFeed) postsFeed.innerHTML = '<p class="error">Error loading posts. Please try again.</p>';
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display posts in the feed
function displayPosts(posts) {
    const postsFeed = document.getElementById('postsFeed');
    if (!postsFeed) return;

    if (posts.length === 0) {
        postsFeed.innerHTML = '<p class="no-posts">No posts yet. Be the first to post something!</p>';
        return;
    }

    postsFeed.innerHTML = posts.map(post => createPostHTML(post)).join('');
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
                    <i class="fas fa-heart ${isPostLiked(post.id) ? 'liked' : ''}"></i>
                    <span>${post._count.likes || 0}</span>
                </div>
                <div class="post-action" onclick="viewPost('${post.id}')">
                    <i class="fas fa-comment"></i>
                    <span>${post._count.comments || 0}</span>
                </div>
            </div>
        </div>
    `;
}

// Check if current user liked a post
function isPostLiked(postId) {
    // This would need to be implemented with actual API calls
    // For now, return false
    return false;
}

// Toggle like on a post
async function toggleLike(postId) {
    if (!currentUser) {
        showLoginModal();
        return;
    }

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
            // Reload posts to update like count
            loadPosts();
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

// Show login modal
function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Update navigation based on user status
function updateNavigation() {
    const profileLink = document.getElementById('profileLink');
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

// Close modal when clicking outside
window.onclick = function (event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};
