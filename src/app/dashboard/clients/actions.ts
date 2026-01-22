'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createClientAction(formData: FormData) {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = formData.get('name') as string
  const pan = formData.get('pan') as string
  const gstin = formData.get('gstin') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string

  // Fetch firm_id
  const { data: userProfile } = await supabase.from('users').select('firm_id').eq('id', user.id).single()

  if (!userProfile) throw new Error('User profile not found')

  const { error } = await supabase.from('clients').insert({
    firm_id: userProfile.firm_id,
    name,
    pan,
    gstin,
    email,
    phone
  })

  if (error) {
    // In a real app we would return validation errors to the form
    console.error(error)
    throw new Error('Failed to create client')
  }

  revalidatePath('/dashboard/clients')
  redirect('/dashboard/clients')
}

export async function deleteClientAction(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('clients').delete().eq('id', id)
    if (error) throw error
    revalidatePath('/dashboard/clients')
}
