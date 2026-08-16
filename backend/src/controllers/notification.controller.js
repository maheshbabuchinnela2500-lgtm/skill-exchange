const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' }
    })
    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const markAsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.userId },
      data: { isRead: true }
    })
    res.json({ message: 'Marked as read' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

module.exports = { getNotifications, markAsRead }