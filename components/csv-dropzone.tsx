'use client'

import { Upload, FileSpreadsheet } from 'lucide-react'
import { useState } from 'react'

interface XlsxDropzoneProps {
  onFileSelected: (file: File) => void
}

const ACCEPTED_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
]

function isValidFile(file: File) {
  return ACCEPTED_TYPES.includes(file.type) || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
}

export function CsvDropzone({ onFileSelected }: XlsxDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0 && isValidFile(files[0])) {
      onFileSelected(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      onFileSelected(files[0])
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-12 text-center transition-all ${
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground/40 hover:bg-muted/20'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="p-3 rounded-lg bg-muted">
            <Upload className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">
              I-drag ang iyong inventory Excel file dito, o mag-browse
            </p>
            <p className="text-xs text-muted-foreground">
              Tinatanggap: <span className="font-medium text-foreground">.xlsx</span> files
            </p>
          </div>
          <label>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileInput}
              className="hidden"
            />
            <span className="inline-block mt-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold cursor-pointer hover:bg-primary/90 transition-colors">
              Pumili ng File
            </span>
          </label>
        </div>
      </div>

      <div className="text-center">
        <a
          href="/MarginGuard_Bulk_Template.xlsx"
          download="MarginGuard_Bulk_Template.xlsx"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground underline transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          I-download ang Excel Template (.xlsx)
        </a>
      </div>
    </div>
  )
}

