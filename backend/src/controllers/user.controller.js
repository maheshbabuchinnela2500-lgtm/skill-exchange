const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const profileSetup = async (req, res) => {
  try {
    const { role, teachSkills, learnSkills, bio } = req.body
    const userId = req.userId

    // Update user role and bio
    await prisma.user.update({
      where: { id: userId },
      data: { role, bio }
    })

    // Save each skill to database and link to user
    const allSkills = [
      ...teachSkills.map(name => ({ name, type: 'teach' })),
      ...learnSkills.map(name => ({ name, type: 'learn' }))
    ]

    for (const skillData of allSkills) {
      // Create skill if it doesn't exist
      const skill = await prisma.skill.upsert({
        where: { name: skillData.name },
        update: {},
        create: { name: skillData.name, category: 'General' }
      })

      // Link skill to user
      await prisma.userSkill.upsert({
        where: {
          userId_skillId_type: {
            userId,
            skillId: skill.id,
            type: skillData.type
          }
        },
        update: {},
        create: {
          userId,
          skillId: skill.id,
          type: skillData.type
        }
      })
    }

    res.json({ message: 'Profile setup complete' })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        skills: {
          include: { skill: true }
        }
      }
    })
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}
const getTeachers = async (req, res) => {
  try {
    const userId = req.userId

    const teachers = await prisma.user.findMany({
      where: {
        id: { not: userId },
        skills: { some: { type: 'teach' } }
      },
      include: {
        skills: { include: { skill: true } }
      }
    })

    const result = teachers.map(t => ({
      id: t.id,
      name: t.name,
      bio: t.bio,
      teachSkills: t.skills.filter(s => s.type === 'teach').map(s => s.skill.name),
      learnSkills: t.skills.filter(s => s.type === 'learn').map(s => s.skill.name),
      skillId: t.skills.find(s => s.type === 'teach')?.skillId
    }))

    res.json(result)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

module.exports = { profileSetup, getProfile, getTeachers }
 