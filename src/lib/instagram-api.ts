import axios from 'axios';

// Types for Instagram API
export interface InstagramPost {
  id: string;
  caption?: string;
  timestamp: string;
  media_url?: string;
  username?: string;
  owner?: {
    username: string;
  };
}

export interface InstagramComment {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  like_count?: number;
  replies?: {
    data: InstagramComment[];
  };
}

export interface InstagramThread {
  id: string;
  messages: {
    data: InstagramMessage[];
  };
}

export interface InstagramMessage {
  id: string;
  from: {
    username?: string;
    name?: string;
    email: string;
    id: string;
  };
  to: {
    data: Array<{ username?: string; name?: string; email: string; id: string }>;
  };
  message: string;
  created_time: string;
  sender?: string;
}

// Instagram Posts API Functions
export class InstagramPostsAPI {
  private accessToken: string;
  private accountId: string;

  constructor(accessToken: string, accountId: string) {
    this.accessToken = accessToken;
    this.accountId = accountId;
  }

  /**
   * Fetch Instagram posts
   */
  async fetchPosts(options: {
    after?: string;
    before?: string;
    limit?: number;
  } = {}): Promise<{
    data: InstagramPost[];
    paging?: { previous?: string; next?: string };
  }> {
    const { after, before, limit = 10 } = options;

    let apiUrl = `https://graph.facebook.com/v21.0/${this.accountId}/media?fields=id,caption,timestamp,media_url,username,owner{username}&limit=${limit}&access_token=${this.accessToken}`;

    if (after) {
      apiUrl += `&after=${after}`;
    } else if (before) {
      apiUrl += `&before=${before}`;
    }

    try {
      const response = await axios.get(apiUrl);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch Instagram posts: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to fetch Instagram posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Fetch comments for a specific Instagram post
   */
  async fetchPostComments(postId: string): Promise<{
    data: InstagramComment[];
  }> {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v21.0/${postId}/comments?fields=username,text,timestamp,like_count,replies{media,from,username,text,like_count}&access_token=${this.accessToken}`
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch Instagram comments: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to fetch Instagram comments: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Reply to an Instagram comment
   */
  async replyToComment(commentId: string, message: string): Promise<{
    success: boolean;
    data?: unknown;
  }> {
    try {
      const response = await axios.post(
        `https://graph.facebook.com/v21.0/${commentId}/replies`,
        {
          message,
          access_token: this.accessToken,
        }
      );
      return { success: true, data: response.data };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to reply to Instagram comment: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to reply to Instagram comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Like an Instagram comment
   */
  async likeComment(commentId: string): Promise<{ success: boolean }> {
    try {
      await axios.post(
        `https://graph.facebook.com/v21.0/${commentId}/likes`,
        { access_token: this.accessToken }
      );
      return { success: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to like Instagram comment: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to like Instagram comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }
}

// Instagram Direct Messages API Functions
export class InstagramDirectMessagesAPI {
  private accessToken: string;
  private accountId: string;

  constructor(accessToken: string, accountId: string) {
    this.accessToken = accessToken;
    this.accountId = accountId;
  }

  /**
   * Fetch Instagram direct message conversations
   */
  async fetchConversations(): Promise<InstagramThread[]> {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v22.0/${this.accountId}/conversations?fields=messages.limit(10){id,from,to,message,created_time}&platform=instagram&access_token=${this.accessToken}`
      );
      return response.data.data || [];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch Instagram conversations: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to fetch Instagram conversations: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Send Instagram direct message reply
   */
  async sendDirectMessage(recipientId: string, message: string): Promise<{
    success: boolean;
    result?: unknown;
  }> {
    try {
      const response = await axios.post(
        `/api/instagram/reply-dm`,
        {
          recipientId,
          message,
          accessToken: this.accessToken,
        },
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );
      return { success: true, result: response.data };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to send Instagram DM: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to send Instagram DM: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }
}
