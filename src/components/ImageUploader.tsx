import { useRef } from 'react'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

interface ImageUploaderProps {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}

export function ImageUploader({ files, onChange, disabled }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSelect(list: FileList | null) {
    if (!list?.length) return
    const valid = Array.from(list).filter((f) => ALLOWED.includes(f.type))
    onChange([...files, ...valid])
  }

  function removeAt(index: number) {
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-300">
        Images (optional, multiple)
      </label>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED.join(',')}
        multiple
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          handleSelect(e.target.files)
          e.target.value = ''
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="min-h-11 w-full rounded-xl border border-dashed border-slate-600 bg-slate-900/50 px-4 py-3 text-sm text-slate-300 transition hover:border-violet-500 hover:text-white disabled:opacity-50"
      >
        Choose images (JPEG, PNG, WebP, GIF · max 5 MB each)
      </button>

      {files.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="relative overflow-hidden rounded-xl border border-slate-700"
            >
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="aspect-square w-full object-cover"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeAt(i)}
                className="absolute right-1 top-1 min-h-8 min-w-8 rounded-lg bg-slate-950/80 px-2 text-xs text-white hover:bg-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
