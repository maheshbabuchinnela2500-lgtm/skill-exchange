const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const getMatches = async (req, res) => {
  try {
    const userId = req.userId

    // Get current user's skills
    const mySkills = await prisma.userSkill.findMany({
      where: { userId },
      include: { skill: true }
    })

    const myTeachSkills = mySkills.filter(s => s.type === 'teach').map(s => s.skill.name)
    const myLearnSkills = mySkills.filter(s => s.type === 'learn').map(s => s.skill.name)

    // Get all other users with their skills
    const otherUsers = await prisma.user.findMany({
      where: { id: { not: userId }, role: 'both' },
      include: {
        skills: { include: { skill: true } }
      }
    })

    // Calculate match score for each user
    const matches = otherUsers.map(user => {
      const theirTeach = user.skills.filter(s => s.type === 'teach').map(s => s.skill.name)
      const theirLearn = user.skills.filter(s => s.type === 'learn').map(s => s.skill.name)

      const canTeachYou = theirTeach.filter(s => myLearnSkills.includes(s))
      const wantsToLearnFromYou = theirLearn.filter(s => myTeachSkills.includes(s))

      const score = Math.round(
        ((canTeachYou.length + wantsToLearnFromYou.length) /
        (myLearnSkills.length + myTeachSkills.length)) * 100
      )

      return {
        id: user.id,
        name: user.name,
        bio: user.bio,
        canTeachYou,
        wantsToLearnFromYou,
        score
      }
    }).filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score)

    res.json(matches)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const connectMatch = async (req, res) => {
  try {
    const userId = req.userId
    const { matchedUserId } = req.body

    // Check if match already exists
    const existing = await prisma.match.findFirst({
      where: {
        OR: [
          { userAId: userId, userBId: matchedUserId },
          { userAId: matchedUserId, userBId: userId }
        ]
      }
    })

    if (existing) {
      return res.json(existing)
    }

    // Create new match
    const match = await prisma.match.create({
      data: {
        userAId: userId,
        userBId: matchedUserId,
        score: 0,
        status: 'active'
      }
    })

    res.status(201).json(match)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const getMessages = async (req, res) => {
  try {
    const { matchId } = req.params
    const messages = await prisma.message.findMany({
      where: { matchId },
      include: { sender: { select: { id: true, name: true } } },
      orderBy: { sentAt: 'asc' }
    })
    res.json(messages)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

 const saveMessage = async (req, res) => {
  try {
    const { matchId, content, audioUrl, type } = req.body
    const message = await prisma.message.create({
      data: {
        matchId,
        senderId: req.userId,
        content: content || null,
        audioUrl: audioUrl || null,
        type: type || 'text'
      },
      include: { sender: { select: { id: true, name: true } } }
    })
    res.status(201).json(message)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}
module.exports = { getMatches, connectMatch, getMessages, saveMessage }