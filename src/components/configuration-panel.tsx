'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Facebook, Instagram, Save, CheckCircle, X, ArrowLeft } from 'lucide-react';

interface ConfigurationPanelProps {
  onSave: (config: {
    facebook: { accessToken: string; pageId: string };
    instagram: { accessToken: string; accountId: string };
  }) => void;
  onCancel?: () => void;
  initialConfig?: {
    facebook: { accessToken: string; pageId: string };
    instagram: { accessToken: string; accountId: string };
  };
}

export function ConfigurationPanel({ onSave, onCancel, initialConfig }: ConfigurationPanelProps) {
  const [config, setConfig] = useState({
    facebook: {
      accessToken: '',
      pageId: '',
    },
    instagram: {
      accessToken: '',
      accountId: '',
    },
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load initial configuration if provided
  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    }
  }, [initialConfig]);

  const handleSave = async () => {
    if (
      (config.facebook.accessToken && config.facebook.pageId) ||
      (config.instagram.accessToken && config.instagram.accountId)
    ) {
      setSaving(true);
      
      // Simulate a brief save process
      await new Promise(resolve => setTimeout(resolve, 500));
      
      onSave(config);
      setSaved(true);
      setSaving(false);
      
      // Reset saved indicator after 2 seconds
      setTimeout(() => setSaved(false), 2000);
    } else {
      alert('Please configure at least one platform');
    }
  };

  const isEditing = !!onCancel;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="text-2xl">
              {isEditing ? 'Update Configuration' : 'Configure Social Media Accounts'}
            </CardTitle>
            <CardDescription className="mt-2">
              {isEditing 
                ? 'Update your Facebook and Instagram API credentials'
                : 'Set up your Facebook and Instagram API credentials to get started'
              }
            </CardDescription>
          </div>
          {onCancel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="flex items-center space-x-1"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="facebook" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="facebook" className="flex items-center space-x-2">
              <Facebook className="h-4 w-4" />
              <span>Facebook</span>
              {config.facebook.accessToken && config.facebook.pageId && (
                <CheckCircle className="h-3 w-3 text-green-600" />
              )}
            </TabsTrigger>
            <TabsTrigger value="instagram" className="flex items-center space-x-2">
              <Instagram className="h-4 w-4" />
              <span>Instagram</span>
              {config.instagram.accessToken && config.instagram.accountId && (
                <CheckCircle className="h-3 w-3 text-green-600" />
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="facebook" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fb-token">Facebook Access Token</Label>
              <Input
                id="fb-token"
                type="password"
                placeholder="Enter your Facebook Page Access Token"
                value={config.facebook.accessToken}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    facebook: { ...prev.facebook, accessToken: e.target.value },
                  }))
                }
              />
              {config.facebook.accessToken && (
                <p className="text-xs text-green-600">
                  ✓ Token provided ({config.facebook.accessToken.length} characters)
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="fb-page">Facebook Page ID</Label>
              <Input
                id="fb-page"
                placeholder="Enter your Facebook page ID"
                value={config.facebook.pageId}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    facebook: { ...prev.facebook, pageId: e.target.value },
                  }))
                }
              />
              {config.facebook.pageId && (
                <p className="text-xs text-green-600">
                  ✓ Page ID: {config.facebook.pageId}
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="instagram" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ig-token">Instagram Access Token</Label>
              <Input
                id="ig-token"
                type="password"
                placeholder="Enter your Instagram access token"
                value={config.instagram.accessToken}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    instagram: { ...prev.instagram, accessToken: e.target.value },
                  }))
                }
              />
              {config.instagram.accessToken && (
                <p className="text-xs text-green-600">
                  ✓ Token provided ({config.instagram.accessToken.length} characters)
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="ig-account">Instagram Account ID</Label>
              <Input
                id="ig-account"
                placeholder="Enter your Instagram account ID"
                value={config.instagram.accountId}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    instagram: { ...prev.instagram, accountId: e.target.value },
                  }))
                }
              />
              {config.instagram.accountId && (
                <p className="text-xs text-green-600">
                  ✓ Account ID: {config.instagram.accountId}
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex space-x-3">
          {onCancel && (
            <Button 
              variant="outline"
              onClick={onCancel}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
          )}
          
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className={`flex-1 flex items-center justify-center space-x-2 ${saved ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Saving...</span>
              </>
            ) : saved ? (
              <>
                <CheckCircle className="h-4 w-4" />
                <span>{isEditing ? 'Updated!' : 'Saved & Loading Posts!'}</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>{isEditing ? 'Update Configuration' : 'Save Configuration'}</span>
              </>
            )}
          </Button>
        </div>

        {!isEditing && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Setup Instructions:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create a Facebook App at developers.facebook.com</li>
              <li>• Add required permissions: pages_read_engagement, pages_manage_posts</li>
              <li>• Generate a Page Access Token (not User Token)</li>
              <li>• For Instagram: Connect your business account to Facebook</li>
              <li>• Configuration will be saved automatically for future visits</li>
            </ul>
          </div>
        )}

        {isEditing && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-medium text-yellow-900 mb-2">Current Configuration:</h4>
            <div className="text-sm text-yellow-800 space-y-1">
              <p>• Facebook: {config.facebook.accessToken ? '✓ Connected' : '✗ Not configured'}</p>
              <p>• Instagram: {config.instagram.accessToken ? '✓ Connected' : '✗ Not configured'}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
