import { NextRequest, NextResponse } from 'next/server';
import { FacebookMessengerAPI } from '@/lib/facebook-api';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const accessToken = url.searchParams.get('accessToken');
    const pageId = url.searchParams.get('pageId');

    if (!accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Access token and page ID are required' },
        { status: 400 }
      );
    }

    const messengerAPI = new FacebookMessengerAPI(accessToken, pageId);
    const conversations = await messengerAPI.fetchConversations();

    return NextResponse.json({ data: conversations });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch messages';
    console.error('Error fetching Facebook messages:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { recipientId, message, accessToken, pageId } = await request.json();

    if (!recipientId || !message || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Recipient ID, message, access token, and page ID are required' },
        { status: 400 }
      );
    }

    const messengerAPI = new FacebookMessengerAPI(accessToken, pageId);
    const result = await messengerAPI.sendDirectMessage(recipientId, message);

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
    console.error('Error sending Facebook message:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
