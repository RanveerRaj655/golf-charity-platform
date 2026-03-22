import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CharitySelector } from '@/components/dashboard/CharitySelector'

export default async function CharityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: charities }, { data: currentSelection }] = await Promise.all([
    supabase.from('charities').select('*').eq('is_active', true).order('is_featured', { ascending: false }),
    supabase.from('charity_selections').select('*, charities(*)').eq('user_id', user.id).maybeSingle(),
  ])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">My Charity</h1>
        <p className="text-slate-400 mt-1">
          Choose who benefits from your subscription. Minimum 10% goes to your chosen charity.
        </p>
      </div>
      <CharitySelector
        charities={charities ?? []}
        currentSelection={currentSelection}
        userId={user.id}
      />
    </div>
  )
}