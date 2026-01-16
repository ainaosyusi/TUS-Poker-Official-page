import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Activity, Announcement, Profile } from '@/types/database'

type AnnouncementWithAuthor = Announcement & { profiles: Pick<Profile, 'display_name'> | null }

export default async function HomePage() {
  const supabase = await createClient()

  // 最新の活動予定を取得
  const { data: activitiesData } = await supabase
    .from('activities')
    .select('*')
    .eq('status', 'scheduled')
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date', { ascending: true })
    .limit(3)

  // 最新のお知らせを取得
  const { data: announcementsData } = await supabase
    .from('announcements')
    .select('*, profiles(display_name)')
    .order('created_at', { ascending: false })
    .limit(3)

  const activities = activitiesData as Activity[] | null
  const announcements = announcementsData as AnnouncementWithAuthor[] | null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <section className="text-center py-12 bg-gradient-to-r from-green-600 to-green-800 rounded-2xl text-white mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          TUS Poker
        </h1>
        <p className="text-xl text-green-100 mb-6">
          東京理科大学ポーカーサークル
        </p>
        <p className="text-green-200 max-w-2xl mx-auto">
          戦略とスキルを磨き、仲間と切磋琢磨しよう
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        {/* 活動予定 */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">次回の活動</h2>
            <Link href="/activities" className="text-green-600 hover:text-green-700 text-sm">
              すべて見る
            </Link>
          </div>
          {activities && activities.length > 0 ? (
            <ul className="space-y-4">
              {activities.map((activity) => (
                <li key={activity.id} className="border-l-4 border-green-500 pl-4 py-2">
                  <div className="text-sm text-gray-500">
                    {new Date(activity.date).toLocaleDateString('ja-JP', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      weekday: 'short',
                    })}
                  </div>
                  <div className="font-medium text-gray-800">{activity.title}</div>
                  {activity.location && (
                    <div className="text-sm text-gray-600">{activity.location}</div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center py-8">
              現在予定されている活動はありません
            </p>
          )}
        </section>

        {/* お知らせ */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">お知らせ</h2>
            <Link href="/announcements" className="text-green-600 hover:text-green-700 text-sm">
              すべて見る
            </Link>
          </div>
          {announcements && announcements.length > 0 ? (
            <ul className="space-y-4">
              {announcements.map((announcement) => (
                <li key={announcement.id}>
                  <Link
                    href={`/announcements/${announcement.id}`}
                    className="block hover:bg-gray-50 rounded-lg p-3 -m-3 transition-colors"
                  >
                    <div className="text-sm text-gray-500">
                      {new Date(announcement.created_at).toLocaleDateString('ja-JP')}
                    </div>
                    <div className="font-medium text-gray-800">{announcement.title}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center py-8">
              お知らせはありません
            </p>
          )}
        </section>
      </div>

      {/* Quick Links */}
      <section className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          href="/members"
          className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow"
        >
          <div className="text-3xl mb-2">members</div>
          <div className="font-medium text-gray-800">メンバー</div>
        </Link>
        <Link
          href="/chips"
          className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow"
        >
          <div className="text-3xl mb-2">chips</div>
          <div className="font-medium text-gray-800">チップ管理</div>
        </Link>
        <Link
          href="/activities"
          className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow"
        >
          <div className="text-3xl mb-2">calendar</div>
          <div className="font-medium text-gray-800">活動予定</div>
        </Link>
        <Link
          href="/calculator"
          className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow"
        >
          <div className="text-3xl mb-2">calc</div>
          <div className="font-medium text-gray-800">精算ツール</div>
        </Link>
      </section>
    </div>
  )
}
