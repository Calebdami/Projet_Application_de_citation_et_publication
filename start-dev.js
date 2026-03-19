const { spawn } = require('child_process')
const path = require('path')

// Start backend
const backend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit'
})

// Start frontend
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit'
})

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nShutting down servers...')
  backend.kill('SIGINT')
  frontend.kill('SIGINT')
  process.exit(0)
})

process.on('SIGTERM', () => {
  backend.kill('SIGTERM')
  frontend.kill('SIGTERM')
  process.exit(0)
})

console.log('🚀 Starting development servers...')
console.log('📡 Backend: http://localhost:5000')
console.log('🎨 Frontend: http://localhost:5173')
