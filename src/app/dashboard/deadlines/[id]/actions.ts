'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function uploadProofAction(deadlineId: string, formData: FormData) {
    const supabase = createClient()
    const file = formData.get('file') as File

    if (!file) return

    // Upload to Storage
    const fileName = `${deadlineId}/${Date.now()}-${file.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from('proofs')
        .upload(fileName, file)

    if (uploadError) {
        console.error(uploadError)
        return { error: 'Upload failed' }
    }

    const { data: { user } } = await supabase.auth.getUser()

    const { error: dbError } = await supabase.from('proofs').insert({
        deadline_id: deadlineId,
        file_path: uploadData.path,
        file_name: file.name,
        uploaded_by: user?.id
    })

    if (dbError) {
        console.error(dbError)
    }

    revalidatePath(`/dashboard/deadlines/${deadlineId}`)
}

export async function markCompleteAction(deadlineId: string) {
    const supabase = createClient()
    await supabase.from('deadlines').update({ status: 'completed' }).eq('id', deadlineId)
    revalidatePath(`/dashboard/deadlines/${deadlineId}`)
}

export async function markPendingAction(deadlineId: string) {
    const supabase = createClient()
    await supabase.from('deadlines').update({ status: 'pending' }).eq('id', deadlineId)
    revalidatePath(`/dashboard/deadlines/${deadlineId}`)
}
