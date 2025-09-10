'use client'

import React from 'react'
import { createClient } from '@/lib/supabase/client'

type MediaItem = {
  name: string
  url: string
  created_at?: string
}

export default function CommunityMediaPanel({ communityId }: { communityId: string }) {
  const [files, setFiles] = React.useState<MediaItem[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const [isMember, setIsMember] = React.useState<boolean | null>(null)
  const [lightbox, setLightbox] = React.useState<MediaItem | null>(null)

  const supabase = React.useMemo(() => createClient(), [])
  const bucket = 'community-media'
  const folder = `${communityId}`

  const loadFiles = React.useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase.storage.from(bucket).list(folder, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
      if (error) throw error
      const withUrls: MediaItem[] = await Promise.all(
        (data || []).map(async (f) => {
          const { data: signed } = await supabase.storage.from(bucket).createSignedUrl(`${folder}/${f.name}`, 60 * 60)
          return { name: f.name, url: signed?.signedUrl || '', created_at: (f as any).created_at }
        })
      )
      setFiles(withUrls)
    } catch (e: any) {
      setError(e?.message || 'Failed to load media')
    } finally {
      setIsLoading(false)
    }
  }, [supabase, bucket, folder])

  React.useEffect(() => {
    // membership gate for uploads/deletes
    fetch(`/api/communities/membership-status?communityId=${communityId}`)
      .then((res) => (res.ok ? res.json() : { isMember: null }))
      .then((data) => setIsMember(typeof data?.isMember === 'boolean' ? data.isMember : null))
      .catch(() => setIsMember(null))

    loadFiles()
  }, [loadFiles])

  // Keyboard navigation for lightbox
  React.useEffect(() => {
    function handleKeyPress(e: KeyboardEvent) {
      if (lightbox && e.key === 'Escape') {
        setLightbox(null)
      }
    }
    
    if (lightbox) {
      document.addEventListener('keydown', handleKeyPress)
      document.body.style.overflow = 'hidden' // Prevent background scroll
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyPress)
      document.body.style.overflow = 'unset'
    }
  }, [lightbox])

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (isMember === false) {
      setError('You must be a member to upload media')
      e.target.value = ''
      return
    }

    // File size limit: 50MB
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB')
      e.target.value = ''
      return
    }

    // File type validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/mov']
    if (!allowedTypes.includes(file.type)) {
      setError('Only images (JPEG, PNG, GIF, WebP) and videos (MP4, WebM, MOV) are allowed')
      e.target.value = ''
      return
    }

    setUploading(true)
    setError(null)
    try {
      const ext = file.name.split('.').pop()
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
      const path = `${folder}/${Date.now()}_${sanitizedName}`
      const { error } = await supabase.storage.from(bucket).upload(path, file, { 
        upsert: false, 
        cacheControl: '3600', 
        contentType: file.type 
      })
      if (error) throw error
      await loadFiles()
    } catch (e: any) {
      setError(e?.message || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function onDelete(name: string) {
    if (!isMember) return
    const confirmed = window.confirm('Delete this media?')
    if (!confirmed) return
    try {
      setError(null)
      const res = await fetch('/api/communities/media/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityId, name }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Delete failed')
      }
      await loadFiles()
    } catch (e: any) {
      setError(e?.message || 'Delete failed')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <div className="text-sm text-gray-600 dark:text-gray-300">Share images and videos with your community</div>
          <div className="text-xs text-gray-500 mt-1">
            {isMember === false ? 'Join this community to upload media' : 'Max 50MB • Images: JPEG, PNG, GIF, WebP • Videos: MP4, WebM, MOV'}
          </div>
        </div>
        <label className={`btn ${isMember === false ? 'btn-outline' : 'btn-primary'} ${uploading ? 'opacity-75' : ''}`}>
          <input 
            type="file" 
            accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/mov" 
            onChange={onUpload} 
            className="hidden" 
            disabled={isMember === false || uploading || isMember === null} 
          />
          {uploading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Uploading…
            </span>
          ) : isMember === false ? 'Join to Upload' : (isMember === null ? 'Checking…' : 'Upload Media')}
        </label>
      </div>

      {error && (
        <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>
      )}

      {isLoading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : files.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No media yet</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((f) => (
            <div key={f.name} className="card p-2 group hover:shadow-md transition-shadow">
              <div className="relative">
                {f.name.match(/\.(mp4|mov|webm)$/i) ? (
                  <video src={f.url} controls className="w-full h-40 object-cover rounded" />
                ) : (
                  <img 
                    onClick={() => setLightbox(f)} 
                    src={f.url} 
                    alt={f.name} 
                    className="w-full h-40 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity" 
                    loading="lazy"
                  />
                )}
                {/* File type indicator */}
                <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                  {f.name.match(/\.(mp4|mov|webm)$/i) ? 'Video' : 'Image'}
                </div>
              </div>
              <div className="mt-2 space-y-2">
                <div className="text-xs text-gray-600 truncate" title={f.name}>
                  {f.name.replace(/^\d+_/, '')} {/* Remove timestamp prefix */}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs text-medium-contrast">
                    {f.created_at ? new Date(f.created_at).toLocaleDateString() : 'Recent'}
                  </div>
                  {isMember && (
                    <button 
                      className="text-xs text-red-600 hover:text-red-800 opacity-0 group-hover:opacity-100 transition-opacity" 
                      onClick={() => onDelete(f.name)}
                      title="Delete media"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => setLightbox(null)}>
          <div className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <button 
              className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 z-10"
              onClick={() => setLightbox(null)}
              title="Close (ESC)"
            >
              ✕
            </button>
            
            {/* Media content */}
            <div className="text-center">
              {lightbox.name.match(/\.(mp4|mov|webm)$/i) ? (
                <video 
                  src={lightbox.url} 
                  controls 
                  autoPlay 
                  className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
                />
              ) : (
                <img 
                  src={lightbox.url} 
                  alt={lightbox.name} 
                  className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain"
                />
              )}
              
              {/* Media info */}
              <div className="mt-4 text-gray-200">
                <div className="text-sm font-medium">{lightbox.name.replace(/^\d+_/, '')}</div>
                {lightbox.created_at && (
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(lightbox.created_at).toLocaleDateString()} at {new Date(lightbox.created_at).toLocaleTimeString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


