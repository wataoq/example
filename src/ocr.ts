import { createWorker } from 'tesseract.js'

export type OcrLanguage = 'jpn' | 'eng' | 'jpn+eng'

export async function recognizeImage(
  image: string | File | Blob,
  lang: OcrLanguage,
  onProgress: (progress: number, status: string) => void,
): Promise<string> {
  const worker = await createWorker(lang.split('+'), 1, {
    workerPath: '/tesseract/worker.min.js',
    corePath: '/tesseract',
    langPath: '/tesseract',
    gzip: true,
    logger: (m) => {
      if (typeof m.progress === 'number') {
        onProgress(m.progress, m.status)
      }
    },
  })

  try {
    const {
      data: { text },
    } = await worker.recognize(image)
    return text
  } finally {
    await worker.terminate()
  }
}
