import { NextRequest, NextResponse } from 'next/server';
import { FacebookPostsAPI } from '@/lib/facebook-api';

// Add CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new Response(null, { status: 200, headers: corsHeaders });
}

export async function GET(request: NextRequest) {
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

    console.log('Facebook Posts API called with:', { pageId, hasToken: !!accessToken, limit });

    if (!accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Access token and page ID are required' },
        { status: 400, headers: corsHeaders }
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

    console.log('Posts fetched successfully:', posts);

    return NextResponse.json(posts, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error fetching Facebook posts:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch posts' },
      { status: 500, headers: corsHeaders }
    );
  }
}
