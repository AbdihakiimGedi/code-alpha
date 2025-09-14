const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Follow/unfollow user
router.post('/', async (req, res) => {
    try {
        const { followerId, followingId } = req.body;

        if (!followerId || !followingId) {
            return res.status(400).json({ error: 'Follower ID and following ID are required' });
        }

        if (followerId === followingId) {
            return res.status(400).json({ error: 'Cannot follow yourself' });
        }

        // Check if already following
        const existingFollow = await prisma.follower.findUnique({
            where: {
                followerId_followingId: {
                    followerId,
                    followingId
                }
            }
        });

        if (existingFollow) {
            // Unfollow
            await prisma.follower.delete({
                where: {
                    followerId_followingId: {
                        followerId,
                        followingId
                    }
                }
            });

            res.json({ message: 'User unfollowed', following: false });
        } else {
            // Follow
            await prisma.follower.create({
                data: {
                    followerId,
                    followingId
                }
            });

            res.json({ message: 'User followed', following: true });
        }
    } catch (error) {
        console.error('Error toggling follow:', error);
        res.status(500).json({ error: 'Error toggling follow' });
    }
});

// Check if user is following another user
router.get('/check/:followerId/:followingId', async (req, res) => {
    try {
        const { followerId, followingId } = req.params;

        const follow = await prisma.follower.findUnique({
            where: {
                followerId_followingId: {
                    followerId,
                    followingId
                }
            }
        });

        res.json({ following: !!follow });
    } catch (error) {
        console.error('Error checking follow:', error);
        res.status(500).json({ error: 'Error checking follow' });
    }
});

// Get followers count for a user
router.get('/followers/count/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        const count = await prisma.follower.count({
            where: { followingId: userId }
        });

        res.json({ count });
    } catch (error) {
        console.error('Error getting followers count:', error);
        res.status(500).json({ error: 'Error getting followers count' });
    }
});

// Get following count for a user
router.get('/following/count/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        const count = await prisma.follower.count({
            where: { followerId: userId }
        });

        res.json({ count });
    } catch (error) {
        console.error('Error getting following count:', error);
        res.status(500).json({ error: 'Error getting following count' });
    }
});

// Get list of followers for a user
router.get('/followers/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        const followers = await prisma.follower.findMany({
            where: { followingId: userId },
            include: {
                follower: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                }
            }
        });

        res.json(followers.map(f => f.follower));
    } catch (error) {
        console.error('Error getting followers:', error);
        res.status(500).json({ error: 'Error getting followers' });
    }
});

// Get list of users that a user is following
router.get('/following/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        const following = await prisma.follower.findMany({
            where: { followerId: userId },
            include: {
                following: {
                    select: {
                        id: true,
                        name: true,
                        profileImage: true
                    }
                }
            }
        });

        res.json(following.map(f => f.following));
    } catch (error) {
        console.error('Error getting following:', error);
        res.status(500).json({ error: 'Error getting following' });
    }
});

module.exports = router;
