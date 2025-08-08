import { NextRequest, NextResponse } from 'next/server';
import { FacebookPostsAPI } from '@/lib/facebook-api';

export async function GET(request: NextRequest) {
  console.log('Facebook Comments API route called');
  
  try {
    const url = new URL(request.url);
    const postId = url.searchParams.get('postId');
    const accessToken = url.searchParams.get('accessToken');
    const pageId = url.searchParams.get('pageId');

    console.log('Parameters received:', { 
      postId: postId ? `${postId.substring(0, 20)}...` : 'null',
      pageId,
      hasToken: !!accessToken 
    });

    if (!postId || !accessToken || !pageId) {
      console.log('Missing required parameters');
      return NextResponse.json(
        { error: 'Post ID, access token, and page ID are required' },
        { status: 400 }
      );
    }

    console.log('Creating FacebookPostsAPI instance...');
    const facebookAPI = new FacebookPostsAPI(accessToken, pageId);
    
    console.log('Fetching comments for post:', postId);
    const comments = await facebookAPI.fetchPostComments(postId);

    console.log('Comments fetched successfully:', comments);
    return NextResponse.json(comments);
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch comments';
    console.error('Error in Facebook comments API:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { commentId, message, accessToken, pageId } = await request.json();

    if (!commentId || !message || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Comment ID, message, access token, and page ID are required' },
        { status: 400 }
      );
    }

    const facebookAPI = new FacebookPostsAPI(accessToken, pageId);
    const result = await facebookAPI.replyToComment(commentId, message);

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to post reply';
    console.error('Error posting Facebook reply:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
