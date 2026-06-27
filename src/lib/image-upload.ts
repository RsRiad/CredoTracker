const MAX_SIZE_BYTES = 1 * 1024 * 1024 // 1 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

export function validateImage(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return "Only JPEG, PNG, WebP, and GIF images are allowed"
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "Image must be less than 1 MB"
  }
  return null
}

export function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)
  })
}
