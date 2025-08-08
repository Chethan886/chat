import { NextRequest, NextResponse } from 'next/server';
import { InstagramPostsAPI } from '@/lib/instagram-api';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const postId = url.searchParams.get('postId');
    const accessToken = url.searchParams.get('accessToken');
    const accountId = url.searchParams.get('accountId');

    if (!postId || !accessToken || !accountId) {
      return NextResponse.json(
        { error: 'Post ID, access token, and account ID are required' },
        { status: 400 }
      );
    }

    const instagramAPI = new InstagramPostsAPI(accessToken, accountId);
    const comments = await instagramAPI.fetchPostComments(postId);

    return NextResponse.json(comments);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch comments';
    console.error('Error fetching Instagram comments:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { commentId, message, accessToken, accountId } = await request.json();

    if (!commentId || !message || !accessToken || !accountId) {
      return NextResponse.json(
        { error: 'Comment ID, message, access token, and account ID are required' },
        { status: 400 }
      );
    }

    const instagramAPI = new InstagramPostsAPI(accessToken, accountId);
    const result = await instagramAPI.replyToComment(commentId, message);

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to post reply';
    console.error('Error posting Instagram reply:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
