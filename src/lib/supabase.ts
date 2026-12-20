import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isCloudConfigured = Boolean(url && publishableKey)
export const supabase = isCloudConfigured ? createClient(url, publishableKey) : null

export type Snippet = {
  id: string
  title: string
  code: string
  updated_at: string
  user_id: string
}
