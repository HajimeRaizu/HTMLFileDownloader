import { useState } from 'react'
import './App.css'

/**
 * Convert a user-pasted video link into an embeddable iframe URL.
 * Handles Google Drive, YouTube, and Vimeo. Leaves anything else untouched.
 */
function normalizeVideoUrl(rawUrl) {
  if (!rawUrl) return rawUrl
  const url = rawUrl.trim()

  // ── Google Drive ────────────────────────────────
  const driveFileMatch = url.match(
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
  )
  if (driveFileMatch) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`
  }
  const driveOpenMatch = url.match(
    /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/
  )
  if (driveOpenMatch) {
    return `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`
  }

  // ── YouTube ─────────────────────────────────────
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
  )
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`
  }
  if (/youtube\.com\/embed\//.test(url)) {
    return url
  }

  // ── Vimeo ───────────────────────────────────────
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`
  }

  return url
}

function App() {
  // Links start empty
  const [bgUrl, setBgUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  
  // Dimensions and rotation have defaults
  const [rotation, setRotation] = useState(90)
  const [videoWidth, setVideoWidth] = useState(640)
  const [videoHeight, setVideoHeight] = useState(360)

  const handleVideoUrlChange = (e) => {
    setVideoUrl(normalizeVideoUrl(e.target.value))
  }

  const buildHtml = () => {
    const rot = Number(rotation) || 0
    const isQuarterTurn = rot === 90 || rot === 270

    const bgWidth = isQuarterTurn ? '100vh' : '100vw'
    const bgHeight = isQuarterTurn ? '100vw' : '100vh'

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <style>
        html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            overflow: hidden;
        }

        body {
            display: flex;
            height: 100vh;
            justify-content: center;
            align-items: center;
            position: relative;
        }

        .bg {
            position: fixed;
            top: 50%;
            left: 50%;
            width: ${bgWidth};
            height: ${bgHeight};
            object-fit: cover;
            transform: translate(-50%, -50%) rotate(${rot}deg);
            z-index: -1;
            pointer-events: none;
        }
    </style>
</head>
<body>
    <img class="bg" src="${bgUrl}" alt="">
    <iframe 
        src="${videoUrl}" 
        width="${videoWidth}" 
        height="${videoHeight}" 
        allow="autoplay; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin"
        frameborder="0">
    </iframe>
</body>
</html>`
  }

  const handleDownload = () => {
    const html = buildHtml()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'index.html'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handlePreview = () => {
    const html = buildHtml()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }

  return (
    <div className="app">
      <h1>Background + Video HTML Builder</h1>
      <p className="subtitle">
        Fill in the values below and download the HTML file.
      </p>

      <div className="form-container">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            handleDownload()
          }}
        >
          <label>
            Background image URL
            <input
              type="url"
              value={bgUrl}
              onChange={(e) => setBgUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              required
            />
          </label>

          <label>
            Video embed URL
            <input
              type="url"
              value={videoUrl}
              onChange={handleVideoUrlChange}
              placeholder="Paste a Google Drive, YouTube, or Vimeo link"
              required
            />
            {videoUrl && videoUrl !== 'https://' && (
              <small className="url-hint">
                Using: {videoUrl}
              </small>
            )}
          </label>

          <label>
            Background rotation: <strong>{rotation}°</strong>
            <input
              type="range"
              min="0"
              max="180"
              step="1"
              value={rotation}
              onChange={(e) => setRotation(e.target.value)}
            />
          </label>

          <div className="row">
            <label>
              Video width (px)
              <input
                type="number"
                min="100"
                value={videoWidth}
                onChange={(e) => setVideoWidth(e.target.value)}
              />
            </label>
            <label>
              Video height (px)
              <input
                type="number"
                min="100"
                value={videoHeight}
                onChange={(e) => setVideoHeight(e.target.value)}
              />
            </label>
          </div>

          <div className="buttons">
            <button
              type="button"
              onClick={handlePreview}
              className="secondary"
            >
              Preview in new tab
            </button>
            <button type="submit">Download HTML</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default App