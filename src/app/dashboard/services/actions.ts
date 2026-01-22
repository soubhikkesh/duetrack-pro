'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createServiceAction(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase.from('users').select('firm_id').eq('id', user.id).single()

  const name = formData.get('name') as string
  const frequency = formData.get('frequency') as string
  const description = formData.get('description') as string

  await supabase.from('services').insert({
    firm_id: profile?.firm_id,
    name,
    frequency,
    description
  })

  revalidatePath('/dashboard/services')
}

export async function deleteServiceAction(id: string) {
  const supabase = createClient()
  await supabase.from('services').delete().eq('id', id)
  revalidatePath('/dashboard/services')
}
