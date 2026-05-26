import { jsPDF } from 'jspdf'
import { format } from 'date-fns'
import type { PostWithImages } from '../types'

const MARGIN = 20
const PAGE_WIDTH = 210
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const LINE_HEIGHT = 6

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[]
  let cursorY = y
  for (const line of lines) {
    if (cursorY > 280) {
      doc.addPage()
      cursorY = MARGIN
    }
    doc.text(line, x, cursorY)
    cursorY += lineHeight
  }
  return cursorY
}

async function loadImageDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export async function exportWriterPostsToPdf(
  writer: string,
  posts: PostWithImages[],
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = MARGIN

  doc.setFontSize(22)
  doc.text(`${writer} — Blog Export`, MARGIN, y)
  y += 12

  doc.setFontSize(11)
  doc.setTextColor(100)
  doc.text(`Exported ${format(new Date(), 'PPpp')}`, MARGIN, y)
  y += 6
  doc.text(`${posts.length} post${posts.length === 1 ? '' : 's'}`, MARGIN, y)
  y += 14
  doc.setTextColor(0)

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i]
    if (i > 0) {
      doc.addPage()
      y = MARGIN
    }

    doc.setFontSize(16)
    y = addWrappedText(doc, post.title, MARGIN, y, CONTENT_WIDTH, 8)
    y += 4

    doc.setFontSize(10)
    doc.setTextColor(80)
    const meta = `${format(new Date(post.published_at), 'PPpp')} · ${post.writer}`
    y = addWrappedText(doc, meta, MARGIN, y, CONTENT_WIDTH, LINE_HEIGHT)
    y += 4
    doc.setTextColor(0)

    doc.setFontSize(11)
    if (post.body.trim()) {
      y = addWrappedText(doc, post.body, MARGIN, y, CONTENT_WIDTH, LINE_HEIGHT)
      y += 4
    }

    if (post.images.length > 0) {
      doc.setFontSize(10)
      doc.setTextColor(80)
      y = addWrappedText(
        doc,
        `Images (${post.images.length})`,
        MARGIN,
        y,
        CONTENT_WIDTH,
        LINE_HEIGHT,
      )
      doc.setTextColor(0)
      y += 2

      for (const img of post.images) {
        if (y > 240) {
          doc.addPage()
          y = MARGIN
        }

        const dataUrl = await loadImageDataUrl(img.public_url)
        if (dataUrl) {
          try {
            const imgW = 80
            const imgH = 55
            if (y + imgH > 285) {
              doc.addPage()
              y = MARGIN
            }
            doc.addImage(dataUrl, 'JPEG', MARGIN, y, imgW, imgH)
            y += imgH + 4
          } catch {
            y = addWrappedText(
              doc,
              img.public_url,
              MARGIN,
              y,
              CONTENT_WIDTH,
              LINE_HEIGHT,
            )
          }
        } else {
          y = addWrappedText(
            doc,
            img.public_url,
            MARGIN,
            y,
            CONTENT_WIDTH,
            LINE_HEIGHT,
          )
        }
      }
    }

    y += 6
  }

  const safeName = writer.trim().replace(/[^\w\-]+/g, '_') || 'writer'
  const filename = `${safeName}-blog-export-${format(new Date(), 'yyyy-MM-dd')}.pdf`
  doc.save(filename)
}
