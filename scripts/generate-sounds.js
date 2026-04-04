// WAV 비프음 생성 스크립트
const fs = require('fs')
const path = require('path')

function generateWav(frequency, durationSec, sampleRate = 44100, fadeRatio = 0.4) {
  const numSamples = Math.floor(sampleRate * durationSec)
  const buf = Buffer.alloc(44 + numSamples * 2)

  // RIFF header
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + numSamples * 2, 4)
  buf.write('WAVE', 8)

  // fmt chunk
  buf.write('fmt ', 12)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)   // PCM
  buf.writeUInt16LE(1, 22)   // mono
  buf.writeUInt32LE(sampleRate, 24)
  buf.writeUInt32LE(sampleRate * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)

  // data chunk
  buf.write('data', 36)
  buf.writeUInt32LE(numSamples * 2, 40)

  const fadeOutStart = Math.floor(numSamples * (1 - fadeRatio))

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate
    let envelope = 1.0
    if (i > fadeOutStart) {
      envelope = 1 - (i - fadeOutStart) / (numSamples - fadeOutStart)
    }
    const sample = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.75
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2)
  }

  return buf
}

const dir = path.join(__dirname, '../public/sounds')
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

// 짧은 클릭음: 880Hz, 80ms
fs.writeFileSync(path.join(dir, 'click.wav'), generateWav(880, 0.08, 44100, 0.5))
console.log('click.wav 생성 완료')

// 타임아웃 알람: 660Hz, 700ms
fs.writeFileSync(path.join(dir, 'timeout.wav'), generateWav(660, 0.7, 44100, 0.4))
console.log('timeout.wav 생성 완료')
