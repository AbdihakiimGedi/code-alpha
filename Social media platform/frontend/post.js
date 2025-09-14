// Global variables
let currentUser = null;
let currentPost = null;

// API base URL
const API_BASE_URL = 'http://localhost:5000';

// Initialize the post page
document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();
    setupEventListeners();
    loadPost();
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
}

// Load single post
async function loadPost() {
    // Get post ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');

    if (!postId) {
        showError('Post ID not found');
        return;
    }

    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) loadingSpinner.style.display = 'block';

    try {
        const response = await fetch(`${API_BASE_URL}/posts/${postId}`);
        if (response.ok) {
            const post = await response.json();
            currentPost = post;
            displayPost(post);
            loadComments(postId);
        } else {
            console.error('Error loading post');
            showError('Error loading post. Please try again.');
        }
    } catch (error) {
        console.error('Error loading post:', error);
        showError('Error loading post. Please try again.');
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display single post
function displayPost(post) {
    const postDetail = document.getElementById('postDetail');
    if (!postDetail) return;

    const postTime = new Date(post.createdAt).toLocaleDateString();
    const defaultAvatar = 'https://via.placeholder.com/40x40/1a73e8/ffffff?text=' + post.user.name.charAt(0).toUpperCase();

    postDetail.innerHTML = `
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
            <div class="post-action">
                <i class="fas fa-comment"></i>
                <span>${post.comments.length || 0}</span>
            </div>
            ${post.userId === currentUser.id ? `
                <div class="post-action" onclick="deletePost('${post.id}')">
                    <i class="fas fa-trash"></i>
                </div>
            ` : ''}
        </div>
    `;
}

// Load comments for the post
async function loadComments(postId) {
    try {
        const response = await fetch(`${API_BASE_URL}/comments/post/${postId}`);
        if (response.ok) {
            const comments = await response.json();
            displayComments(comments);
        } else {
            console.error('Error loading comments');
        }
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

// Display comments
function displayComments(comments) {
    const commentsList = document.getElementById('commentsList');
    if (!commentsList) return;

    if (comments.length === 0) {
        commentsList.innerHTML = '<p class="no-comments">No comments yet. Be the first to comment!</p>';
        return;
    }

    commentsList.innerHTML = comments.map(comment => createCommentHTML(comment)).join('');
}

// Create HTML for a single comment
function createCommentHTML(comment) {
    const commentTime = new Date(comment.createdAt).toLocaleDateString();
    const defaultAvatar = 'https://via.placeholder.com/32x32/1a73e8/ffffff?text=' + comment.user.name.charAt(0).toUpperCase();

    return `
        <div class="comment-item" data-comment-id="${comment.id}">
            <div class="comment-header">
                <img src="${comment.user.profileImage || defaultAvatar}" alt="${comment.user.name}" class="comment-avatar">
                <span class="comment-user">${comment.user.name}</span>
                <span class="comment-time">${commentTime}</span>
                ${comment.userId === currentUser.id ? `
                    <button class="btn btn-sm btn-secondary" onclick="deleteComment('${comment.id}')">Delete</button>
                ` : ''}
            </div>
            <div class="comment-content">${comment.content}</div>
        </div>
    `;
}

// Add a new comment
async function addComment() {
    if (!currentUser) {
        showError('Please login to comment');
        return;
    }

    const content = document.getElementById('commentContent').value.trim();
    if (!content) {
        showError('Please write a comment');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                postId: currentPost.id,
                userId: currentUser.id,
                content: content
            })
        });

        if (response.ok) {
            // Clear comment input
            document.getElementById('commentContent').value = '';

            // Reload comments
            loadComments(currentPost.id);

            // Update post like count
            loadPost();
        } else {
            const error = await response.json();
            showError(error.error || 'Error adding comment');
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        showError('Error adding comment. Please try again.');
    }
}

// Delete a comment
async function deleteComment(commentId) {
    if (!confirm('Are you sure you want to delete this comment?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/comments/${commentId}`, {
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
            // Reload comments
            loadComments(currentPost.id);
        } else {
            console.error('Error deleting comment');
            showError('Error deleting comment. Please try again.');
        }
    } catch (error) {
        console.error('Error deleting comment:', error);
        showError('Error deleting comment. Please try again.');
    }
}

// Toggle like on the post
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
            // Reload post to update like count
            loadPost();
        } else {
            console.error('Error toggling like');
        }
    } catch (error) {
        console.error('Error toggling like:', error);
    }
}

// Delete the post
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
            alert('Post deleted successfully!');
            // Redirect to home page
            window.location.href = 'index.html';
        } else {
            console.error('Error deleting post');
            alert('Error deleting post. Please try again.');
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        alert('Error deleting post. Please try again.');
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
