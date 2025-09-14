const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Send a message to another user (only if they follow each other)
router.post('/send', async (req, res) => {
    try {
        const { senderId, receiverId, content, imageUrl } = req.body;

        if (!senderId || !receiverId || (!content && !imageUrl)) {
            return res.status(400).json({ error: 'Sender ID, receiver ID, and content or image are required' });
        }

        // Check if users follow each other (mutual follow)
        const senderFollowsReceiver = await prisma.follower.findUnique({
            where: {
                followerId_followingId: {
                    followerId: senderId,
                    followingId: receiverId
                }
            }
        });

        const receiverFollowsSender = await prisma.follower.findUnique({
            where: {
                followerId_followingId: {
                    followerId: receiverId,
                    followingId: senderId
                }
            }
        });

        // Only allow messaging if both users follow each other
        if (!senderFollowsReceiver || !receiverFollowsSender) {
            return res.status(403).json({ error: 'You can only message users who follow you back' });
        }

        const message = await prisma.message.create({
            data: {
                senderId,
                receiverId,
                content: content || null,
                imageUrl: imageUrl || null
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                }
            }
        });

        res.status(201).json(message);
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: 'Error sending message' });
    }
});

// Get conversation between two users
router.get('/conversation/:userId1/:userId2', async (req, res) => {
    try {
        const { userId1, userId2 } = req.params;

        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    {
                        senderId: userId1,
                        receiverId: userId2
                    },
                    {
                        senderId: userId2,
                        receiverId: userId1
                    }
                ]
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                }
            },
            orderBy: { createdAt: 'asc' }
        });

        res.json(messages);
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({ error: 'Error fetching conversation' });
    }
});

// Get all conversations for a user
router.get('/conversations/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        // Get all unique conversations for the user
        const conversations = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { receiverId: userId }
                ]
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Group conversations by the other user
        const conversationMap = new Map();
        conversations.forEach(message => {
            const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
            const otherUser = message.senderId === userId ? message.receiver : message.sender;

            if (!conversationMap.has(otherUserId)) {
                conversationMap.set(otherUserId, {
                    userId: otherUserId,
                    user: otherUser,
                    lastMessage: message,
                    unreadCount: 0
                });
            }
        });

        const conversationList = Array.from(conversationMap.values());
        res.json(conversationList);
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ error: 'Error fetching conversations' });
    }
});

// Mark messages as read
router.put('/read/:senderId/:receiverId', async (req, res) => {
    try {
        const { senderId, receiverId } = req.params;

        await prisma.message.updateMany({
            where: {
                senderId: senderId,
                receiverId: receiverId,
                read: false
            },
            data: {
                read: true
            }
        });

        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('Error marking messages as read:', error);
        res.status(500).json({ error: 'Error marking messages as read' });
    }
});

// Delete a message
router.delete('/:messageId', async (req, res) => {
    try {
        const { messageId } = req.params;
        const { userId } = req.body;

        // Check if user owns the message
        const message = await prisma.message.findUnique({
            where: { id: messageId }
        });

        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        if (message.senderId !== userId) {
            return res.status(403).json({ error: 'Not authorized to delete this message' });
        }

        await prisma.message.delete({
            where: { id: messageId }
        });

        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ error: 'Error deleting message' });
    }
});

module.exports = router;
