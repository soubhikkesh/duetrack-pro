import { createAdminClient } from '@/utils/supabase/admin'
import { NextResponse } from 'next/server'
import { addDays, format } from 'date-fns'

export const dynamic = 'force-dynamic'

interface DeadlineWithDetails {
  id: string
  due_date: string
  clients: { name: string; email?: string } | null
  services: { name: string } | null
}

export async function GET() {
  const supabase = createAdminClient()
  const today = new Date()

  const daysToCheck = [1, 3, 7]
  const targetDates = daysToCheck.map(days => format(addDays(today, days), 'yyyy-MM-dd'))

  const { data: deadlines, error } = await supabase
    .from('deadlines')
    .select(`
        *,
        clients (name, email),
        services (name)
    `)
    .in('due_date', targetDates)
    .eq('status', 'pending')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Mock Email Sending
  const logs: string[] = []
  if (deadlines && deadlines.length > 0) {
      for (const deadline of deadlines) {
          const d = deadline as unknown as DeadlineWithDetails

          if (!d.clients || !d.services) continue

          const dueDate = new Date(d.due_date)
          const timeDiff = dueDate.getTime() - today.getTime()
          const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24))

          const message = `Reminder: ${d.clients.name} - ${d.services.name} is due in ${daysLeft} days (${d.due_date}).`
          console.log(`[EMAIL MOCK] To: Firm Admin, Subject: Deadline Reminder, Body: ${message}`)
          logs.push(message)
      }
  }

  return NextResponse.json({ success: true, sent: logs.length, logs })
}
