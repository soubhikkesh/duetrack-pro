'use client'
import { uploadProofAction } from './actions'
import { useState } from 'react'

export function UploadProofForm({ deadlineId }: { deadlineId: string }) {
    const [uploading, setUploading] = useState(false)

    return (
        <form action={async (formData) => {
            setUploading(true)
            await uploadProofAction(deadlineId, formData)
            setUploading(false)
        }} className="flex items-center gap-4">
            <input type="file" name="file" required className="block w-full text-sm text-slate-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 file:text-indigo-700
              hover:file:bg-indigo-100
            "/>
            <button type="submit" disabled={uploading} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-500 text-sm font-medium disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Upload'}
            </button>
        </form>
    )
}
