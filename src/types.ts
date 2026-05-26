export interface Post {
  id: string
  title: string
  writer: string
  published_at: string
  body: string
  created_at: string
}

export interface PostImage {
  id: string
  post_id: string
  storage_path: string
  public_url: string
  sort_order: number
  created_at: string
}

export interface PostWithImages extends Post {
  images: PostImage[]
}
