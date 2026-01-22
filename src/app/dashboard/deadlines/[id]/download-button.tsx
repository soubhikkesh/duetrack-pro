'use client'
import { createClient } from '@/utils/supabase/client'
import { Download } from 'lucide-react'
import { useState } from 'react'

export function DownloadButton({ path, fileName }: { path: string, fileName: string }) {
    const supabase = createClient()
    const [loading, setLoading] = useState(false)

    const handleDownload = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase.storage.from('proofs').createSignedUrl(path, 60)
            if (error) throw error
            if (data?.signedUrl) {
                window.open(data.signedUrl, '_blank')
            }
        } catch (e) {
            console.error(e)
            alert('Failed to download file')
        } finally {
            setLoading(false)
        }
    }

    return (
        <button onClick={handleDownload} disabled={loading} className="text-indigo-600 hover:text-indigo-900" title={`Download ${fileName}`}>
            <Download size={18} />
        </button>
    )
}
