import axios from 'axios';

// Types for Facebook API
export interface FacebookPost {
  id: string;
  message?: string;
  created_time: string;
  full_picture?: string;
  from?: {
    name: string;
    id: string;
  };
}

export interface FacebookComment {
  id: string;
  from: {
    name: string;
    id: string;
  };
  message: string;
  created_time: string;
  liked?: boolean;
  comments?: {
    data: FacebookComment[];
  };
}

export interface FacebookThread {
  id: string;
  messages: {
    data: FacebookMessage[];
  };
}

export interface FacebookMessage {
  id: string;
  from: {
    name: string;
    email: string;
    id: string;
  };
  to: {
    data: Array<{ name: string; email: string; id: string }>;
  };
  message: string;
  created_time: string;
  sender?: string;
}

// Facebook Posts API Functions
export class FacebookPostsAPI {
  private accessToken: string;
  private pageId: string;

  constructor(accessToken: string, pageId: string) {
    this.accessToken = accessToken;
    this.pageId = pageId;
  }

  /**
   * Fetch Facebook posts with pagination and filtering
   */
  async fetchPosts(options: {
    after?: string;
    before?: string;
    category?: string;
    type?: string;
    fromDate?: string;
    toDate?: string;
    limit?: number;
  } = {}): Promise<{
    data: FacebookPost[];
    paging?: { previous?: string; next?: string };
  }> {
    const { after, before, type, fromDate, toDate, limit = 10 } = options;

    console.log('FacebookPostsAPI: Fetching posts with options:', options);

    const validPostTypes = [
      'published', 'scheduled', 'draft', 'pending', 'expired',
      'ads_post', 'deleted', 'inline_created', 'shared', 'sponsored'
    ];

    if (type && !validPostTypes.includes(type)) {
      throw new Error(`Invalid post type. Valid types: ${validPostTypes.join(', ')}`);
    }

    // Use the page ID directly instead of 'me'
    let apiUrl = `https://graph.facebook.com/v21.0/${this.pageId}/posts?fields=id,message,created_time,full_picture,attachments{media},from{name,picture}&limit=${limit}&access_token=${this.accessToken}`;

    // Don't include insights for now as it might require additional permissions
    // ,insights.metric(post_impressions,post_reactions_by_type_total)

    if (type) {
      apiUrl += `&include_hidden=true&filter=${type}`;
    }

    if (fromDate || toDate) {
      const formatDate = (dateString: string | null) => {
        if (!dateString) return null;
        try {
          return new Date(dateString).toISOString().split('T')[0];
        } catch {
          return null;
        }
      };

      const since = formatDate(fromDate || null);
      const until = formatDate(toDate || null) || formatDate(new Date().toISOString());

      if (since) apiUrl += `&since=${since}`;
      if (until) apiUrl += `&until=${until}`;
    }

    if (after) {
      apiUrl += `&after=${after}`;
    } else if (before) {
      apiUrl += `&before=${before}`;
    }

    console.log('Facebook API URL:', apiUrl.replace(this.accessToken, '[REDACTED]'));

    try {
      const response = await axios.get(apiUrl);
      console.log('Facebook API Response:', response.data);
      
      // If no posts found, return empty array but don't throw error
      if (!response.data.data) {
        console.log('No posts data in response, returning empty array');
        return { data: [] };
      }
      
      return response.data;
    } catch (error) {
      console.error('Facebook API Error:', error instanceof Error ? error.message : 'Unknown error');
      
      // Provide more specific error messages
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          throw new Error(`Facebook API Error: ${error.response.data?.error?.message || 'Bad request'}`);
        } else if (error.response?.status === 403) {
          throw new Error('Facebook API Error: Access denied. Check your token permissions.');
        } else if (error.response?.status === 404) {
          throw new Error('Facebook API Error: Page not found. Check your Page ID.');
        } else {
          throw new Error(`Failed to fetch posts: ${error.response?.data?.error?.message || error.message}`);
        }
      } else {
        throw new Error(`Failed to fetch posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Fetch comments for a specific post
   */
  async fetchPostComments(postId: string): Promise<{
    data: FacebookComment[];
  }> {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v21.0/${postId}/comments?fields=id,from,message,created_time,comments&access_token=${this.accessToken}`
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch comments: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to fetch comments: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Reply to a Facebook comment
   */
  async replyToComment(commentId: string, message: string): Promise<{
    success: boolean;
    data?: unknown;
  }> {
    try {
      const response = await axios.post(
        `https://graph.facebook.com/v21.0/${commentId}/comments`,
        {
          message,
          access_token: this.accessToken,
        }
      );
      return { success: true, data: response.data };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to reply to comment: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to reply to comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Like a Facebook comment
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
        throw new Error(`Failed to like comment: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to like comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }
}

// Facebook Messenger API Functions
export class FacebookMessengerAPI {
  private accessToken: string;
  private pageId: string;

  constructor(accessToken: string, pageId: string) {
    this.accessToken = accessToken;
    this.pageId = pageId;
  }

  /**
   * Fetch Facebook Messenger conversations
   */
  async fetchConversations(): Promise<FacebookThread[]> {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v21.0/${this.pageId}/conversations?fields=messages.limit(10){id,from,to,message,created_time}&access_token=${this.accessToken}`
      );
      return response.data.data || [];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch conversations: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to fetch conversations: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Send a direct message reply
   */
  async sendDirectMessage(recipientId: string, message: string): Promise<{
    success: boolean;
    result?: unknown;
  }> {
    try {
      const response = await axios.post(
        `https://graph.facebook.com/v21.0/${this.pageId}/messages`,
        {
          recipient: { id: recipientId },
          message: { text: message },
        },
        {
          headers: { 'Content-Type': 'application/json' },
          params: { access_token: this.accessToken }
        }
      );
      return { success: true, result: response.data };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to send message: ${error.response?.data?.error?.message || error.message}`);
      } else {
        throw new Error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }
}
