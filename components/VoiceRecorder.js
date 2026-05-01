import React, { useState, useRef } from 'react'

export default function VoiceRecorder({ onUpload }) {
  const [recording, setRecording] = useState(false)
  const [blobUrl, setBlobUrl] = useState(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    mediaRef.current = mr
    chunksRef.current = []
    mr.ondataavailable = e => chunksRef.current.push(e.data)
    mr.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const url = URL.createObjectURL(blob)
      setBlobUrl(url)
      // convert to base64
      const array = await blob.arrayBuffer()
      const base64 = arrayToBase64(array)
      const dataUrl = `data:audio/webm;base64,${base64}`
      if (onUpload) onUpload({ dataUrl, blob, url })
    }
    mr.start()
    setRecording(true)
  }

  function stop() {
    if (mediaRef.current) mediaRef.current.stop()
    setRecording(false)
  }

  function arrayToBase64(buffer) {
    let binary = ''
    const bytes = new Uint8Array(buffer)
    const len = bytes.byteLength
    for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i])
    return btoa(binary)
  }

  return (
    <div className="p-3 border rounded">
      <div className="flex items-center gap-2">
        {!recording ? (
          <button className="btn btn-primary" onClick={start}>Gravar</button>
        ) : (
          <button className="btn btn-danger" onClick={stop}>Parar</button>
        )}
        {blobUrl && <audio src={blobUrl} controls />}
      </div>
    </div>
  )
}
