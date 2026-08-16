const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const sendRequest = async (req, res) => {
  try {
    const { teacherId, skillId, message } = req.body
    const learnerId = req.userId

    const existing = await prisma.learnRequest.findFirst({
      where: { learnerId, teacherId, skillId }
    })
    if (existing) return res.status(400).json({ message: 'Request already sent' })

    const request = await prisma.learnRequest.create({
      data: { learnerId, teacherId, skillId, message }
    })

    // Get learner name
    const learner = await prisma.user.findUnique({ where: { id: learnerId } })

    // Notify teacher
    await prisma.notification.create({
      data: {
        userId: teacherId,
        message: `${learner.name} sent you a learn request!`,
        type: 'learn_request',
        fromId: learnerId,
        requestId: request.id
      }
    })

    res.status(201).json(request)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const getMyRequests = async (req, res) => {
  try {
    const requests = await prisma.learnRequest.findMany({
      where: { teacherId: req.userId },
      include: {
        learner: { select: { id: true, name: true, bio: true } },
        skill: true
      }
    })
    res.json(requests)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const respondRequest = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const request = await prisma.learnRequest.update({
      where: { id },
      data: { status }
    })

    // Get teacher name
    const teacher = await prisma.user.findUnique({ where: { id: req.userId } })

    // Notify learner
    const message = status === 'accepted'
      ? `🎉 ${teacher.name} accepted your learn request!`
      : `${teacher.name} declined your learn request.`

    await prisma.notification.create({
      data: {
        userId: request.learnerId,
        message,
        type: status === 'accepted' ? 'request_accepted' : 'request_declined',
        fromId: req.userId,
        requestId: id
      }
    })

    res.json(request)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const getSentRequests = async (req, res) => {
  try {
    const requests = await prisma.learnRequest.findMany({
      where: { learnerId: req.userId }
    })
    res.json(requests)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

module.exports = { sendRequest, getMyRequests, respondRequest, getSentRequests }