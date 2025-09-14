const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Toggle like on post
router.post('/', async (req, res) => {
    try {
        const { postId, userId } = req.body;

        if (!postId || !userId) {
            return res.status(400).json({ error: 'Post ID and user ID are required' });
        }

        // Check if user already liked the post
        const existingLike = await prisma.like.findUnique({
            where: {
                postId_userId: {
                    postId,
                    userId
                }
            }
        });

        if (existingLike) {
            // Unlike the post
            await prisma.like.delete({
                where: {
                    postId_userId: {
                        postId,
                        userId
                    }
                }
            });

            res.json({ message: 'Post unliked', liked: false });
        } else {
            // Like the post
            await prisma.like.create({
                data: {
                    postId,
                    userId
                }
            });

            res.json({ message: 'Post liked', liked: true });
        }
    } catch (error) {
        console.error('Error toggling like:', error);
        res.status(500).json({ error: 'Error toggling like' });
    }
});

// Check if user liked a post
router.get('/check/:postId/:userId', async (req, res) => {
    try {
        const { postId, userId } = req.params;

        const like = await prisma.like.findUnique({
            where: {
                postId_userId: {
                    postId,
                    userId
                }
            }
        });

        res.json({ liked: !!like });
    } catch (error) {
        console.error('Error checking like:', error);
        res.status(500).json({ error: 'Error checking like' });
    }
});

// Get like count for a post
router.get('/count/:postId', async (req, res) => {
    try {
        const postId = req.params.postId;

        const count = await prisma.like.count({
            where: { postId }
        });

        res.json({ count });
    } catch (error) {
        console.error('Error getting like count:', error);
        res.status(500).json({ error: 'Error getting like count' });
    }
});

module.exports = router;
