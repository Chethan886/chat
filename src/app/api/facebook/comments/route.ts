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
    const postId = url.searchParams.get('postId');
    const accessToken = url.searchParams.get('accessToken');
    const pageId = url.searchParams.get('pageId');

    console.log('Facebook Comments API called with:', { postId, pageId, hasToken: !!accessToken });

    if (!postId || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Post ID, access token, and page ID are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const facebookAPI = new FacebookPostsAPI(accessToken, pageId);
    const comments = await facebookAPI.fetchPostComments(postId);

    console.log('Comments fetched successfully:', comments);

    return NextResponse.json(comments, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error fetching Facebook comments:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch comments' },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { commentId, message, accessToken, pageId } = await request.json();

    console.log('Facebook Comment Reply API called with:', { commentId, pageId, hasToken: !!accessToken, message });

    if (!commentId || !message || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Comment ID, message, access token, and page ID are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const facebookAPI = new FacebookPostsAPI(accessToken, pageId);
    const result = await facebookAPI.replyToComment(commentId, message);

    console.log('Reply sent successfully:', result);

    return NextResponse.json(result, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error posting Facebook reply:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to post reply' },
      { status: 500, headers: corsHeaders }
    );
  }
}
