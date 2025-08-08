'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Bug, CheckCircle, XCircle, AlertTriangle, ExternalLink } from 'lucide-react';

interface DebugPanelProps {
  config: {
    facebook: { accessToken: string; pageId: string };
    instagram: { accessToken: string; accountId: string };
  };
  chatService: any;
  error: string | null;
}

export function DebugPanel({ config, chatService, error }: DebugPanelProps) {
  const [isOpen, setIsOpen] = useState(true); // Open by default when there's an error
  const [testResults, setTestResults] = useState<any>({});

  const testFacebookConnection = async () => {
    if (!config.facebook.accessToken || !config.facebook.pageId) {
      setTestResults(prev => ({
        ...prev,
        facebook: { success: false, error: 'Missing credentials' }
      }));
      return;
    }

    try {
      // Test both the page info and posts endpoint
      const [pageResponse, postsResponse] = await Promise.allSettled([
        fetch(`https://graph.facebook.com/v21.0/${config.facebook.pageId}?access_token=${config.facebook.accessToken}`),
        fetch(`https://graph.facebook.com/v21.0/${config.facebook.pageId}/posts?limit=1&access_token=${config.facebook.accessToken}`)
      ]);

      let pageData = null;
      let postsData = null;
      let pageError = null;
      let postsError = null;

      if (pageResponse.status === 'fulfilled') {
        pageData = await pageResponse.value.json();
        if (pageData.error) {
          pageError = pageData.error.message;
        }
      } else {
        pageError = 'Failed to fetch page info';
      }

      if (postsResponse.status === 'fulfilled') {
        postsData = await postsResponse.value.json();
        if (postsData.error) {
          postsError = postsData.error.message;
        }
      } else {
        postsError = 'Failed to fetch posts';
      }

      setTestResults(prev => ({
        ...prev,
        facebook: { 
          success: !pageError && !postsError, 
          pageData,
          postsData,
          pageError,
          postsError,
          details: {
            pageTest: !pageError,
            postsTest: !postsError
          }
        }
      }));
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        facebook: { success: false, error: err.message }
      }));
    }
  };

  const testInstagramConnection = async () => {
    if (!config.instagram.accessToken || !config.instagram.accountId) {
      setTestResults(prev => ({
        ...prev,
        instagram: { success: false, error: 'Missing credentials' }
      }));
      return;
    }

    try {
      const response = await fetch(
        `https://graph.facebook.com/v21.0/${config.instagram.accountId}?access_token=${config.instagram.accessToken}`
      );
      const data = await response.json();
      
      if (data.error) {
        setTestResults(prev => ({
          ...prev,
          instagram: { success: false, error: data.error.message }
        }));
      } else {
        setTestResults(prev => ({
          ...prev,
          instagram: { success: true, data: data }
        }));
      }
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        instagram: { success: false, error: err.message }
      }));
    }
  };

  const hasError = error || (testResults.facebook && !testResults.facebook.success);

  return (
    <Card className={`mb-4 ${hasError ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-opacity-80 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {hasError ? (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                ) : (
                  <Bug className="h-5 w-5 text-orange-600" />
                )}
                <CardTitle className={hasError ? "text-red-800" : "text-orange-800"}>
                  Debug Panel {hasError && "- Issues Detected"}
                </CardTitle>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''} ${hasError ? 'text-red-600' : 'text-orange-600'}`} />
            </div>
            <CardDescription className={hasError ? "text-red-700" : "text-orange-700"}>
              Troubleshoot connection and configuration issues
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="space-y-4">
            {/* Service Status */}
            <div className="space-y-2">
              <h4 className={`font-medium ${hasError ? 'text-red-800' : 'text-orange-800'}`}>Service Status</h4>
              <div className="flex items-center space-x-2">
                {chatService ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-green-700">Chat service initialized</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span className="text-red-700">Chat service not initialized</span>
                  </>
                )}
              </div>
              {error && (
                <div className="bg-red-100 border border-red-300 rounded p-3">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-red-800 font-medium text-sm">Current Error:</p>
                      <p className="text-red-700 text-sm">{error}</p>
                      {error.includes('Invalid OAuth') && (
                        <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-600">
                          <p className="font-medium">Token Expired!</p>
                          <p>Your Facebook access token has expired. Please generate a new one.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Configuration Status */}
            <div className="space-y-2">
              <h4 className={`font-medium ${hasError ? 'text-red-800' : 'text-orange-800'}`}>Configuration</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge variant={config.facebook.accessToken ? "default" : "secondary"}>
                      Facebook Token
                    </Badge>
                    {config.facebook.accessToken ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={config.facebook.pageId ? "default" : "secondary"}>
                      Facebook Page ID
                    </Badge>
                    {config.facebook.pageId ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge variant={config.instagram.accessToken ? "default" : "secondary"}>
                      Instagram Token
                    </Badge>
                    {config.instagram.accessToken ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={config.instagram.accountId ? "default" : "secondary"}>
                      Instagram Account ID
                    </Badge>
                    {config.instagram.accountId ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Connection Tests */}
            <div className="space-y-2">
              <h4 className={`font-medium ${hasError ? 'text-red-800' : 'text-orange-800'}`}>Connection Tests</h4>
              <div className="flex space-x-2">
                <Button 
                  onClick={testFacebookConnection}
                  variant="outline"
                  size="sm"
                  disabled={!config.facebook.accessToken || !config.facebook.pageId}
                >
                  Test Facebook
                </Button>
                <Button 
                  onClick={testInstagramConnection}
                  variant="outline"
                  size="sm"
                  disabled={!config.instagram.accessToken || !config.instagram.accountId}
                >
                  Test Instagram
                </Button>
              </div>
              
              {/* Test Results */}
              {Object.keys(testResults).length > 0 && (
                <div className="space-y-2 mt-3">
                  {testResults.facebook && (
                    <div className={`p-3 rounded text-sm ${testResults.facebook.success ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                      <div className="flex items-start space-x-2">
                        {testResults.facebook.success ? (
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">Facebook Test Results:</p>
                          {testResults.facebook.details && (
                            <div className="mt-1 space-y-1">
                              <p className={`text-xs ${testResults.facebook.details.pageTest ? 'text-green-600' : 'text-red-600'}`}>
                                Page Info: {testResults.facebook.details.pageTest ? '✓ Success' : '✗ Failed'}
                              </p>
                              <p className={`text-xs ${testResults.facebook.details.postsTest ? 'text-green-600' : 'text-red-600'}`}>
                                Posts Access: {testResults.facebook.details.postsTest ? '✓ Success' : '✗ Failed'}
                              </p>
                            </div>
                          )}
                          {testResults.facebook.pageError && (
                            <p className="text-xs mt-1">Page Error: {testResults.facebook.pageError}</p>
                          )}
                          {testResults.facebook.postsError && (
                            <p className="text-xs mt-1">Posts Error: {testResults.facebook.postsError}</p>
                          )}
                          {testResults.facebook.error && (
                            <p className="text-xs mt-1">Error: {testResults.facebook.error}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {testResults.instagram && (
                    <div className={`p-2 rounded text-sm ${testResults.instagram.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      <strong>Instagram:</strong> {testResults.instagram.success ? 'Connected successfully' : testResults.instagram.error}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Token Refresh Instructions */}
            {(error?.includes('Invalid OAuth') || (testResults.facebook && !testResults.facebook.success)) && (
              <div className="space-y-2">
                <h4 className="font-medium text-red-800">🔄 Token Refresh Required</h4>
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-blue-800 font-medium text-sm mb-2">Your Facebook token has expired. Follow these steps:</p>
                  <ol className="text-blue-700 text-xs space-y-1 list-decimal list-inside">
                    <li>Go to Facebook Graph API Explorer</li>
                    <li>Select your app and add permissions: pages_show_list, pages_read_engagement</li>
                    <li>Generate Access Token</li>
                    <li>Call "me/accounts" to get your page token</li>
                    <li>Update your configuration with the new token</li>
                  </ol>
                  <div className="mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('https://developers.facebook.com/tools/explorer/', '_blank')}
                      className="text-xs"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Open Graph API Explorer
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Credentials Info */}
            <div className="space-y-2">
              <h4 className={`font-medium ${hasError ? 'text-red-800' : 'text-orange-800'}`}>Credential Info</h4>
              <div className={`text-xs space-y-1 ${hasError ? 'text-red-700' : 'text-orange-700'}`}>
                <p><strong>Facebook Token:</strong> {config.facebook.accessToken ? `${config.facebook.accessToken.substring(0, 20)}...` : 'Not set'}</p>
                <p><strong>Facebook Page ID:</strong> {config.facebook.pageId || 'Not set'}</p>
                <p><strong>Instagram Token:</strong> {config.instagram.accessToken ? `${config.instagram.accessToken.substring(0, 20)}...` : 'Not set'}</p>
                <p><strong>Instagram Account ID:</strong> {config.instagram.accountId || 'Not set'}</p>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
