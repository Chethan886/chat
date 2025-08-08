import { NextRequest, NextResponse } from 'next/server';
import { FacebookPostsAPI } from '@/lib/facebook-api';

export async function GET(request: NextRequest) {
  console.log('Facebook Posts API route called');
  
  try {
    const url = new URL(request.url);
    const accessToken = url.searchParams.get('accessToken');
    const pageId = url.searchParams.get('pageId');
    const after = url.searchParams.get('after');
    const before = url.searchParams.get('before');
    const category = url.searchParams.get('category');
    const type = url.searchParams.get('type');
    const fromDate = url.searchParams.get('fromDate');
    const toDate = url.searchParams.get('toDate');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    console.log('Parameters received:', { pageId, hasToken: !!accessToken, limit });

    if (!accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Access token and page ID are required' },
        { status: 400 }
      );
    }

    const facebookAPI = new FacebookPostsAPI(accessToken, pageId);
    const posts = await facebookAPI.fetchPosts({
      after: after || undefined,
      before: before || undefined,
      category: category || undefined,
      type: type || undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      limit,
    });

    console.log('Posts fetched successfully');
    return NextResponse.json(posts);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch posts';
    console.error('Error fetching Facebook posts:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
