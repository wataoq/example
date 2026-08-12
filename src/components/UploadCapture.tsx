import { useRef } from 'react'

type Props = {
  onCapture: (dataUrl: string) => void
}

export default function UploadCapture({ onCapture }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCapture(reader.result)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="upload-capture">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="file-input"
        id="upload-input"
      />
      <label htmlFor="upload-input" className="primary-button upload-label">
        写真を選択してアップロード
      </label>
    </div>
  )
}
