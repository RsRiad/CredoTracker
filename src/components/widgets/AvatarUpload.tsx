"use client"

import { useRef, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Camera } from "lucide-react"
import { validateImage, toBase64 } from "@/lib/image-upload"

interface AvatarUploadProps {
  currentAvatar: string | null
  name: string
  onAvatarChange: (base64: string) => void
  size?: "sm" | "default" | "lg"
  className?: string
}

export function AvatarUpload({ currentAvatar, name, onAvatarChange, size = "lg", className }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "??"

  const handleClick = () => inputRef.current?.click()

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validationError = validateImage(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    try {
      const base64 = await toBase64(file)
      setPreview(base64)
      onAvatarChange(base64)
    } catch {
      setError("Failed to read image")
    }
  }

  const sizeClass = size === "sm" ? "size-10" : size === "lg" ? "size-16" : "size-12"

  return (
    <div className={`relative ${className ?? ""}`}>
      <button type="button" onClick={handleClick} className="group block">
        <Avatar className={`${sizeClass} ring-2 ring-transparent transition-all hover:ring-primary/50`}>
          <AvatarImage src={preview ?? currentAvatar ?? undefined} alt={name} />
          <AvatarFallback className="text-base">{initials}</AvatarFallback>
        </Avatar>
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
          <Camera className="size-5 text-white" />
        </div>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
