'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Settings,
  Database,
  Mail,
  Shield,
  Globe,
  Save,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface SystemSettings {
  appName: string;
  appDescription: string;
  defaultCurrency: string;
  defaultTimezone: string;
  allowRegistration: boolean;
  requireEmailVerification: boolean;
  enableNotifications: boolean;
  enableAIInsights: boolean;
  enableMultiCurrency: boolean;
  enableBudgetTracking: boolean;
  enableRecurringTransactions: boolean;
  maxFileSize: number;
  supportedCurrencies: string[];
  emailSettings: {
    enabled: boolean;
    host: string;
    port: number;
    from: string;
  };
  securitySettings: {
    sessionTimeout: number;
    maxLoginAttempts: number;
    enableTwoFactor: boolean;
  };
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>({
    appName: 'Expense Tracker',
    appDescription: 'Modern expense tracking application',
    defaultCurrency: 'USD',
    defaultTimezone: 'UTC',
    allowRegistration: true,
    requireEmailVerification: false,
    enableNotifications: true,
    enableAIInsights: true,
    enableMultiCurrency: true,
    enableBudgetTracking: true,
    enableRecurringTransactions: true,
    maxFileSize: 5,
    supportedCurrencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'],
    emailSettings: {
      enabled: false,
      host: '',
      port: 587,
      from: '',
    },
    securitySettings: {
      sessionTimeout: 24,
      maxLoginAttempts: 5,
      enableTwoFactor: false,
    },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      // In a real app, this would fetch from your settings API
      // For now, we'll use the default settings
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      // In a real app, this would save to your settings API
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSettingChange = (key: string, value: string | boolean | number) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleNestedSettingChange = (parent: string, key: string, value: string | boolean | number) => {
    setSettings(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent as keyof SystemSettings] as Record<string, unknown>),
        [key]: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground">
            Configure application settings and preferences
          </p>
        </div>
        <Button onClick={handleSaveSettings} disabled={saving}>
          {saving ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Settings
        </Button>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            General Settings
          </CardTitle>
          <CardDescription>
            Basic application configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appName">Application Name</Label>
              <Input
                id="appName"
                value={settings.appName}
                onChange={(e) => handleSettingChange('appName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="appDescription">Description</Label>
              <Input
                id="appDescription"
                value={settings.appDescription}
                onChange={(e) => handleSettingChange('appDescription', e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="defaultCurrency">Default Currency</Label>
              <Select
                value={settings.defaultCurrency}
                onValueChange={(value) => handleSettingChange('defaultCurrency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {settings.supportedCurrencies.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultTimezone">Default Timezone</Label>
              <Select
                value={settings.defaultTimezone}
                onValueChange={(value) => handleSettingChange('defaultTimezone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="America/New_York">Eastern Time</SelectItem>
                  <SelectItem value="America/Chicago">Central Time</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                  <SelectItem value="Europe/London">London</SelectItem>
                  <SelectItem value="Europe/Paris">Paris</SelectItem>
                  <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Toggles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            Feature Settings
          </CardTitle>
          <CardDescription>
            Enable or disable application features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Allow User Registration</Label>
                <p className="text-sm text-muted-foreground">
                  Allow new users to register accounts
                </p>
              </div>
              <Switch
                checked={settings.allowRegistration}
                onCheckedChange={(checked) => handleSettingChange('allowRegistration', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Verification</Label>
                <p className="text-sm text-muted-foreground">
                  Require email verification for new accounts
                </p>
              </div>
              <Switch
                checked={settings.requireEmailVerification}
                onCheckedChange={(checked) => handleSettingChange('requireEmailVerification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>AI Insights</Label>
                <p className="text-sm text-muted-foreground">
                  Enable AI-powered spending insights
                </p>
              </div>
              <Switch
                checked={settings.enableAIInsights}
                onCheckedChange={(checked) => handleSettingChange('enableAIInsights', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Multi-Currency Support</Label>
                <p className="text-sm text-muted-foreground">
                  Allow transactions in multiple currencies
                </p>
              </div>
              <Switch
                checked={settings.enableMultiCurrency}
                onCheckedChange={(checked) => handleSettingChange('enableMultiCurrency', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Budget Tracking</Label>
                <p className="text-sm text-muted-foreground">
                  Enable budget creation and tracking
                </p>
              </div>
              <Switch
                checked={settings.enableBudgetTracking}
                onCheckedChange={(checked) => handleSettingChange('enableBudgetTracking', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Recurring Transactions</Label>
                <p className="text-sm text-muted-foreground">
                  Allow recurring expense and income entries
                </p>
              </div>
              <Switch
                checked={settings.enableRecurringTransactions}
                onCheckedChange={(checked) => handleSettingChange('enableRecurringTransactions', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="h-5 w-5 mr-2" />
            Email Configuration
          </CardTitle>
          <CardDescription>
            Configure email server settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Email</Label>
              <p className="text-sm text-muted-foreground">
                Enable email notifications and features
              </p>
            </div>
            <Switch
              checked={settings.emailSettings.enabled}
              onCheckedChange={(checked) => handleNestedSettingChange('emailSettings', 'enabled', checked)}
            />
          </div>
          {settings.emailSettings.enabled && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="emailHost">SMTP Host</Label>
                <Input
                  id="emailHost"
                  value={settings.emailSettings.host}
                  onChange={(e) => handleNestedSettingChange('emailSettings', 'host', e.target.value)}
                  placeholder="smtp.gmail.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailPort">SMTP Port</Label>
                <Input
                  id="emailPort"
                  type="number"
                  value={settings.emailSettings.port}
                  onChange={(e) => handleNestedSettingChange('emailSettings', 'port', parseInt(e.target.value))}
                  placeholder="587"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="emailFrom">From Address</Label>
                <Input
                  id="emailFrom"
                  value={settings.emailSettings.from}
                  onChange={(e) => handleNestedSettingChange('emailSettings', 'from', e.target.value)}
                  placeholder="noreply@yourapp.com"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Security Settings
          </CardTitle>
          <CardDescription>
            Configure security and authentication settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (hours)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.securitySettings.sessionTimeout}
                onChange={(e) => handleNestedSettingChange('securitySettings', 'sessionTimeout', parseInt(e.target.value))}
                min="1"
                max="168"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
              <Input
                id="maxLoginAttempts"
                type="number"
                value={settings.securitySettings.maxLoginAttempts}
                onChange={(e) => handleNestedSettingChange('securitySettings', 'maxLoginAttempts', parseInt(e.target.value))}
                min="3"
                max="10"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Enable 2FA for enhanced security
              </p>
            </div>
            <Switch
              checked={settings.securitySettings.enableTwoFactor}
              onCheckedChange={(checked) => handleNestedSettingChange('securitySettings', 'enableTwoFactor', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Database Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="h-5 w-5 mr-2" />
            Database Management
          </CardTitle>
          <CardDescription>
            Database operations and maintenance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button variant="outline">
              <Database className="mr-2 h-4 w-4" />
              Backup Database
            </Button>
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Optimize Database
            </Button>
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Reset Categories
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
