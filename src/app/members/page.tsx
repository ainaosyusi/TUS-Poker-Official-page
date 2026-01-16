import { createClient } from '@/lib/supabase/server'
import type { Profile, ChipBalance } from '@/types/database'

type ProfileWithChips = Profile & { chip_balances: ChipBalance[] }

export default async function MembersPage() {
  const supabase = await createClient()

  const { data: profiles } = await supabase
    .from('profiles')
    .select('*, chip_balances(balance)')
    .order('created_at', { ascending: true })

  const typedProfiles = profiles as ProfileWithChips[] | null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">メンバー一覧</h1>

      {typedProfiles && typedProfiles.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {typedProfiles.map((profile) => (
            <div
              key={profile.id}
              className="bg-white rounded-xl shadow-md p-6 flex items-center space-x-4"
            >
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-lg">
                {profile.display_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-800">
                  {profile.display_name}
                </div>
                <div className="text-sm text-gray-500">
                  {profile.role === 'admin' ? '管理者' : 'メンバー'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">チップ</div>
                <div className="font-bold text-green-600">
                  {profile.chip_balances?.[0]?.balance?.toLocaleString() ?? 0}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">メンバーはまだいません</p>
        </div>
      )}
    </div>
  )
}
