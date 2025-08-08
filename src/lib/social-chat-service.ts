import { FacebookPostsAPI, FacebookMessengerAPI } from './facebook-api';
import { InstagramPostsAPI, InstagramDirectMessagesAPI } from './instagram-api';

interface FacebookConfig {
  accessToken: string;
  pageId: string;
}

interface InstagramConfig {
  accessToken: string;
  accountId: string;
}

interface ServiceConfig {
  facebook?: FacebookConfig;
  instagram?: InstagramConfig;
}

// Unified Social Chat Service
export class SocialChatService {
  private facebookPostsAPI?: FacebookPostsAPI;
  private facebookMessengerAPI?: FacebookMessengerAPI;
  private instagramPostsAPI?: InstagramPostsAPI;
  private instagramDMAPI?: InstagramDirectMessagesAPI;

  constructor(config: ServiceConfig) {
    if (config.facebook) {
      this.facebookPostsAPI = new FacebookPostsAPI(
        config.facebook.accessToken,
        config.facebook.pageId
      );
      this.facebookMessengerAPI = new FacebookMessengerAPI(
        config.facebook.accessToken,
        config.facebook.pageId
      );
    }

    if (config.instagram) {
      this.instagramPostsAPI = new InstagramPostsAPI(
        config.instagram.accessToken,
        config.instagram.accountId
      );
      this.instagramDMAPI = new InstagramDirectMessagesAPI(
        config.instagram.accessToken,
        config.instagram.accountId
      );
    }
  }

  // Facebook Methods
  async getFacebookPosts(options?: Record<string, unknown>) {
    if (!this.facebookPostsAPI) {
      throw new Error('Facebook API not configured');
    }
    return this.facebookPostsAPI.fetchPosts(options);
  }

  async getFacebookPostComments(postId: string) {
    if (!this.facebookPostsAPI) {
      throw new Error('Facebook API not configured');
    }
    return this.facebookPostsAPI.fetchPostComments(postId);
  }

  async replyToFacebookComment(commentId: string, message: string) {
    if (!this.facebookPostsAPI) {
      throw new Error('Facebook API not configured');
    }
    return this.facebookPostsAPI.replyToComment(commentId, message);
  }

  async getFacebookConversations() {
    if (!this.facebookMessengerAPI) {
      throw new Error('Facebook Messenger API not configured');
    }
    return this.facebookMessengerAPI.fetchConversations();
  }

  async sendFacebookMessage(recipientId: string, message: string) {
    if (!this.facebookMessengerAPI) {
      throw new Error('Facebook Messenger API not configured');
    }
    return this.facebookMessengerAPI.sendDirectMessage(recipientId, message);
  }

  // Instagram Methods
  async getInstagramPosts(options?: Record<string, unknown>) {
    if (!this.instagramPostsAPI) {
      throw new Error('Instagram API not configured');
    }
    return this.instagramPostsAPI.fetchPosts(options);
  }

  async getInstagramPostComments(postId: string) {
    if (!this.instagramPostsAPI) {
      throw new Error('Instagram API not configured');
    }
    return this.instagramPostsAPI.fetchPostComments(postId);
  }

  async replyToInstagramComment(commentId: string, message: string) {
    if (!this.instagramPostsAPI) {
      throw new Error('Instagram API not configured');
    }
    return this.instagramPostsAPI.replyToComment(commentId, message);
  }

  async getInstagramConversations() {
    if (!this.instagramDMAPI) {
      throw new Error('Instagram DM API not configured');
    }
    return this.instagramDMAPI.fetchConversations();
  }

  async sendInstagramMessage(recipientId: string, message: string) {
    if (!this.instagramDMAPI) {
      throw new Error('Instagram DM API not configured');
    }
    return this.instagramDMAPI.sendDirectMessage(recipientId, message);
  }

  // Unified Methods
  async getAllPosts(platform: 'facebook' | 'instagram' | 'all' = 'all') {
    const results: Record<string, unknown> = {};

    if (platform === 'facebook' || platform === 'all') {
      try {
        results.facebook = await this.getFacebookPosts();
      } catch (error) {
        results.facebook = { error: (error as Error).message };
      }
    }

    if (platform === 'instagram' || platform === 'all') {
      try {
        results.instagram = await this.getInstagramPosts();
      } catch (error) {
        results.instagram = { error: (error as Error).message };
      }
    }

    return results;
  }

  async getAllConversations(platform: 'facebook' | 'instagram' | 'all' = 'all') {
    const results: Record<string, unknown> = {};

    if (platform === 'facebook' || platform === 'all') {
      try {
        results.facebook = await this.getFacebookConversations();
      } catch (error) {
        results.facebook = { error: (error as Error).message };
      }
    }

    if (platform === 'instagram' || platform === 'all') {
      try {
        results.instagram = await this.getInstagramConversations();
      } catch (error) {
        results.instagram = { error: (error as Error).message };
      }
    }

    return results;
  }
}
