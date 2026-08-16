const express = require('express')
const cors = require('cors')
const http = require('http')
const { Server } = require('socket.io')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
require('dotenv').config()

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

app.use(cors())
app.use(express.json())

// Create uploads folder if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir))

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    cb(null, `audio_${Date.now()}.webm`)
  }
})
const upload = multer({ storage })

// Audio upload route
app.post('/api/upload/audio', upload.single('audio'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })
  const audioUrl = `http://localhost:5000/uploads/${req.file.filename}`
  console.log('Audio uploaded:', audioUrl)
  res.json({ audioUrl })
})

// Routes
app.use('/api/auth', require('./routes/auth.routes'))
app.use('/api/users', require('./routes/user.routes'))
app.use('/api/matches', require('./routes/match.routes'))
app.use('/api/learn-requests', require('./routes/learnRequest.routes'))
app.use('/api/notifications', require('./routes/notification.routes'))

app.get('/', (req, res) => {
  res.json({ message: 'Skill Exchange API running!' })
})

// Socket.io
io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('join_room', (matchId) => {
    socket.join(matchId)
    console.log(`User joined room: ${matchId}`)
  })

  socket.on('send_message', (data) => {
    io.to(data.matchId).emit('receive_message', data)
  })

  socket.on('typing', (data) => {
    socket.to(data.matchId).emit('user_typing', data)
  })

  socket.on('stop_typing', (data) => {
    socket.to(data.matchId).emit('user_stop_typing', data)
  })

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
  })

  socket.on('call_user', (data) => {
  socket.to(data.matchId).emit('incoming_call', {
    signal: data.signal,
    callerName: data.callerName
  })
})

socket.on('accept_call', (data) => {
  socket.to(data.matchId).emit('call_accepted', data.signal)
})

socket.on('end_call', (data) => {
  socket.to(data.matchId).emit('call_ended')
})

})

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})