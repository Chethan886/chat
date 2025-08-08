import { NextRequest, NextResponse } from 'next/server';
import { InstagramPostsAPI } from '@/lib/instagram-api';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const accessToken = url.searchParams.get('accessToken');
    const accountId = url.searchParams.get('accountId');
    const after = url.searchParams.get('after');
    const before = url.searchParams.get('before');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    if (!accessToken || !accountId) {
      return NextResponse.json(
        { error: 'Access token and account ID are required' },
        { status: 400 }
      );
    }

    const instagramAPI = new InstagramPostsAPI(accessToken, accountId);
    const posts = await instagramAPI.fetchPosts({
      after: after || undefined,
      before: before || undefined,
      limit,
    });

    return NextResponse.json(posts);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch posts';
    console.error('Error fetching Instagram posts:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
