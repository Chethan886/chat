'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Facebook, Instagram, MessageSquare, RefreshCw, Send, Loader2, CheckCircle, ImageIcon } from 'lucide-react';
import { ChatUtils } from '@/lib/chat-utils';
import Image from 'next/image';

interface PostsManagerProps {
  loading: boolean;
  getFacebookPosts: (options?: Record<string, unknown>) => Promise<unknown>;
  getInstagramPosts: (options?: Record<string, unknown>) => Promise<unknown>;
  replyToFacebookComment: (commentId: string, message: string) => Promise<unknown>;
  replyToInstagramComment: (commentId: string, message: string) => Promise<unknown>;
  config: {
    facebook: { accessToken: string; pageId: string };
    instagram: { accessToken: string; accountId: string };
  };
  autoLoaded?: boolean;
}

interface PostsData {
  facebook: unknown[];
  instagram: unknown[];
}

interface CommentsData {
  [key: string]: unknown[];
}

interface LoadingCommentsData {
  [key: string]: boolean;
}

interface SelectedComment {
  id: string;
  platform: 'facebook' | 'instagram';
}

export function PostsManager({
  loading,
  getFacebookPosts,
  getInstagramPosts,
  replyToFacebookComment,
  replyToInstagramComment,
  config,
  autoLoaded = false,
}: PostsManagerProps) {
  const [posts, setPosts] = useState<PostsData>({
    facebook: [],
    instagram: [],
  });
  const [comments, setComments] = useState<CommentsData>({});
  const [loadingComments, setLoadingComments] = useState<LoadingCommentsData>({});
  const [replyText, setReplyText] = useState('');
  const [selectedComment, setSelectedComment] = useState<SelectedComment | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);
  const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>({});

  const fetchPosts = useCallback(async () => {
    console.log('Fetching posts with config:', config);
    
    try {
      const newPosts: PostsData = { facebook: [], instagram: [] };
      
      // Fetch Facebook posts if configured
      if (config.facebook.accessToken && config.facebook.pageId) {
        console.log('Fetching Facebook posts...');
        const facebookResult = await getFacebookPosts({ limit: 10 });
        console.log('Facebook posts result:', facebookResult);
        newPosts.facebook = (facebookResult as { data?: unknown[] })?.data || [];
      }

      // Fetch Instagram posts if configured
      if (config.instagram.accessToken && config.instagram.accountId) {
        console.log('Fetching Instagram posts...');
        const instagramResult = await getInstagramPosts({ limit: 10 });
        console.log('Instagram posts result:', instagramResult);
        newPosts.instagram = (instagramResult as { data?: unknown[] })?.data || [];
      }
      
      setPosts(newPosts);
      setLastFetchTime(new Date());
      
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPosts({ facebook: [], instagram: [] });
    }
  }, [config, getFacebookPosts, getInstagramPosts]);

  const fetchComments = async (postId: string, platform: 'facebook' | 'instagram') => {
    console.log(`Fetching comments for ${platform} post:`, postId);
    
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    
    try {
      let commentsData;
      if (platform === 'facebook') {
        console.log('Making Facebook comments API call...');
        const response = await fetch(`/api/facebook/comments?postId=${encodeURIComponent(postId)}&accessToken=${encodeURIComponent(config.facebook.accessToken)}&pageId=${encodeURIComponent(config.facebook.pageId)}`);
        
        console.log('Facebook comments response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Facebook comments API error:', errorText);
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        commentsData = await response.json();
        console.log('Facebook comments data:', commentsData);
      } else {
        const response = await fetch(`/api/instagram/comments?postId=${encodeURIComponent(postId)}&accessToken=${encodeURIComponent(config.instagram.accessToken)}&accountId=${encodeURIComponent(config.instagram.accountId)}`);
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        commentsData = await response.json();
      }
      
      setComments(prev => ({
        ...prev,
        [postId]: (commentsData as { data?: unknown[] }).data || [],
      }));
      
      console.log(`Comments loaded for ${platform} post ${postId}:`, (commentsData as { data?: unknown[] }).data?.length || 0);
      
    } catch (error) {
      console.error('Error fetching comments:', error);
      setComments(prev => ({
        ...prev,
        [postId]: [],
      }));
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleReply = async () => {
    if (!selectedComment || !replyText.trim()) return;

    try {
      if (selectedComment.platform === 'facebook') {
        await replyToFacebookComment(selectedComment.id, replyText);
      } else {
        await replyToInstagramComment(selectedComment.id, replyText);
      }
      
      setReplyText('');
      setSelectedComment(null);
    } catch (error) {
      console.error('Error replying to comment:', error);
    }
  };

  const handleImageError = (postId: string) => {
    setImageErrors(prev => ({ ...prev, [postId]: true }));
  };

  // Auto-fetch posts when component mounts if not already auto-loaded
  useEffect(() => {
    if (!autoLoaded && (config.facebook.accessToken || config.instagram.accessToken)) {
      console.log('PostsManager: Auto-fetching posts on mount...');
      fetchPosts();
    }
  }, [autoLoaded, config.facebook.accessToken, config.instagram.accessToken, fetchPosts]);

  // Update posts when auto-loaded data is available
  useEffect(() => {
    if (autoLoaded && posts.facebook.length === 0 && posts.instagram.length === 0) {
      console.log('PostsManager: Triggering fetch after auto-load...');
      fetchPosts();
    }
  }, [autoLoaded, posts.facebook.length, posts.instagram.length, fetchPosts]);

  const PostCard = ({ 
    post, 
    platform 
  }: { 
    post: {
      id: string;
      message?: string;
      caption?: string;
      created_time?: string;
      timestamp?: string;
      full_picture?: string;
      media_url?: string;
    }; 
    platform: 'facebook' | 'instagram' 
  }) => {
    const imageUrl = post.full_picture || post.media_url;
    const hasImageError = imageErrors[post.id];

    return (
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {platform === 'facebook' ? (
                <Facebook className="h-5 w-5 text-blue-600" />
              ) : (
                <Instagram className="h-5 w-5 text-pink-600" />
              )}
              <Badge variant="secondary">{platform}</Badge>
            </div>
            <span className="text-sm text-gray-500">
              {ChatUtils.formatTimestamp(post.created_time || post.timestamp || '')}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-800 mb-3">
            {post.message || post.caption || 'No text content'}
          </p>
          
          {/* Image with error handling */}
          {imageUrl && !hasImageError && (
            <div className="relative w-full h-48 mb-3 bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={imageUrl || "/placeholder.svg"}
                alt="Post content"
                fill
                className="object-cover"
                onError={() => handleImageError(post.id)}
                unoptimized // Add this to bypass Next.js optimization for external images
              />
            </div>
          )}
          
          {/* Fallback for image error */}
          {imageUrl && hasImageError && (
            <div className="w-full h-48 mb-3 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500">
                <ImageIcon className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">Image unavailable</p>
                <p className="text-xs">External image could not be loaded</p>
              </div>
            </div>
          )}
          
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchComments(post.id, platform)}
              disabled={loadingComments[post.id]}
              className="flex items-center space-x-1"
            >
              {loadingComments[post.id] ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MessageSquare className="h-4 w-4" />
              )}
              <span>
                {loadingComments[post.id] ? 'Loading...' : 'View Comments'}
              </span>
            </Button>
          </div>
          
          {comments[post.id] && (
            <div className="mt-4 space-y-2">
              <h4 className="font-medium text-gray-900">
                Comments ({(comments[post.id] as unknown[]).length}):
              </h4>
              {(comments[post.id] as unknown[]).length === 0 ? (
                <p className="text-gray-500 text-sm">No comments found</p>
              ) : (
                (comments[post.id] as Array<{
                  id: string;
                  from?: { name?: string; username?: string };
                  message?: string;
                  text?: string;
                  created_time?: string;
                  timestamp?: string;
                }>).map((comment) => (
                  <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-sm">
                        {comment.from?.name || comment.from?.username || 'Unknown User'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {ChatUtils.formatTimestamp(comment.created_time || comment.timestamp || '')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      {comment.message || comment.text}
                    </p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedComment({ id: comment.id, platform })}
                          className="text-xs"
                        >
                          Reply
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reply to Comment</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-sm font-medium mb-1">
                              {comment.from?.name || comment.from?.username || 'Unknown User'}
                            </p>
                            <p className="text-sm">{comment.message || comment.text}</p>
                          </div>
                          <Textarea
                            placeholder="Type your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                          />
                          <Button onClick={handleReply} className="w-full">
                            <Send className="h-4 w-4 mr-2" />
                            Send Reply
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Posts & Comments</h2>
          {lastFetchTime && (
            <p className="text-sm text-gray-500 mt-1">
              Last updated: {lastFetchTime.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {autoLoaded && (
            <div className="flex items-center space-x-2 text-green-600 text-sm">
              <CheckCircle className="h-4 w-4" />
              <span>Auto-loaded</span>
            </div>
          )}
          <Button onClick={fetchPosts} disabled={loading} className="flex items-center space-x-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="facebook" className="space-y-4">
        <TabsList>
          <TabsTrigger value="facebook" disabled={!config.facebook.accessToken}>
            <Facebook className="h-4 w-4 mr-2" />
            Facebook ({(posts.facebook as unknown[]).length})
          </TabsTrigger>
          <TabsTrigger value="instagram" disabled={!config.instagram.accessToken}>
            <Instagram className="h-4 w-4 mr-2" />
            Instagram ({(posts.instagram as unknown[]).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="facebook">
          <div className="space-y-4">
            {(posts.facebook as unknown[]).length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500">
                    {loading ? 'Loading Facebook posts...' : 'No Facebook posts found'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              (posts.facebook as Array<{
                id: string;
                message?: string;
                caption?: string;
                created_time?: string;
                timestamp?: string;
                full_picture?: string;
                media_url?: string;
              }>).map((post) => (
                <PostCard key={post.id} post={post} platform="facebook" />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="instagram">
          <div className="space-y-4">
            {(posts.instagram as unknown[]).length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500">
                    {loading ? 'Loading Instagram posts...' : 'No Instagram posts found'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              (posts.instagram as Array<{
                id: string;
                message?: string;
                caption?: string;
                created_time?: string;
                timestamp?: string;
                full_picture?: string;
                media_url?: string;
              }>).map((post) => (
                <PostCard key={post.id} post={post} platform="instagram" />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
