import { NextRequest, NextResponse } from 'next/server';
import { FacebookMessengerAPI } from '@/lib/facebook-api';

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

    console.log('Facebook Messages API called with:', { pageId, hasToken: !!accessToken });

    if (!accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Access token and page ID are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const messengerAPI = new FacebookMessengerAPI(accessToken, pageId);
    const conversations = await messengerAPI.fetchConversations();

    console.log('Conversations fetched successfully:', conversations);

    return NextResponse.json({ data: conversations }, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error fetching Facebook messages:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch messages' },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { recipientId, message, accessToken, pageId } = await request.json();

    console.log('Facebook Send Message API called with:', { recipientId, pageId, hasToken: !!accessToken });

    if (!recipientId || !message || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Recipient ID, message, access token, and page ID are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const messengerAPI = new FacebookMessengerAPI(accessToken, pageId);
    const result = await messengerAPI.sendDirectMessage(recipientId, message);

    console.log('Message sent successfully:', result);

    return NextResponse.json(result, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error sending Facebook message:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send message' },
      { status: 500, headers: corsHeaders }
    );
  }
}
