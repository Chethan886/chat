'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, CheckCircle, XCircle, AlertTriangle, ExternalLink } from 'lucide-react';

export function PageTokenGenerator() {
  const [userToken, setUserToken] = useState('');
  const [pageTokens, setPageTokens] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getPageTokens = async () => {
    if (!userToken) {
      setError('Please enter your User Access Token');
      return;
    }

    setLoading(true);
    setError('');
    setPageTokens([]);

    try {
      // Call Facebook API to get all pages and their tokens
      const response = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?access_token=${userToken}`
      );
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      if (data.data && data.data.length > 0) {
        setPageTokens(data.data);
      } else {
        setError('No pages found. Make sure your User Token has pages_show_list permission.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch page tokens');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto mb-6">
      <CardHeader>
        <CardTitle>🔑 Page Access Token Generator</CardTitle>
        <CardDescription>
          Generate Page Access Tokens from your User Access Token
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="user-token">Your User Access Token</Label>
          <Input
            id="user-token"
            type="password"
            placeholder="Paste your User Access Token from Graph API Explorer"
            value={userToken}
            onChange={(e) => setUserToken(e.target.value)}
          />
          <p className="text-sm text-gray-600">
            This is the token you currently have in Graph API Explorer (User Token)
          </p>
        </div>

        <Button 
          onClick={getPageTokens} 
          disabled={loading || !userToken}
          className="w-full"
        >
          {loading ? 'Getting Page Tokens...' : 'Get Page Access Tokens'}
        </Button>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-red-800 font-medium">Error:</span>
            </div>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        )}

        {pageTokens.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Your Page Access Tokens:</h3>
            
            {pageTokens.map((page) => (
              <div key={page.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{page.name}</h4>
                    <p className="text-sm text-gray-600">ID: {page.id}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary">Page Token</Badge>
                      {page.tasks && page.tasks.includes('MANAGE') && (
                        <Badge variant="default">Can Manage</Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Page Access Token:</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="password"
                      value={page.access_token}
                      readOnly
                      className="font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(page.access_token)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {page.id === '802169929639096' && (
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-green-800 font-medium">
                        This is your "Test pixels" page! Use this token.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-blue-800 font-medium">Instructions:</p>
              <ol className="text-blue-700 mt-1 space-y-1 list-decimal list-inside">
                <li>Use your current User Token from Graph API Explorer</li>
                <li>Click "Get Page Access Tokens" to fetch all your page tokens</li>
                <li>Copy the Page Access Token for "Test pixels"</li>
                <li>Use that Page Access Token in your app configuration</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-yellow-800 font-medium">Important:</p>
              <p className="text-yellow-700 mt-1">
                Page Access Tokens are different from User Tokens and have the proper permissions 
                to read page comments, even if they look similar.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
