import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  // Fetch user profile from public table
  const { data: userProfile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fallback if profile not found (should not happen in valid state)
  const role = userProfile?.role || 'staff'
  const name = userProfile?.full_name || user.email || 'User'

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
       {/* Sidebar */}
       <div className="hidden md:flex h-full">
         <Sidebar userRole={role} userName={name} />
       </div>

       {/* Main Content */}
       <main className="flex-1 overflow-auto w-full">
         <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 py-8">
           {children}
         </div>
       </main>
    </div>
  )
}
