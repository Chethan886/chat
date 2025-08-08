import { NextRequest, NextResponse } from 'next/server';
import { InstagramDirectMessagesAPI } from '@/lib/instagram-api';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const accessToken = url.searchParams.get('accessToken');
    const accountId = url.searchParams.get('accountId');

    if (!accessToken || !accountId) {
      return NextResponse.json(
        { error: 'Access token and account ID are required' },
        { status: 400 }
      );
    }

    const instagramDMAPI = new InstagramDirectMessagesAPI(accessToken, accountId);
    const conversations = await instagramDMAPI.fetchConversations();

    return NextResponse.json({ data: conversations });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch messages';
    console.error('Error fetching Instagram messages:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { recipientId, message, accessToken, accountId } = await request.json();

    if (!recipientId || !message || !accessToken || !accountId) {
      return NextResponse.json(
        { error: 'Recipient ID, message, access token, and account ID are required' },
        { status: 400 }
      );
    }

    const instagramDMAPI = new InstagramDirectMessagesAPI(accessToken, accountId);
    const result = await instagramDMAPI.sendDirectMessage(recipientId, message);

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
    console.error('Error sending Instagram message:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
  