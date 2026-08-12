import { useCallback, useState } from 'react'
import CameraCapture from './components/CameraCapture'
import UploadCapture from './components/UploadCapture'
import { recognizeImage, type OcrLanguage } from './ocr'
import './App.css'

type Mode = 'camera' | 'upload'
type Status = 'idle' | 'recognizing' | 'done' | 'error'

const LANGUAGE_OPTIONS: { value: OcrLanguage; label: string }[] = [
  { value: 'jpn+eng', label: '日本語 + 英語' },
  { value: 'jpn', label: '日本語' },
  { value: 'eng', label: '英語' },
]

export default function App() {
  const [mode, setMode] = useState<Mode>('camera')
  const [image, setImage] = useState<string | null>(null)
  const [language, setLanguage] = useState<OcrLanguage>('jpn+eng')
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [text, setText] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const runOcr = useCallback(async (dataUrl: string, lang: OcrLanguage) => {
    setStatus('recognizing')
    setErrorMessage(null)
    setProgress(0)
    setCopied(false)
    try {
      const result = await recognizeImage(dataUrl, lang, (p) => setProgress(p))
      setText(result.trim())
      setStatus('done')
    } catch (err) {
      setStatus('error')
      setErrorMessage(
        err instanceof Error ? err.message : '文字起こしに失敗しました',
      )
    }
  }, [])

  function handleCapture(dataUrl: string) {
    setImage(dataUrl)
    runOcr(dataUrl, language)
  }

  function handleRetry() {
    if (image) runOcr(image, language)
  }

  function handleReset() {
    setImage(null)
    setText('')
    setStatus('idle')
    setErrorMessage(null)
    setProgress(0)
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transcription.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>本のページ文字起こし</h1>
        <p className="subtitle">
          カメラで撮影するか写真をアップロードすると、自動で文字を読み取ります。
        </p>
      </header>

      <section className="controls-row">
        <div className="mode-toggle">
          <button
            type="button"
            className={mode === 'camera' ? 'tab active' : 'tab'}
            onClick={() => setMode('camera')}
          >
            カメラで撮影
          </button>
          <button
            type="button"
            className={mode === 'upload' ? 'tab active' : 'tab'}
            onClick={() => setMode('upload')}
          >
            写真をアップロード
          </button>
        </div>

        <label className="language-select">
          言語:
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as OcrLanguage)}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {!image && (
        <section className="capture-area">
          {mode === 'camera' ? (
            <CameraCapture onCapture={handleCapture} />
          ) : (
            <UploadCapture onCapture={handleCapture} />
          )}
        </section>
      )}

      {image && (
        <section className="result-area">
          <div className="image-preview">
            <img src={image} alt="読み取り対象のページ" />
            <button type="button" className="secondary-button" onClick={handleReset}>
              別の画像を選ぶ
            </button>
          </div>

          <div className="text-panel">
            {status === 'recognizing' && (
              <div className="progress-block">
                <p>文字を読み取っています…</p>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
                <span>{Math.round(progress * 100)}%</span>
              </div>
            )}

            {status === 'error' && (
              <div className="error-block">
                <p className="error-text">{errorMessage}</p>
                <button type="button" className="secondary-button" onClick={handleRetry}>
                  再試行
                </button>
              </div>
            )}

            {(status === 'done' || status === 'error') && (
              <>
                <textarea
                  className="result-textarea"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="読み取られたテキストがここに表示されます"
                  rows={16}
                />
                <div className="action-row">
                  <button type="button" className="secondary-button" onClick={handleRetry}>
                    再読み取り
                  </button>
                  <button type="button" className="secondary-button" onClick={handleCopy}>
                    {copied ? 'コピーしました' : 'コピー'}
                  </button>
                  <button type="button" className="primary-button" onClick={handleDownload}>
                    テキストをダウンロード
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
