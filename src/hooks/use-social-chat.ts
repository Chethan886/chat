import { useState, useEffect, useCallback } from 'react';
import { SocialChatService } from '@/lib/social-chat-service';

export interface UseSocialChatOptions {
  facebook?: {
    accessToken: string;
    pageId: string;
  };
  instagram?: {
    accessToken: string;
    accountId: string;
  };
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function useSocialChat(options: UseSocialChatOptions) {
  const [chatService, setChatService] = useState<SocialChatService | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize chat service
  useEffect(() => {
    console.log('Initializing chat service with options:', options);
    
    // Clear any existing errors when trying to initialize
    setError(null);
    
    if ((options.facebook?.accessToken && options.facebook?.pageId) || 
        (options.instagram?.accessToken && options.instagram?.accountId)) {
      try {
        const service = new SocialChatService({
          facebook: (options.facebook?.accessToken && options.facebook?.pageId) ? options.facebook : undefined,
          instagram: (options.instagram?.accessToken && options.instagram?.accountId) ? options.instagram : undefined,
        });
        setChatService(service);
        setError(null);
        console.log('Chat service initialized successfully');
      } catch (err: any) {
        console.error('Failed to initialize chat service:', err);
        setError(`Failed to initialize chat service: ${err.message}`);
        setChatService(null);
      }
    } else {
      console.log('Insufficient credentials provided');
      setChatService(null);
      // Don't set error if no credentials provided - this is expected initially
    }
  }, [options.facebook?.accessToken, options.facebook?.pageId, options.instagram?.accessToken, options.instagram?.accountId]);

  // Generic API call wrapper
  const apiCall = useCallback(async <T>(
    operation: () => Promise<T>
  ): Promise<T | null> => {
    if (!chatService) {
      const errorMsg = 'Chat service not initialized. Please check your credentials.';
      console.error(errorMsg);
      setError(errorMsg);
      return null;
    }

    setLoading(true);
    // Don't clear error here - let the operation succeed or fail first

    try {
      console.log('Making API call...');
      const result = await operation();
      console.log('API call successful:', result);
      // Clear error only on success
      setError(null);
      return result;
    } catch (err: any) {
      const errorMsg = err.message || 'An error occurred';
      console.error('API call failed:', err);
      setError(errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [chatService]);

  // Facebook methods
  const getFacebookPosts = useCallback((options?: any) => {
    console.log('Getting Facebook posts with options:', options);
    return apiCall(() => chatService!.getFacebookPosts(options));
  }, [apiCall, chatService]);

  const getFacebookComments = useCallback((postId: string) => {
    return apiCall(() => chatService!.getFacebookPostComments(postId));
  }, [apiCall, chatService]);

  const replyToFacebookComment = useCallback((commentId: string, message: string) => {
    return apiCall(() => chatService!.replyToFacebookComment(commentId, message));
  }, [apiCall, chatService]);

  const getFacebookConversations = useCallback(() => {
    return apiCall(() => chatService!.getFacebookConversations());
  }, [apiCall, chatService]);

  const sendFacebookMessage = useCallback((recipientId: string, message: string) => {
    return apiCall(() => chatService!.sendFacebookMessage(recipientId, message));
  }, [apiCall, chatService]);

  // Instagram methods
  const getInstagramPosts = useCallback((options?: any) => {
    return apiCall(() => chatService!.getInstagramPosts(options));
  }, [apiCall, chatService]);

  const getInstagramComments = useCallback((postId: string) => {
    return apiCall(() => chatService!.getInstagramPostComments(postId));
  }, [apiCall, chatService]);

  const replyToInstagramComment = useCallback((commentId: string, message: string) => {
    return apiCall(() => chatService!.replyToInstagramComment(commentId, message));
  }, [apiCall, chatService]);

  const getInstagramConversations = useCallback(() => {
    return apiCall(() => chatService!.getInstagramConversations());
  }, [apiCall, chatService]);

  const sendInstagramMessage = useCallback((recipientId: string, message: string) => {
    return apiCall(() => chatService!.sendInstagramMessage(recipientId, message));
  }, [apiCall, chatService]);

  // Unified methods
  const getAllPosts = useCallback((platform: 'facebook' | 'instagram' | 'all' = 'all') => {
    return apiCall(() => chatService!.getAllPosts(platform));
  }, [apiCall, chatService]);

  const getAllConversations = useCallback((platform: 'facebook' | 'instagram' | 'all' = 'all') => {
    return apiCall(() => chatService!.getAllConversations(platform));
  }, [apiCall, chatService]);

  // Auto refresh functionality
  useEffect(() => {
    if (options.autoRefresh && chatService) {
      const interval = setInterval(() => {
        getAllPosts();
        getAllConversations();
      }, options.refreshInterval || 30000); // Default 30 seconds

      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, options.refreshInterval, chatService, getAllPosts, getAllConversations]);

  return {
    // State
    loading,
    error,
    chatService,
    isInitialized: !!chatService,

    // Facebook methods
    getFacebookPosts,
    getFacebookComments,
    replyToFacebookComment,
    getFacebookConversations,
    sendFacebookMessage,

    // Instagram methods
    getInstagramPosts,
    getInstagramComments,
    replyToInstagramComment,
    getInstagramConversations,
    sendInstagramMessage,

    // Unified methods
    getAllPosts,
    getAllConversations,

    // Utility
    clearError: () => setError(null),
  };
}
