// Global variables
let currentUser = null;
let selectedConversation = null;
let selectedMessageImage = null;

// API base URL
const API_BASE_URL = 'http://localhost:5000';

// Initialize the chat page
document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();
    setupEventListeners();
    loadConversations();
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

    // Message image input
    const imageInput = document.getElementById('messageImage');
    if (imageInput) {
        imageInput.addEventListener('change', handleMessageImageSelect);
    }

    // Message input enter key
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
}

// Handle message image selection
function handleMessageImageSelect(event) {
    const file = event.target.files[0];
    if (file) {
        selectedMessageImage = file;
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('previewImg').src = e.target.result;
            document.getElementById('imagePreview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// Remove selected message image
function removeMessageImage() {
    selectedMessageImage = null;
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('messageImage').value = '';
}

// Load user conversations
async function loadConversations() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const conversationsContainer = document.querySelector('.conversations-container');

    if (loadingSpinner) loadingSpinner.style.display = 'block';
    if (conversationsContainer) conversationsContainer.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/chat/conversations/${currentUser.id}`);
        if (response.ok) {
            const conversations = await response.json();
            displayConversations(conversations);
        } else {
            console.error('Error loading conversations');
            if (conversationsContainer) conversationsContainer.innerHTML = '<p class="error">Error loading conversations. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
        if (conversationsContainer) conversationsContainer.innerHTML = '<p class="error">Error loading conversations. Please try again.</p>';
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display conversations list
function displayConversations(conversations) {
    const conversationsContainer = document.querySelector('.conversations-container');
    if (!conversationsContainer) return;

    if (conversations.length === 0) {
        conversationsContainer.innerHTML = '<p class="no-conversations">No conversations yet. Follow users to start chatting!</p>';
        return;
    }

    conversationsContainer.innerHTML = conversations.map(conversation => createConversationHTML(conversation)).join('');
}

// Create HTML for a single conversation
function createConversationHTML(conversation) {
    const defaultAvatar = 'https://via.placeholder.com/40x40/1a73e8/ffffff?text=' + conversation.user.name.charAt(0).toUpperCase();
    const lastMessage = conversation.lastMessage;
    const isCurrentUser = lastMessage.senderId === currentUser.id;
    const messagePreview = lastMessage.content || (lastMessage.imageUrl ? '📷 Image' : '');

    return `
        <div class="conversation-item" onclick="selectConversation('${conversation.userId}', '${conversation.user.name}')">
            <img src="${conversation.user.profileImage || defaultAvatar}" alt="${conversation.user.name}" class="conversation-avatar">
            <div class="conversation-info">
                <h4>${conversation.user.name}</h4>
                <p class="conversation-preview">
                    ${isCurrentUser ? 'You: ' : ''}${messagePreview}
                </p>
                <span class="conversation-time">${formatTime(lastMessage.createdAt)}</span>
            </div>
        </div>
    `;
}

// Select a conversation
async function selectConversation(userId, userName) {
    selectedConversation = { userId, userName };

    // Update chat header
    const chatHeader = document.getElementById('chatHeader');
    if (chatHeader) {
        chatHeader.innerHTML = `
            <h3>Chat with ${userName}</h3>
        `;
    }

    // Show chat input area
    const chatInputArea = document.getElementById('chatInputArea');
    if (chatInputArea) {
        chatInputArea.style.display = 'block';
    }

    // Load messages
    await loadMessages(userId);
}

// Load messages for a conversation
async function loadMessages(otherUserId) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    try {
        const response = await fetch(`${API_BASE_URL}/chat/conversation/${currentUser.id}/${otherUserId}`);
        if (response.ok) {
            const messages = await response.json();
            displayMessages(messages);

            // Mark messages as read
            markMessagesAsRead(otherUserId);
        } else {
            console.error('Error loading messages');
            chatMessages.innerHTML = '<p class="error">Error loading messages. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error loading messages:', error);
        chatMessages.innerHTML = '<p class="error">Error loading messages. Please try again.</p>';
    }
}

// Display messages
function displayMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    if (messages.length === 0) {
        chatMessages.innerHTML = '<p class="no-messages">No messages yet. Start the conversation!</p>';
        return;
    }

    chatMessages.innerHTML = messages.map(message => createMessageHTML(message)).join('');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Create HTML for a single message
function createMessageHTML(message) {
    const isCurrentUser = message.senderId === currentUser.id;
    const messageClass = isCurrentUser ? 'message-own' : 'message-other';
    const defaultAvatar = 'https://via.placeholder.com/32x32/1a73e8/ffffff?text=' + message.sender.name.charAt(0).toUpperCase();

    return `
        <div class="message ${messageClass}">
            <div class="message-content">
                ${message.content ? `<p>${message.content}</p>` : ''}
                ${message.imageUrl ? `<img src="${message.imageUrl}" alt="Message image" class="message-image">` : ''}
                <span class="message-time">${formatTime(message.createdAt)}</span>
            </div>
            ${!isCurrentUser ? `<img src="${message.sender.profileImage || defaultAvatar}" alt="${message.sender.name}" class="message-avatar">` : ''}
        </div>
    `;
}

// Send a message
async function sendMessage() {
    if (!selectedConversation) {
        alert('Please select a conversation first');
        return;
    }

    const content = document.getElementById('messageInput').value.trim();
    if (!content && !selectedMessageImage) {
        alert('Please write a message or select an image');
        return;
    }

    try {
        const messageData = {
            senderId: currentUser.id,
            receiverId: selectedConversation.userId,
            content: content || null,
            imageUrl: null
        };

        // Handle image upload
        if (selectedMessageImage) {
            const reader = new FileReader();
            reader.onload = function (e) {
                messageData.imageUrl = e.target.result;
                submitMessage(messageData);
            };
            reader.readAsDataURL(selectedMessageImage);
        } else {
            submitMessage(messageData);
        }
    } catch (error) {
        console.error('Error creating message:', error);
        alert('Error sending message. Please try again.');
    }
}

// Submit message to API
async function submitMessage(messageData) {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(messageData)
        });

        if (response.ok) {
            // Clear form
            document.getElementById('messageInput').value = '';
            removeMessageImage();

            // Reload messages
            await loadMessages(selectedConversation.userId);

            // Reload conversations to update preview
            loadConversations();
        } else {
            const error = await response.json();
            alert(error.error || 'Error sending message');
        }
    } catch (error) {
        console.error('Error submitting message:', error);
        alert('Error sending message. Please try again.');
    }
}

// Mark messages as read
async function markMessagesAsRead(otherUserId) {
    try {
        await fetch(`${API_BASE_URL}/chat/read/${otherUserId}/${currentUser.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
    } catch (error) {
        console.error('Error marking messages as read:', error);
    }
}

// Format time for display
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString();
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
