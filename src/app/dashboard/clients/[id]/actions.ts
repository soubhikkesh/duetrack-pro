'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function assignServiceAction(clientId: string, formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: profile } = await supabase.from('users').select('firm_id').eq('id', user?.id).single()
    if (!profile) throw new Error("No profile")

    const serviceId = formData.get('serviceId') as string
    const firstDueDate = formData.get('firstDueDate') as string
    const periodLabel = formData.get('periodLabel') as string

    const { error: csError } = await supabase.from('client_services').insert({
        firm_id: profile.firm_id,
        client_id: clientId,
        service_id: serviceId
    })

    if (csError) {
        console.error(csError)
        // If duplicate, maybe we still want to add a deadline?
        // But strictly "Assign Service" implies creating the subscription.
        // If subscription exists, maybe we just fail silently or return error.
        return { error: 'Service already assigned or error occurred' }
    }

    const { error: dError } = await supabase.from('deadlines').insert({
        firm_id: profile.firm_id,
        client_id: clientId,
        service_id: serviceId,
        due_date: firstDueDate,
        period_label: periodLabel,
        status: 'pending'
    })

    if (dError) console.error(dError)

    revalidatePath(`/dashboard/clients/${clientId}`)
}
