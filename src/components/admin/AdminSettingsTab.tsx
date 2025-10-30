import React, { useState } from 'react';
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Shield, 
  Mail, 
  Bell, 
  Database,
  Server,
  Key,
  Globe,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Upload,
  Download,
  Trash2,
  Plus,
  Edit,
  Search,
  Filter,
  Calendar,
  Clock,
  Zap,
  Activity,
  BarChart3,
  FileText,
  Image,
  Link,
  Phone,
  MapPin,
  Building,
  User,
  Star,
  Heart,
  ThumbsUp,
  MessageSquare,
  Share,
  Copy,
  ExternalLink
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

const AdminSettingsTab = () => {
  const [settings, setSettings] = useState({
    // General Settings
    siteName: 'HireSense',
    siteDescription: 'AI-powered recruitment platform',
    siteUrl: 'https://hiresense.com',
    siteLogo: '',
    maintenanceMode: false,
    registrationEnabled: true,
    allowGuestAccess: false,
    
    // Email Settings
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    fromEmail: 'noreply@hiresense.com',
    fromName: 'HireSense Team',
    emailVerification: true,
    
    // Security Settings
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    twoFactorEnabled: false,
    ipWhitelist: '',
    rateLimitEnabled: true,
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    adminAlerts: true,
    userWelcomeEmail: true,
    jobAlertEmails: true,
    
    // System Settings
    maxFileSize: 10,
    allowedFileTypes: 'pdf,doc,docx,jpg,png',
    backupFrequency: 'daily',
    logRetention: 30,
    cacheEnabled: true,
    cdnEnabled: false,
    
    // API Settings
    apiRateLimit: 1000,
    apiKeyExpiry: 30,
    webhookEnabled: false,
    webhookUrl: '',
    
    // Analytics Settings
    googleAnalytics: '',
    trackingEnabled: true,
    userAnalytics: true,
    performanceMonitoring: true
  });

  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const { toast } = useToast();

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setHasChanges(false);
      toast({
        title: "Settings Saved",
        description: "Your settings have been successfully updated.",
      });
      console.log('Settings saved:', settings);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    // Reset to default values
    setHasChanges(false);
    toast({
      title: "Settings Reset",
      description: "Settings have been reset to default values.",
    });
    console.log('Settings reset to defaults');
  };

  const handleTestEmail = () => {
    toast({
      title: "Test Email Sent",
      description: "A test email has been sent to verify your SMTP configuration.",
    });
  };

  const handleBackupNow = () => {
    toast({
      title: "Backup Started",
      description: "Database backup has been initiated. You'll be notified when complete.",
    });
  };

  const handleClearCache = () => {
    toast({
      title: "Cache Cleared",
      description: "Application cache has been successfully cleared.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-800/20 to-red-700/20 border border-red-600/30 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Settings className="h-6 w-6 text-red-400" />
              System Settings
            </h1>
            <p className="text-gray-300 mt-1">Configure platform settings and preferences</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              onClick={handleReset}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isSaving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-6 bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <TabsTrigger value="general" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Globe className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="email" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="system" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Server className="h-4 w-4" />
            System
          </TabsTrigger>
          <TabsTrigger value="advanced" className="data-[state=active]:bg-red-600 data-[state=active]:text-white flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Site Information */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Globe className="h-5 w-5 mr-2 text-blue-400" />
                  Site Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="siteName" className="text-gray-300">Site Name</Label>
                  <Input
                    id="siteName"
                    value={settings.siteName}
                    onChange={(e) => handleSettingChange('siteName', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="Enter site name"
                  />
                </div>
                <div>
                  <Label htmlFor="siteDescription" className="text-gray-300">Site Description</Label>
                  <Textarea
                    id="siteDescription"
                    value={settings.siteDescription}
                    onChange={(e) => handleSettingChange('siteDescription', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="Enter site description"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="siteUrl" className="text-gray-300">Site URL</Label>
                  <Input
                    id="siteUrl"
                    value={settings.siteUrl}
                    onChange={(e) => handleSettingChange('siteUrl', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="https://yoursite.com"
                  />
                </div>
                <div>
                  <Label htmlFor="siteLogo" className="text-gray-300">Site Logo URL</Label>
                  <Input
                    id="siteLogo"
                    value={settings.siteLogo}
                    onChange={(e) => handleSettingChange('siteLogo', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="https://yoursite.com/logo.png"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Access Control */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-green-400" />
                  Access Control
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="maintenanceMode" className="text-gray-300">Maintenance Mode</Label>
                    <p className="text-sm text-gray-400">Enable maintenance mode to restrict access</p>
                  </div>
                  <Switch
                    id="maintenanceMode"
                    checked={settings.maintenanceMode}
                    onCheckedChange={(checked) => handleSettingChange('maintenanceMode', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="registrationEnabled" className="text-gray-300">Allow Registration</Label>
                    <p className="text-sm text-gray-400">Allow new users to register</p>
                  </div>
                  <Switch
                    id="registrationEnabled"
                    checked={settings.registrationEnabled}
                    onCheckedChange={(checked) => handleSettingChange('registrationEnabled', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowGuestAccess" className="text-gray-300">Guest Access</Label>
                    <p className="text-sm text-gray-400">Allow guest users to browse jobs</p>
                  </div>
                  <Switch
                    id="allowGuestAccess"
                    checked={settings.allowGuestAccess}
                    onCheckedChange={(checked) => handleSettingChange('allowGuestAccess', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SMTP Configuration */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Mail className="h-5 w-5 mr-2 text-blue-400" />
                  SMTP Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpHost" className="text-gray-300">SMTP Host</Label>
                    <Input
                      id="smtpHost"
                      value={settings.smtpHost}
                      onChange={(e) => handleSettingChange('smtpHost', e.target.value)}
                      className="bg-gray-700/50 border-gray-600 text-white"
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtpPort" className="text-gray-300">SMTP Port</Label>
                    <Input
                      id="smtpPort"
                      type="number"
                      value={settings.smtpPort}
                      onChange={(e) => handleSettingChange('smtpPort', parseInt(e.target.value))}
                      className="bg-gray-700/50 border-gray-600 text-white"
                      placeholder="587"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="smtpUsername" className="text-gray-300">SMTP Username</Label>
                  <Input
                    id="smtpUsername"
                    value={settings.smtpUsername}
                    onChange={(e) => handleSettingChange('smtpUsername', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="your-email@gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPassword" className="text-gray-300">SMTP Password</Label>
                  <div className="relative">
                    <Input
                      id="smtpPassword"
                      type={showPasswords ? "text" : "password"}
                      value={settings.smtpPassword}
                      onChange={(e) => handleSettingChange('smtpPassword', e.target.value)}
                      className="bg-gray-700/50 border-gray-600 text-white pr-10"
                      placeholder="Your password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPasswords(!showPasswords)}
                    >
                      {showPasswords ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>
                <Button onClick={handleTestEmail} className="w-full bg-blue-600 hover:bg-blue-700">
                  <Mail className="h-4 w-4 mr-2" />
                  Test Email Configuration
                </Button>
              </CardContent>
            </Card>

            {/* Email Settings */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2 text-green-400" />
                  Email Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="fromEmail" className="text-gray-300">From Email</Label>
                  <Input
                    id="fromEmail"
                    value={settings.fromEmail}
                    onChange={(e) => handleSettingChange('fromEmail', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="noreply@yoursite.com"
                  />
                </div>
                <div>
                  <Label htmlFor="fromName" className="text-gray-300">From Name</Label>
                  <Input
                    id="fromName"
                    value={settings.fromName}
                    onChange={(e) => handleSettingChange('fromName', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="Your Site Name"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailVerification" className="text-gray-300">Email Verification</Label>
                    <p className="text-sm text-gray-400">Require email verification for new users</p>
                  </div>
                  <Switch
                    id="emailVerification"
                    checked={settings.emailVerification}
                    onCheckedChange={(checked) => handleSettingChange('emailVerification', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Authentication */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-red-400" />
                  Authentication
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="sessionTimeout" className="text-gray-300">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings.sessionTimeout}
                    onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="5"
                    max="1440"
                  />
                </div>
                <div>
                  <Label htmlFor="maxLoginAttempts" className="text-gray-300">Max Login Attempts</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    value={settings.maxLoginAttempts}
                    onChange={(e) => handleSettingChange('maxLoginAttempts', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="3"
                    max="10"
                  />
                </div>
                <div>
                  <Label htmlFor="passwordMinLength" className="text-gray-300">Minimum Password Length</Label>
                  <Input
                    id="passwordMinLength"
                    type="number"
                    value={settings.passwordMinLength}
                    onChange={(e) => handleSettingChange('passwordMinLength', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="6"
                    max="32"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="twoFactorEnabled" className="text-gray-300">Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-400">Enable 2FA for enhanced security</p>
                  </div>
                  <Switch
                    id="twoFactorEnabled"
                    checked={settings.twoFactorEnabled}
                    onCheckedChange={(checked) => handleSettingChange('twoFactorEnabled', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Security Policies */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-yellow-400" />
                  Security Policies
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ipWhitelist" className="text-gray-300">IP Whitelist</Label>
                  <Textarea
                    id="ipWhitelist"
                    value={settings.ipWhitelist}
                    onChange={(e) => handleSettingChange('ipWhitelist', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="192.168.1.1, 10.0.0.1"
                    rows={3}
                  />
                  <p className="text-sm text-gray-400 mt-1">Comma-separated list of allowed IP addresses</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="rateLimitEnabled" className="text-gray-300">Rate Limiting</Label>
                    <p className="text-sm text-gray-400">Enable rate limiting for API requests</p>
                  </div>
                  <Switch
                    id="rateLimitEnabled"
                    checked={settings.rateLimitEnabled}
                    onCheckedChange={(checked) => handleSettingChange('rateLimitEnabled', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Email Notifications */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Mail className="h-5 w-5 mr-2 text-blue-400" />
                  Email Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emailNotifications" className="text-gray-300">Email Notifications</Label>
                    <p className="text-sm text-gray-400">Enable email notifications</p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="userWelcomeEmail" className="text-gray-300">Welcome Emails</Label>
                    <p className="text-sm text-gray-400">Send welcome emails to new users</p>
                  </div>
                  <Switch
                    id="userWelcomeEmail"
                    checked={settings.userWelcomeEmail}
                    onCheckedChange={(checked) => handleSettingChange('userWelcomeEmail', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="jobAlertEmails" className="text-gray-300">Job Alert Emails</Label>
                    <p className="text-sm text-gray-400">Send job alert emails to users</p>
                  </div>
                  <Switch
                    id="jobAlertEmails"
                    checked={settings.jobAlertEmails}
                    onCheckedChange={(checked) => handleSettingChange('jobAlertEmails', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* System Notifications */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Bell className="h-5 w-5 mr-2 text-green-400" />
                  System Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="pushNotifications" className="text-gray-300">Push Notifications</Label>
                    <p className="text-sm text-gray-400">Enable push notifications</p>
                  </div>
                  <Switch
                    id="pushNotifications"
                    checked={settings.pushNotifications}
                    onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="adminAlerts" className="text-gray-300">Admin Alerts</Label>
                    <p className="text-sm text-gray-400">Send alerts to administrators</p>
                  </div>
                  <Switch
                    id="adminAlerts"
                    checked={settings.adminAlerts}
                    onCheckedChange={(checked) => handleSettingChange('adminAlerts', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* File Management */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-blue-400" />
                  File Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="maxFileSize" className="text-gray-300">Max File Size (MB)</Label>
                  <Input
                    id="maxFileSize"
                    type="number"
                    value={settings.maxFileSize}
                    onChange={(e) => handleSettingChange('maxFileSize', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="1"
                    max="100"
                  />
                </div>
                <div>
                  <Label htmlFor="allowedFileTypes" className="text-gray-300">Allowed File Types</Label>
                  <Input
                    id="allowedFileTypes"
                    value={settings.allowedFileTypes}
                    onChange={(e) => handleSettingChange('allowedFileTypes', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="pdf,doc,docx,jpg,png"
                  />
                </div>
              </CardContent>
            </Card>

            {/* System Maintenance */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Database className="h-5 w-5 mr-2 text-green-400" />
                  System Maintenance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="backupFrequency" className="text-gray-300">Backup Frequency</Label>
                  <select
                    id="backupFrequency"
                    value={settings.backupFrequency}
                    onChange={(e) => handleSettingChange('backupFrequency', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-md text-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="logRetention" className="text-gray-300">Log Retention (days)</Label>
                  <Input
                    id="logRetention"
                    type="number"
                    value={settings.logRetention}
                    onChange={(e) => handleSettingChange('logRetention', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="7"
                    max="365"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="cacheEnabled" className="text-gray-300">Cache Enabled</Label>
                    <p className="text-sm text-gray-400">Enable application caching</p>
                  </div>
                  <Switch
                    id="cacheEnabled"
                    checked={settings.cacheEnabled}
                    onCheckedChange={(checked) => handleSettingChange('cacheEnabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="cdnEnabled" className="text-gray-300">CDN Enabled</Label>
                    <p className="text-sm text-gray-400">Enable CDN for static assets</p>
                  </div>
                  <Switch
                    id="cdnEnabled"
                    checked={settings.cdnEnabled}
                    onCheckedChange={(checked) => handleSettingChange('cdnEnabled', checked)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleBackupNow} className="flex-1 bg-green-600 hover:bg-green-700">
                    <Download className="h-4 w-4 mr-2" />
                    Backup Now
                  </Button>
                  <Button onClick={handleClearCache} className="flex-1 bg-blue-600 hover:bg-blue-700">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Clear Cache
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* API Settings */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Key className="h-5 w-5 mr-2 text-purple-400" />
                  API Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="apiRateLimit" className="text-gray-300">API Rate Limit (requests/hour)</Label>
                  <Input
                    id="apiRateLimit"
                    type="number"
                    value={settings.apiRateLimit}
                    onChange={(e) => handleSettingChange('apiRateLimit', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="100"
                    max="10000"
                  />
                </div>
                <div>
                  <Label htmlFor="apiKeyExpiry" className="text-gray-300">API Key Expiry (days)</Label>
                  <Input
                    id="apiKeyExpiry"
                    type="number"
                    value={settings.apiKeyExpiry}
                    onChange={(e) => handleSettingChange('apiKeyExpiry', parseInt(e.target.value))}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    min="1"
                    max="365"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="webhookEnabled" className="text-gray-300">Webhook Enabled</Label>
                    <p className="text-sm text-gray-400">Enable webhook notifications</p>
                  </div>
                  <Switch
                    id="webhookEnabled"
                    checked={settings.webhookEnabled}
                    onCheckedChange={(checked) => handleSettingChange('webhookEnabled', checked)}
                  />
                </div>
                <div>
                  <Label htmlFor="webhookUrl" className="text-gray-300">Webhook URL</Label>
                  <Input
                    id="webhookUrl"
                    value={settings.webhookUrl}
                    onChange={(e) => handleSettingChange('webhookUrl', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="https://your-webhook-url.com"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Analytics Settings */}
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-orange-400" />
                  Analytics Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="googleAnalytics" className="text-gray-300">Google Analytics ID</Label>
                  <Input
                    id="googleAnalytics"
                    value={settings.googleAnalytics}
                    onChange={(e) => handleSettingChange('googleAnalytics', e.target.value)}
                    className="bg-gray-700/50 border-gray-600 text-white"
                    placeholder="GA-XXXXXXXXX-X"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="trackingEnabled" className="text-gray-300">Tracking Enabled</Label>
                    <p className="text-sm text-gray-400">Enable user tracking</p>
                  </div>
                  <Switch
                    id="trackingEnabled"
                    checked={settings.trackingEnabled}
                    onCheckedChange={(checked) => handleSettingChange('trackingEnabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="userAnalytics" className="text-gray-300">User Analytics</Label>
                    <p className="text-sm text-gray-400">Track user behavior</p>
                  </div>
                  <Switch
                    id="userAnalytics"
                    checked={settings.userAnalytics}
                    onCheckedChange={(checked) => handleSettingChange('userAnalytics', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="performanceMonitoring" className="text-gray-300">Performance Monitoring</Label>
                    <p className="text-sm text-gray-400">Monitor application performance</p>
                  </div>
                  <Switch
                    id="performanceMonitoring"
                    checked={settings.performanceMonitoring}
                    onCheckedChange={(checked) => handleSettingChange('performanceMonitoring', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSettingsTab;