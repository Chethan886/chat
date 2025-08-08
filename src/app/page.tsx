'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Facebook, Instagram, MessageCircle, FileText, Settings, Loader2 } from 'lucide-react';
import { PostsManager } from '@/components/posts-manager';
import { MessagesManager } from '@/components/messages-manager';
import { ConfigurationPanel } from '@/components/configuration-panel';
import { DebugPanel } from '@/components/debug-panel';
import { useSocialChat } from '@/hooks/use-social-chat';
import { useLocalStorage } from '@/hooks/use-local-storage';

export default function HomePage() {
  // Use localStorage to persist configuration
  const [config, setConfig, isConfigLoaded] = useLocalStorage('social-media-config', {
    facebook: {
      accessToken: '',
      pageId: '',
    },
    instagram: {
      accessToken: '',
      accountId: '',
    },
  });

  // State to control showing configuration panel
  const [showConfiguration, setShowConfiguration] = useState(false);

  // Check if configuration is valid
  const isConfigured = (config.facebook.accessToken && config.facebook.pageId) || 
                      (config.instagram.accessToken && config.instagram.accountId);

  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  const {
    loading,
    error,
    chatService,
    isInitialized,
    getFacebookPosts,
    getInstagramPosts,
    getAllConversations,
    getFacebookConversations,
    getInstagramConversations,
    replyToFacebookComment,
    replyToInstagramComment,
    sendFacebookMessage,
    sendInstagramMessage,
  } = useSocialChat(isConfigured ? config : {});

  const handleConfigSave = (newConfig: typeof config) => {
    console.log('Saving config:', newConfig);
    setConfig(newConfig);
    setShowConfiguration(false); // Hide configuration panel after saving
    setInitialLoadComplete(false); // Reset to trigger auto-load
    // Configuration will be automatically saved to localStorage via useLocalStorage
  };

  const handleClearConfig = () => {
    if (confirm('Are you sure you want to clear all saved configuration?')) {
      setConfig({
        facebook: { accessToken: '', pageId: '' },
        instagram: { accessToken: '', accountId: '' },
      });
      setShowConfiguration(true); // Show configuration panel
    }
  };

  const handleReconfigure = () => {
    setShowConfiguration(true);
  };

  const handleCancelConfiguration = () => {
    setShowConfiguration(false);
  };

  // Auto-load posts and messages when configuration is ready and chat service is initialized
  useEffect(() => {
    const autoLoadData = async () => {
      if (isInitialized && !initialLoadComplete && !loading && isConfigLoaded && !showConfiguration) {
        console.log('Auto-loading posts after configuration...');
        setInitialLoadComplete(true);
        
        // Small delay to ensure everything is ready
        setTimeout(async () => {
          try {
            if (config.facebook.accessToken && config.facebook.pageId) {
              console.log('Auto-loading Facebook posts...');
              await getFacebookPosts({ limit: 10 });
              
              // Only try to load conversations if we have the right permissions
              try {
                console.log('Auto-loading Facebook conversations...');
                await getFacebookConversations();
              } catch (convError: any) {
                console.warn('Facebook conversations not available:', convError.message);
                // Don't fail the entire load process if conversations fail
              }
            }
            if (config.instagram.accessToken && config.instagram.accountId) {
              console.log('Auto-loading Instagram posts...');
              await getInstagramPosts({ limit: 10 });
              
              try {
                console.log('Auto-loading Instagram conversations...');
                await getInstagramConversations();
              } catch (convError: any) {
                console.warn('Instagram conversations not available:', convError.message);
              }
            }
          } catch (error) {
            console.error('Error during auto-load:', error);
          }
        }, 1000);
      }
    };

    autoLoadData();
  }, [isInitialized, initialLoadComplete, loading, isConfigLoaded, showConfiguration, config, getFacebookPosts, getInstagramPosts, getFacebookConversations, getInstagramConversations]);

  // Show loading screen until localStorage is loaded
  if (!isConfigLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Show configuration panel if not configured or if user clicked reconfigure
  if (!isConfigured || showConfiguration) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl space-y-6">
          <ConfigurationPanel 
            onSave={handleConfigSave} 
            onCancel={isConfigured ? handleCancelConfiguration : undefined}
            initialConfig={config}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">
                Social Media Manager
              </h1>
              {!initialLoadComplete && loading && (
                <div className="flex items-center space-x-2 text-blue-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Loading data...</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={handleClearConfig}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700"
              >
                <span>Clear Config</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleReconfigure}
                className="flex items-center space-x-2"
              >
                <Settings className="h-4 w-4" />
                <span>Reconfigure</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Configuration Summary */}
        <Card className="mb-6 bg-green-50 border-green-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-green-800">Configuration Active</h3>
                <div className="flex items-center space-x-4 mt-1 text-sm text-green-700">
                  {config.facebook.accessToken && (
                    <span>✓ Facebook Connected</span>
                  )}
                  {config.instagram.accessToken && (
                    <span>✓ Instagram Connected</span>
                  )}
                </div>
              </div>
              <div className="text-xs text-green-600">
                Configuration saved automatically
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Debug Panel - Only show if there's an error */}
        {error && (
          <DebugPanel 
            config={config}
            chatService={chatService}
            error={error}
          />
        )}

        {error && !isInitialized && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="posts" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Posts & Comments</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex items-center space-x-2">
              <MessageCircle className="h-4 w-4" />
              <span>Messages</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts">
            <PostsManager
              loading={loading}
              getFacebookPosts={getFacebookPosts}
              getInstagramPosts={getInstagramPosts}
              replyToFacebookComment={replyToFacebookComment}
              replyToInstagramComment={replyToInstagramComment}
              config={config}
              autoLoaded={initialLoadComplete}
            />
          </TabsContent>

          <TabsContent value="messages">
            <MessagesManager
              loading={loading}
              getAllConversations={getAllConversations}
              getFacebookConversations={getFacebookConversations}
              getInstagramConversations={getInstagramConversations}
              sendFacebookMessage={sendFacebookMessage}
              sendInstagramMessage={sendInstagramMessage}
              config={config}
              autoLoaded={initialLoadComplete}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
