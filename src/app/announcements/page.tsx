'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Announcement, Profile, Database } from '@/types/database'

type AnnouncementInsert = Database['public']['Tables']['announcements']['Insert']

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<(Announcement & { profiles: Profile | null })[]>([])
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  })

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()

      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      const { data } = await supabase
        .from('announcements')
        .select('*, profiles(display_name)')
        .order('created_at', { ascending: false })

      setAnnouncements(data as (Announcement & { profiles: Profile | null })[] || [])
      setLoading(false)
    }

    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    const supabase = createClient()
    const insertData: AnnouncementInsert = {
      title: formData.title,
      content: formData.content,
      author_id: user.id,
    }
    const { error } = await supabase.from('announcements').insert(insertData as never)

    if (!error) {
      setShowForm(false)
      setFormData({ title: '', content: '' })
      // リロード
      const { data } = await supabase
        .from('announcements')
        .select('*, profiles(display_name)')
        .order('created_at', { ascending: false })
      setAnnouncements(data as (Announcement & { profiles: Profile | null })[] || [])
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-md p-6">
                <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">お知らせ</h1>
        {user && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            {showForm ? 'キャンセル' : '新規投稿'}
          </button>
        )}
      </div>

      {/* 新規投稿フォーム */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">お知らせを投稿</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                タイトル *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="タイトルを入力..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                内容 *
              </label>
              <textarea
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="内容を入力..."
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              投稿
            </button>
          </form>
        </div>
      )}

      {/* お知らせ一覧 */}
      {announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Link
              key={announcement.id}
              href={`/announcements/${announcement.id}`}
              className="block bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">{announcement.title}</h3>
              <p className="text-gray-600 line-clamp-2 mb-2">{announcement.content}</p>
              <div className="text-sm text-gray-500">
                {(announcement.profiles as Profile | null)?.display_name || '不明'} /
                {new Date(announcement.created_at).toLocaleDateString('ja-JP')}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500">お知らせはありません</p>
        </div>
      )}
    </div>
  )
}
