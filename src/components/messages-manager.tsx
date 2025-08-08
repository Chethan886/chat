'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Facebook, Instagram, Send, RefreshCw, User, MessageCircle, CheckCircle, Loader2, AlertTriangle, ExternalLink } from 'lucide-react';
import { ChatUtils } from '@/lib/chat-utils';

interface MessagesManagerProps {
  loading: boolean;
  getFacebookConversations: () => Promise<unknown>;
  getInstagramConversations: () => Promise<unknown>;
  sendFacebookMessage: (recipientId: string, message: string) => Promise<unknown>;
  sendInstagramMessage: (recipientId: string, message: string) => Promise<unknown>;
  config: {
    facebook: { accessToken: string; pageId: string };
    instagram: { accessToken: string; accountId: string };
  };
  autoLoaded?: boolean;
}

interface ConversationData {
  facebook: unknown[];
  instagram: unknown[];
}

interface FetchErrors {
  facebook?: string;
  instagram?: string;
}

interface SelectedConversation {
  recipientId: string;
  platform: 'facebook' | 'instagram';
  recipientName: string;
}

export function MessagesManager({
  loading,
  getFacebookConversations,
  getInstagramConversations,
  sendFacebookMessage,
  sendInstagramMessage,
  config,
  autoLoaded = false,
}: MessagesManagerProps) {
  const [conversations, setConversations] = useState<ConversationData>({
    facebook: [],
    instagram: [],
  });
  const [messageText, setMessageText] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<SelectedConversation | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);
  const [fetchErrors, setFetchErrors] = useState<FetchErrors>({});

  const fetchConversations = useCallback(async () => {
    try {
      const newConversations: ConversationData = { facebook: [], instagram: [] };
      const newErrors: FetchErrors = {};
      
      // Fetch Facebook conversations if configured
      if (config.facebook.accessToken && config.facebook.pageId) {
        try {
          console.log('Fetching Facebook conversations...');
          const facebookResult = await getFacebookConversations();
          console.log('Facebook conversations result:', facebookResult);
          newConversations.facebook = Array.isArray(facebookResult) ? facebookResult : ((facebookResult as { data?: unknown[] })?.data || []);
        } catch (error) {
          console.error('Facebook conversations error:', error);
          newErrors.facebook = (error as Error).message;
          newConversations.facebook = [];
        }
      }

      // Fetch Instagram conversations if configured
      if (config.instagram.accessToken && config.instagram.accountId) {
        try {
          console.log('Fetching Instagram conversations...');
          const instagramResult = await getInstagramConversations();
          console.log('Instagram conversations result:', instagramResult);
          newConversations.instagram = Array.isArray(instagramResult) ? instagramResult : ((instagramResult as { data?: unknown[] })?.data || []);
        } catch (error) {
          console.error('Instagram conversations error:', error);
          newErrors.instagram = (error as Error).message;
          newConversations.instagram = [];
        }
      }
      
      setConversations(newConversations);
      setFetchErrors(newErrors);
      setLastFetchTime(new Date());
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations({ facebook: [], instagram: [] });
    }
  }, [config.facebook.accessToken, config.facebook.pageId, config.instagram.accessToken, config.instagram.accountId, getFacebookConversations, getInstagramConversations]);

  const handleSendMessage = async () => {
    if (!selectedConversation || !messageText.trim()) return;

    setSendingMessage(true);
    try {
      if (selectedConversation.platform === 'facebook') {
        await sendFacebookMessage(selectedConversation.recipientId, messageText);
      } else {
        await sendInstagramMessage(selectedConversation.recipientId, messageText);
      }
      
      setMessageText('');
      setSelectedConversation(null);
      // Refresh conversations after sending
      await fetchConversations();
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSendingMessage(false);
    }
  };

  // Auto-fetch conversations when component mounts if not already auto-loaded
  useEffect(() => {
    if (!autoLoaded && (config.facebook.accessToken || config.instagram.accessToken)) {
      console.log('MessagesManager: Auto-fetching conversations on mount...');
      fetchConversations();
    }
  }, [autoLoaded, config.facebook.accessToken, config.instagram.accessToken, fetchConversations]);

  // Update conversations when auto-loaded data is available
  useEffect(() => {
    if (autoLoaded && conversations.facebook.length === 0 && conversations.instagram.length === 0) {
      console.log('MessagesManager: Triggering fetch after auto-load...');
      fetchConversations();
    }
  }, [autoLoaded, conversations.facebook.length, conversations.instagram.length, fetchConversations]);

  const ConversationCard = ({ 
    conversation, 
    platform 
  }: { 
    conversation: {
      id: string;
      messages?: {
        data: Array<{
          id: string;
          from?: {
            name?: string;
            username?: string;
            id: string;
          };
          message: string;
          created_time: string;
          sender?: string;
        }>;
      };
    }; 
    platform: 'facebook' | 'instagram' 
  }) => {
    const messages = conversation.messages?.data || [];
    const latestMessage = messages[0];
    
    return (
      <Card className="mb-4 hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="bg-gray-100 p-2 rounded-full">
                <User className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  {platform === 'facebook' ? (
                    <Facebook className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Instagram className="h-4 w-4 text-pink-600" />
                  )}
                  <Badge variant="secondary">{platform}</Badge>
                </div>
                <p className="font-medium text-sm mt-1">
                  {latestMessage?.from?.name || 
                   latestMessage?.from?.username || 
                   'Unknown User'}
                </p>
              </div>
            </div>
            <span className="text-xs text-gray-500">
              {latestMessage?.created_time && 
               ChatUtils.formatTimestamp(latestMessage.created_time)}
            </span>
          </div>
          
          {latestMessage && (
            <p className="text-sm text-gray-700 mb-3 line-clamp-2">
              {latestMessage.message}
            </p>
          )}
          
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Recent Messages ({messages.length}):
            </h4>
            {messages.slice(0, 3).map((message) => (
              <div key={message.id} className="bg-gray-50 p-2 rounded text-xs">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium">
                    {message.sender || 
                     message.from?.name || 
                     message.from?.username || 
                     'Unknown'}
                  </span>
                  <span className="text-gray-500">
                    {ChatUtils.calcTimeDiff(message.created_time)}
                  </span>
                </div>
                <p className="text-gray-700">{message.message}</p>
              </div>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3"
                onClick={() => setSelectedConversation({
                  recipientId: latestMessage?.from?.id || '',
                  platform,
                  recipientName: latestMessage?.from?.name || 
                                latestMessage?.from?.username || 
                                'Unknown User'
                })}
              >
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Send Message to {selectedConversation?.recipientName}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium mb-1">
                    Conversation with {selectedConversation?.recipientName}
                  </p>
                  <p className="text-xs text-gray-600">
                    Platform: {selectedConversation?.platform}
                  </p>
                </div>
                <Textarea
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={4}
                />
                <Button 
                  onClick={handleSendMessage} 
                  disabled={sendingMessage || !messageText.trim()}
                  className="w-full"
                >
                  {sendingMessage ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    );
  };

  const PermissionErrorCard = ({ platform, error }: { platform: string; error: string }) => (
    <Card className="border-yellow-200 bg-yellow-50">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-medium text-yellow-800 mb-2">
              {platform} Messages Not Available
            </h4>
            <p className="text-sm text-yellow-700 mb-3">
              {error.includes('pages_messaging') 
                ? 'Your access token needs the &quot;pages_messaging&quot; permission to access conversations.'
                : error}
            </p>
            {error.includes('pages_messaging') && (
              <div className="space-y-2">
                <p className="text-xs text-yellow-600 font-medium">To fix this:</p>
                <ol className="text-xs text-yellow-600 space-y-1 list-decimal list-inside">
                  <li>Go to Facebook Graph API Explorer</li>
                  <li>Add the &quot;pages_messaging&quot; permission</li>
                  <li>Generate a new Page Access Token</li>
                  <li>Update your configuration</li>
                </ol>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open('https://developers.facebook.com/tools/explorer/', '_blank')}
                  className="mt-2"
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Open Graph API Explorer
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Messages & Conversations</h2>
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
          <Button 
            onClick={fetchConversations} 
            disabled={loading} 
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="facebook" className="space-y-4">
        <TabsList>
          <TabsTrigger value="facebook" disabled={!config.facebook.accessToken}>
            <Facebook className="h-4 w-4 mr-2" />
            Facebook ({conversations.facebook.length})
          </TabsTrigger>
          <TabsTrigger value="instagram" disabled={!config.instagram.accessToken}>
            <Instagram className="h-4 w-4 mr-2" />
            Instagram ({conversations.instagram.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="facebook">
          <div className="space-y-4">
            {fetchErrors.facebook && (
              <PermissionErrorCard platform="Facebook" error={fetchErrors.facebook} />
            )}
            
            {conversations.facebook.length === 0 && !fetchErrors.facebook ? (
              <Card>
                <CardContent className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {loading ? 'Loading Facebook conversations...' : 'No Facebook conversations found'}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Conversations will appear here when people message your Facebook page
                  </p>
                </CardContent>
              </Card>
            ) : (
              conversations.facebook.map((conversation) => (
                <ConversationCard 
                  key={(conversation as { id: string }).id} 
                  conversation={conversation as { id: string; messages?: { data: Array<{ id: string; from?: { name?: string; username?: string; id: string }; message: string; created_time: string; sender?: string }> } }} 
                  platform="facebook" 
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="instagram">
          <div className="space-y-4">
            {fetchErrors.instagram && (
              <PermissionErrorCard platform="Instagram" error={fetchErrors.instagram} />
            )}
            
            {conversations.instagram.length === 0 && !fetchErrors.instagram ? (
              <Card>
                <CardContent className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {loading ? 'Loading Instagram conversations...' : 'No Instagram conversations found'}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Conversations will appear here when people message your Instagram business account
                  </p>
                </CardContent>
              </Card>
            ) : (
              conversations.instagram.map((conversation) => (
                <ConversationCard 
                  key={(conversation as { id: string }).id} 
                  conversation={conversation as { id: string; messages?: { data: Array<{ id: string; from?: { name?: string; username?: string; id: string }; message: string; created_time: string; sender?: string }> } }} 
                  platform="instagram" 
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
