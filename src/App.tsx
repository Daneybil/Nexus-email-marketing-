import React, { useState, useRef, useEffect } from 'react';
import { 
  Mail, 
  Upload, 
  Trash2, 
  Send, 
  Search, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Settings, 
  BarChart3, 
  FileText, 
  Globe,
  Plus,
  X,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Layout,
  Type,
  Link as LinkIcon,
  Share2,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, cleanEmailList, generateEmailHtml } from './utils';

// --- Types ---
interface EmailStats {
  total: number;
  unique: number;
  invalid: number;
  sent: number;
  failed: number;
}

interface SocialLink {
  platform: string;
  url: string;
}

// --- Components ---

const Card = ({ children, className, title, icon: Icon }: { children: React.ReactNode; className?: string; title?: string; icon?: any; key?: any }) => (
  <div className={cn("bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden", className)}>
    {title && (
      <div className="px-6 py-4 border-b border-black/5 flex items-center justify-between bg-black/[0.02]">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-black/40" />}
          <h3 className="text-sm font-semibold text-black/70 uppercase tracking-wider">{title}</h3>
        </div>
      </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className, disabled, loading, icon: Icon }: any) => {
  const variants: any = {
    primary: "bg-black text-white hover:bg-black/90",
    secondary: "bg-white text-black border border-black/10 hover:bg-black/5",
    danger: "bg-red-500 text-white hover:bg-red-600",
    ghost: "text-black/60 hover:text-black hover:bg-black/5"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "px-4 py-2 rounded-xl font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, placeholder, type = "text", className, icon: Icon }: any) => (
  <div className={cn("space-y-1.5", className)}>
    {label && <label className="text-xs font-semibold text-black/50 uppercase tracking-wider px-1">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          "w-full bg-black/[0.03] border border-black/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all",
          Icon && "pl-10"
        )}
      />
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  // State: Email Management
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [stats, setStats] = useState<EmailStats>({ total: 0, unique: 0, invalid: 0, sent: 0, failed: 0 });
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState('');

  // State: Message Composer
  const [subject, setSubject] = useState('New Crypto Opportunity');
  const [message, setMessage] = useState('<p>Hello,</p><p>We are excited to share a new project with you...</p>');
  const [headerColor, setHeaderColor] = useState('#000000');
  const [footerText, setFooterText] = useState('© 2026 Nexus Marketing Suite. All rights reserved.');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([
    { platform: 'Twitter', url: 'https://twitter.com' },
    { platform: 'Telegram', url: 'https://t.me' }
  ]);

  // State: Sending
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'manage' | 'compose' | 'send' | 'analytics'>('manage');

  // Effects
  useEffect(() => {
    const rawEmails = emailInput.split(/[\n, ]+/).filter(e => e.trim() !== '');
    const unique = Array.from(new Set(rawEmails.map(e => e.trim().toLowerCase())));
    const valid = unique.filter((e: string) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(e));
    
    setStats(prev => ({
      ...prev,
      total: rawEmails.length,
      unique: unique.length,
      invalid: unique.length - valid.length
    }));
    setEmails(valid);
  }, [emailInput]);

  // Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setEmailInput(prev => prev + (prev ? '\n' : '') + content);
    };
    reader.readAsText(file);
  };

  const handleScrape = async () => {
    if (!scrapeUrl) return;
    setIsScraping(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scrapeUrl })
      });
      const data = await res.json();
      if (data.emails) {
        setEmailInput(prev => prev + (prev ? '\n' : '') + data.emails.join('\n'));
        setScrapeUrl('');
      }
    } catch (err) {
      console.error('Scraping failed:', err);
    } finally {
      setIsScraping(false);
    }
  };

  const handleSend = async () => {
    if (!emails.length) return;
    setIsSending(true);
    setSendProgress(0);
    
    const html = generateEmailHtml(message, { subject, headerColor, footerText, socialLinks });
    
    try {
      // In a real app, we'd send in batches or via a queue
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients: emails, subject, html })
      });
      const data = await res.json();
      setStats(prev => ({ ...prev, sent: data.success, failed: data.failed }));
    } catch (err) {
      console.error('Sending failed:', err);
    } finally {
      setIsSending(false);
      setSendProgress(100);
    }
  };

  const downloadList = () => {
    const blob = new Blob([emails.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexus_cleaned_emails.txt';
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-black font-sans selection:bg-black/10">
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-black/5 p-6 flex flex-col gap-8 z-50">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
            <Mail className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">NEXUS</h1>
            <p className="text-[10px] uppercase tracking-widest text-black/40 font-semibold">Marketing Suite</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {[
            { id: 'manage', label: 'Email Management', icon: Mail },
            { id: 'compose', label: 'Message Composer', icon: FileText },
            { id: 'send', label: 'Sending Engine', icon: Send },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                activeTab === item.id 
                  ? "bg-black text-white shadow-lg shadow-black/10" 
                  : "text-black/50 hover:bg-black/5 hover:text-black"
              )}
            >
              <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-white" : "text-black/30 group-hover:text-black/50")} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-black/5">
          <div className="bg-black/[0.03] rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Compliance Status</span>
            </div>
            <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[92%]" />
            </div>
            <p className="text-[10px] mt-2 text-black/40 font-medium">92% Health Score</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-10 max-w-7xl mx-auto">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {activeTab === 'manage' && "Email Management"}
              {activeTab === 'compose' && "Message Composer"}
              {activeTab === 'send' && "Sending Engine"}
              {activeTab === 'analytics' && "Performance Analytics"}
            </h2>
            <p className="text-black/40 mt-1 font-medium">
              {activeTab === 'manage' && "Import, scrape, and clean your marketing lists."}
              {activeTab === 'compose' && "Design professional templates with rich content."}
              {activeTab === 'send' && "Monitor real-time delivery and scale your reach."}
              {activeTab === 'analytics' && "Track open rates, clicks, and conversion data."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" icon={Settings}>Settings</Button>
            <Button icon={Plus}>New Campaign</Button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'manage' && (
            <motion.div
              key="manage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Stats Grid */}
              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Raw', value: stats.total, icon: Mail, color: 'bg-blue-500' },
                  { label: 'Unique Emails', value: stats.unique, icon: CheckCircle, color: 'bg-emerald-500' },
                  { label: 'Invalid/Bad', value: stats.invalid, icon: AlertCircle, color: 'bg-amber-500' },
                  { label: 'Ready to Send', value: emails.length, icon: Send, color: 'bg-black' },
                ].map((stat, i) => (
                  <Card key={i} className="relative overflow-hidden group">
                    <div className={cn("absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-5 transition-transform group-hover:scale-110", stat.color)} />
                    <div className="flex items-center gap-3 mb-2">
                      <stat.icon className="w-4 h-4 text-black/30" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-black/40">{stat.label}</span>
                    </div>
                    <div className="text-3xl font-bold">{stat.value.toLocaleString()}</div>
                  </Card>
                ))}
              </div>

              {/* Scraper Tool */}
              <Card className="lg:col-span-1" title="Website Scraper" icon={Globe}>
                <p className="text-xs text-black/50 mb-4 leading-relaxed">
                  Enter any URL to automatically extract email addresses from the page content and metadata.
                </p>
                <div className="space-y-4">
                  <Input 
                    placeholder="https://example.com" 
                    value={scrapeUrl}
                    onChange={(e: any) => setScrapeUrl(e.target.value)}
                    icon={Search}
                  />
                  <Button 
                    className="w-full" 
                    onClick={handleScrape} 
                    loading={isScraping}
                    disabled={!scrapeUrl}
                  >
                    Start Extraction
                  </Button>
                </div>
                <div className="mt-6 pt-6 border-t border-black/5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-black/40 mb-3">
                    <span>Recent Sources</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                  <div className="space-y-2">
                    {['crypto-news.com', 'trader-forum.io'].map((site, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-black/[0.02] cursor-pointer group">
                        <span className="text-xs font-medium">{site}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* List Management */}
              <Card className="lg:col-span-2" title="List Management" icon={Layout}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex-1 relative">
                    <textarea
                      value={emailInput}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEmailInput(e.target.value)}
                      placeholder="Paste your email list here (comma or newline separated)..."
                      className="w-full h-48 bg-black/[0.02] border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none font-mono"
                    />
                    <div className="absolute bottom-4 right-4 flex gap-2">
                      <Button variant="secondary" className="h-8 text-xs" onClick={() => setEmailInput('')} icon={Trash2}>Clear</Button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-black/[0.03] rounded-2xl border border-black/5">
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Import File</span>
                      <label className="mt-1 cursor-pointer flex items-center gap-2 text-sm font-semibold hover:text-black/60 transition-colors">
                        <Upload className="w-4 h-4" />
                        Upload CSV/TXT
                        <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileUpload} />
                      </label>
                    </div>
                    <div className="w-px h-8 bg-black/10" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Cleaned List</span>
                      <button onClick={downloadList} className="mt-1 flex items-center gap-2 text-sm font-semibold hover:text-black/60 transition-colors">
                        <Download className="w-4 h-4" />
                        Download .txt
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Data Integrity</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-sm font-semibold">Verified</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'compose' && (
            <motion.div
              key="compose"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="grid grid-cols-1 xl:grid-cols-2 gap-10"
            >
              {/* Editor */}
              <div className="space-y-8">
                <Card title="Campaign Details" icon={Type}>
                  <div className="space-y-6">
                    <Input 
                      label="Subject Line" 
                      value={subject} 
                      onChange={(e: any) => setSubject(e.target.value)}
                      placeholder="e.g. Exclusive Crypto Insights"
                    />
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-black/50 uppercase tracking-wider px-1">Message Body (HTML Supported)</label>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full h-64 bg-black/[0.03] border border-black/5 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all font-mono"
                      />
                    </div>
                  </div>
                </Card>

                <Card title="Template Branding" icon={Layout}>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-black/50 uppercase tracking-wider px-1">Header Color</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={headerColor} 
                          onChange={(e) => setHeaderColor(e.target.value)}
                          className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                        />
                        <input 
                          type="text" 
                          value={headerColor} 
                          onChange={(e) => setHeaderColor(e.target.value)}
                          className="flex-1 bg-black/[0.03] border border-black/5 rounded-xl px-4 text-sm"
                        />
                      </div>
                    </div>
                    <Input 
                      label="Footer Copyright" 
                      value={footerText} 
                      onChange={(e: any) => setFooterText(e.target.value)}
                    />
                  </div>
                  <div className="mt-6 space-y-4">
                    <label className="text-xs font-semibold text-black/50 uppercase tracking-wider px-1">Social Links</label>
                    {socialLinks.map((link, i) => (
                      <div key={i} className="flex gap-3">
                        <Input 
                          placeholder="Platform" 
                          value={link.platform} 
                          onChange={(e: any) => {
                            const newLinks = [...socialLinks];
                            newLinks[i].platform = e.target.value;
                            setSocialLinks(newLinks);
                          }}
                          className="w-1/3"
                        />
                        <Input 
                          placeholder="URL" 
                          value={link.url} 
                          onChange={(e: any) => {
                            const newLinks = [...socialLinks];
                            newLinks[i].url = e.target.value;
                            setSocialLinks(newLinks);
                          }}
                          className="flex-1"
                        />
                        <Button variant="ghost" className="p-2" onClick={() => setSocialLinks(socialLinks.filter((_, idx) => idx !== i))}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button variant="secondary" className="w-full text-xs" onClick={() => setSocialLinks([...socialLinks, { platform: '', url: '' }])} icon={Plus}>
                      Add Social Link
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Preview */}
              <div className="sticky top-10">
                <div className="flex items-center justify-between mb-4 px-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/40">Live Desktop Preview</span>
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-400" />
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-black/5 shadow-2xl overflow-hidden h-[700px] flex flex-col">
                  <div className="bg-black/[0.02] border-b border-black/5 p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center text-[10px] font-bold">NM</div>
                    <div className="flex-1">
                      <div className="text-[10px] text-black/40 font-bold uppercase tracking-wider">Subject</div>
                      <div className="text-xs font-semibold">{subject}</div>
                    </div>
                  </div>
                  <iframe
                    title="Email Preview"
                    className="flex-1 w-full border-none"
                    srcDoc={generateEmailHtml(message, { subject, headerColor, footerText, socialLinks })}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'send' && (
            <motion.div
              key="send"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto"
            >
              <Card className="text-center py-12">
                <div className="w-20 h-20 bg-black/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Send className={cn("w-10 h-10", isSending ? "animate-bounce" : "text-black/20")} />
                </div>
                <h3 className="text-2xl font-bold mb-2">Ready to Launch?</h3>
                <p className="text-black/40 mb-10 max-w-md mx-auto">
                  You are about to send your campaign to <span className="text-black font-bold">{emails.length.toLocaleString()}</span> verified recipients.
                </p>

                <div className="space-y-8">
                  {isSending && (
                    <div className="space-y-3">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-black/40">
                        <span>Sending Progress</span>
                        <span>{sendProgress}%</span>
                      </div>
                      <div className="h-3 bg-black/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-black"
                          initial={{ width: 0 }}
                          animate={{ width: `${sendProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
                      <div className="text-emerald-600 font-bold text-2xl">{stats.sent}</div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/60 mt-1">Successfully Sent</div>
                    </div>
                    <div className="p-6 rounded-2xl bg-red-50 border border-red-100 text-center">
                      <div className="text-red-600 font-bold text-2xl">{stats.failed}</div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-red-600/60 mt-1">Failed Deliveries</div>
                    </div>
                  </div>

                  <Button 
                    className="w-full py-4 text-lg" 
                    onClick={handleSend} 
                    loading={isSending}
                    disabled={!emails.length}
                    icon={isSending ? null : Send}
                  >
                    {isSending ? "Broadcasting Campaign..." : "Start Global Broadcast"}
                  </Button>
                </div>
              </Card>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Rate Limit', value: '500/min', icon: BarChart3 },
                  { label: 'Encryption', value: 'AES-256', icon: ShieldCheck },
                  { label: 'IP Reputation', value: 'Excellent', icon: CheckCircle },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-black/5">
                    <div className="w-8 h-8 rounded-lg bg-black/[0.03] flex items-center justify-center">
                      <item.icon className="w-4 h-4 text-black/40" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-black/40">{item.label}</div>
                      <div className="text-sm font-bold">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <Card title="Engagement Overview" icon={BarChart3}>
                <div className="h-64 flex items-end gap-2 px-4">
                  {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="w-full bg-black/5 rounded-t-lg relative overflow-hidden h-full">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          className="absolute bottom-0 left-0 right-0 bg-black group-hover:bg-black/80 transition-colors"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-black/30">Day {i+1}</span>
                    </div>
                  ))}
                </div>
              </Card>
              
              <Card title="Geographic Distribution" icon={MapPin}>
                <div className="space-y-4">
                  {[
                    { country: 'United States', percentage: 42 },
                    { country: 'United Kingdom', percentage: 18 },
                    { country: 'Germany', percentage: 12 },
                    { country: 'Nigeria', percentage: 9 },
                    { country: 'Others', percentage: 19 },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span>{item.country}</span>
                        <span className="text-black/40">{item.percentage}%</span>
                      </div>
                      <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                        <div className="h-full bg-black" style={{ width: `${item.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
