'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  FiHome,
  FiCalendar,
  FiSettings,
  FiPlus,
  FiEdit,
  FiSend,
  FiClock,
  FiTrendingUp,
  FiFileText,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiLoader,
  FiMenu,
  FiHash,
  FiTarget,
  FiBarChart2,
  FiSearch,
  FiExternalLink,
  FiZap,
  FiActivity,
  FiEye
} from 'react-icons/fi'

// ============================================================
// AGENT IDS
// ============================================================
const CONTENT_COORDINATOR_ID = '69982bda904755664fe7c1eb'
const POST_SCHEDULER_ID = '69982bec6845a1d1b8a2565c'
const TREND_RESEARCH_ID = '69982bc507f346cb61edda07'
const SCRIPT_WRITER_ID = '69982bc50d04bc1c907ec33b'

// ============================================================
// TYPES
// ============================================================
interface DataPoint {
  statistic: string
  source: string
}

interface ResearchSummary {
  keyTrends: string[]
  dataPoints: DataPoint[]
  competitorInsights: string[]
}

interface SeoAnalysis {
  keywordsUsed: string[]
  optimizationScore: string
}

interface ContentItem {
  id: string
  topic: string
  format: string[]
  platform: string
  title: string
  body: string
  hook: string
  hashtags: string[]
  callToAction: string
  characterCount: number
  estimatedReadTime: string
  researchSummary: ResearchSummary
  seoKeywords: string[]
  seoAnalysis: SeoAnalysis
  qualityNotes: string
  status: 'draft' | 'scheduled' | 'published'
  scheduledDate?: string
  createdAt: string
}

type ScreenType = 'dashboard' | 'create' | 'review' | 'calendar' | 'settings'

// ============================================================
// SAFE EXTRACTION HELPERS
// ============================================================
function safeArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? val : []
}

function safeString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback
}

function safeNumber(val: unknown, fallback = 0): number {
  return typeof val === 'number' ? val : fallback
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

// ============================================================
// MARKDOWN RENDERER
// ============================================================
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// SAMPLE DATA
// ============================================================
function getSampleContentItems(): ContentItem[] {
  return [
    {
      id: 'sample1',
      topic: 'AI in Content Marketing',
      format: ['Blog', 'Social Caption'],
      platform: 'Twitter',
      title: 'How AI is Reshaping Content Marketing in 2025',
      body: 'Artificial Intelligence is no longer a futuristic concept in content marketing -- it is the present reality. From automated content generation to predictive analytics, AI tools are transforming how brands create, distribute, and measure their content.\n\nKey developments include:\n- Natural language generation reaching human-level quality\n- Predictive audience targeting based on behavioral patterns\n- Real-time content optimization based on engagement signals\n- Automated A/B testing at scale\n\nBrands that adopt these technologies early will have a significant competitive advantage in reaching and engaging their target audiences.',
      hook: 'The content marketing playbook is being rewritten -- by machines. Here is what every marketer needs to know.',
      hashtags: ['#AIMarketing', '#ContentStrategy', '#MarTech', '#DigitalMarketing'],
      callToAction: 'Follow for daily insights on the intersection of AI and marketing.',
      characterCount: 245,
      estimatedReadTime: '4 min read',
      researchSummary: {
        keyTrends: [
          '73% of marketers now use AI-powered tools for content creation',
          'Short-form video content sees 3x more engagement than static posts',
          'Personalized content delivers 6x higher conversion rates'
        ],
        dataPoints: [
          { statistic: '73% of marketers use AI tools daily', source: 'HubSpot 2025 Report' },
          { statistic: 'AI-generated content output increased 340% YoY', source: 'Content Marketing Institute' },
          { statistic: 'Engagement rates up 45% with AI-optimized posting times', source: 'Sprout Social' }
        ],
        competitorInsights: [
          'Competitor A focuses heavily on long-form educational content with SEO-first approach',
          'Competitor B uses AI-generated infographics paired with punchy captions',
          'Competitor C runs weekly Twitter Spaces with industry thought leaders'
        ]
      },
      seoKeywords: ['AI marketing', 'content strategy', 'automation'],
      seoAnalysis: {
        keywordsUsed: ['AI marketing', 'content creation', 'automation', 'predictive analytics'],
        optimizationScore: '87/100'
      },
      qualityNotes: 'Strong hook with compelling statistics. Consider adding a case study for credibility. Hashtag selection targets high-volume keywords.',
      status: 'draft',
      createdAt: '2025-02-18T10:30:00Z'
    },
    {
      id: 'sample2',
      topic: 'Sustainable Fashion Trends',
      format: ['Social Caption'],
      platform: 'Twitter',
      title: 'The Rise of Circular Fashion',
      body: 'Circular fashion is not just a trend -- it is a movement. From clothing rental platforms to upcycled designer collections, the fashion industry is embracing sustainability at every level.\n\nThe numbers speak for themselves: the resale market is projected to reach $77B by 2026.',
      hook: 'Your closet has a carbon footprint. Here is how the industry is changing that.',
      hashtags: ['#SustainableFashion', '#CircularFashion', '#EcoStyle'],
      callToAction: 'Share your favorite sustainable fashion brand below.',
      characterCount: 189,
      estimatedReadTime: '2 min read',
      researchSummary: {
        keyTrends: [
          'Resale market growing 25x faster than traditional retail',
          'Gen Z consumers 3x more likely to buy secondhand',
          'Major brands launching take-back programs'
        ],
        dataPoints: [
          { statistic: 'Resale market projected at $77B by 2026', source: 'ThredUp Report' },
          { statistic: '62% of Gen Z prefer sustainable brands', source: 'McKinsey' }
        ],
        competitorInsights: [
          'Patagonia Worn Wear program sees 40% repeat customers',
          'H&M Conscious Collection drives 15% of total sales'
        ]
      },
      seoKeywords: ['sustainable fashion', 'circular economy'],
      seoAnalysis: {
        keywordsUsed: ['sustainable fashion', 'circular fashion', 'resale market'],
        optimizationScore: '82/100'
      },
      qualityNotes: 'Concise and impactful. Strong CTA encouraging engagement. Visual assets recommended.',
      status: 'scheduled',
      scheduledDate: '2025-02-22T14:00:00Z',
      createdAt: '2025-02-17T08:15:00Z'
    },
    {
      id: 'sample3',
      topic: 'Remote Work Productivity',
      format: ['Blog'],
      platform: 'General',
      title: '5 Science-Backed Strategies for Remote Work Productivity',
      body: 'Remote work is here to stay, but productivity remains a challenge for many professionals. Research from Stanford University shows that remote workers can be 13% more productive, but only with the right systems in place.\n\n1. Time-blocking with the Pomodoro Technique\n2. Dedicated workspace with ergonomic setup\n3. Asynchronous communication protocols\n4. Weekly planning sessions every Sunday\n5. Digital detox periods throughout the day',
      hook: 'Working from home does not mean working more -- it means working smarter.',
      hashtags: ['#RemoteWork', '#Productivity', '#WFH'],
      callToAction: 'Save this post for your Monday morning planning session.',
      characterCount: 312,
      estimatedReadTime: '5 min read',
      researchSummary: {
        keyTrends: [
          'Hybrid work model adopted by 74% of Fortune 500 companies',
          'Async-first communication reducing meeting fatigue',
          'Digital wellbeing tools seeing 200% adoption increase'
        ],
        dataPoints: [
          { statistic: '13% productivity increase with proper remote setup', source: 'Stanford University' },
          { statistic: '67% of workers prefer hybrid arrangements', source: 'Gallup' }
        ],
        competitorInsights: [
          'Buffer publishes annual State of Remote Work report with 3M+ views'
        ]
      },
      seoKeywords: ['remote work', 'productivity tips', 'work from home'],
      seoAnalysis: {
        keywordsUsed: ['remote work', 'productivity', 'time management', 'hybrid work'],
        optimizationScore: '91/100'
      },
      qualityNotes: 'Well-structured listicle format. Each point supported by research. Consider adding personal anecdotes.',
      status: 'published',
      createdAt: '2025-02-15T12:00:00Z'
    }
  ]
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SIDEBAR COMPONENT
// ============================================================
function AppSidebar({
  currentScreen,
  onNavigate,
  collapsed,
  onToggle
}: {
  currentScreen: ScreenType
  onNavigate: (screen: ScreenType) => void
  collapsed: boolean
  onToggle: () => void
}) {
  const navItems: { id: ScreenType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiHome size={18} /> },
    { id: 'calendar', label: 'Content Calendar', icon: <FiCalendar size={18} /> },
    { id: 'settings', label: 'Settings', icon: <FiSettings size={18} /> }
  ]

  return (
    <div className={`h-screen border-r border-border bg-card flex flex-col transition-all duration-300 shrink-0 ${collapsed ? 'w-16' : 'w-56'}`}>
      <div className="p-4 border-b border-border flex items-center justify-between">
        {!collapsed && (
          <h1 className="font-serif font-bold text-lg tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            ContentFlow
          </h1>
        )}
        <button onClick={onToggle} className="p-1 hover:bg-muted transition-colors">
          <FiMenu size={18} />
        </button>
      </div>

      <nav className="flex-1 py-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${currentScreen === item.id ? 'bg-primary text-primary-foreground font-medium' : 'text-muted-foreground hover:bg-muted hover:text-foreground'} ${collapsed ? 'justify-center px-0' : ''}`}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-4 border-t border-border">
          <Button
            onClick={() => onNavigate('create')}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 text-sm font-medium"
          >
            <FiPlus size={16} />
            New Content
          </Button>
        </div>
      )}
    </div>
  )
}

// ============================================================
// HEADER COMPONENT
// ============================================================
function AppHeader({
  title,
  subtitle,
  showSample,
  onToggleSample,
  activeAgentId
}: {
  title: string
  subtitle?: string
  showSample: boolean
  onToggleSample: (val: boolean) => void
  activeAgentId: string | null
}) {
  return (
    <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between shrink-0">
      <div>
        <h2 className="font-serif font-bold text-xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
          {title}
        </h2>
        {subtitle && <p className="text-muted-foreground text-sm mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        {activeAgentId && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FiLoader className="animate-spin" size={14} />
            <span>Agent processing...</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
            Sample Data
          </Label>
          <Switch id="sample-toggle" checked={showSample} onCheckedChange={onToggleSample} />
        </div>
        <div className="w-8 h-8 bg-muted border border-border flex items-center justify-center">
          <span className="text-xs font-medium text-muted-foreground">U</span>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// DASHBOARD SCREEN
// ============================================================
function DashboardScreen({
  contentItems,
  onCreateNew,
  onViewItem,
  showSample,
  sampleItems
}: {
  contentItems: ContentItem[]
  onCreateNew: () => void
  onViewItem: (item: ContentItem) => void
  showSample: boolean
  sampleItems: ContentItem[]
}) {
  const [filter, setFilter] = useState<'all' | 'draft' | 'scheduled' | 'published'>('all')
  const items = showSample ? sampleItems : contentItems
  const filtered = filter === 'all' ? items : items.filter((item) => item.status === filter)

  const drafts = items.filter((i) => i.status === 'draft').length
  const scheduled = items.filter((i) => i.status === 'scheduled').length
  const published = items.filter((i) => i.status === 'published').length

  const formatsUsed = new Set(items.flatMap((i) => safeArray<string>(i.format)))

  return (
    <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
      {/* Left column - Content List */}
      <div className="flex-1 flex flex-col min-w-0 md:w-3/5">
        <div className="px-6 pt-6 pb-4 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-semibold text-base" style={{ letterSpacing: '-0.02em' }}>
              Recent Content
            </h3>
            <Button onClick={onCreateNew} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
              <FiPlus size={14} />
              New Content
            </Button>
          </div>
          <div className="flex gap-2">
            {(['all', 'draft', 'scheduled', 'published'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors ${filter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <ScrollArea className="flex-1 px-6 pb-6">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FiFileText size={40} className="text-muted-foreground/30 mb-4" />
              <h4 className="font-serif font-semibold text-base mb-2">No content yet</h4>
              <p className="text-muted-foreground text-sm mb-6 max-w-xs leading-relaxed">
                Create your first piece of content to get started. Our AI agents will research trends and write drafts for you.
              </p>
              <Button onClick={onCreateNew} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
                <FiPlus size={14} />
                Create Content
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onViewItem(item)}
                  className="w-full text-left border border-border bg-card hover:bg-muted/50 transition-colors p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif font-semibold text-sm mb-1 truncate" style={{ letterSpacing: '-0.02em' }}>
                        {safeString(item.title, 'Untitled')}
                      </h4>
                      <p className="text-muted-foreground text-xs mb-2 truncate">
                        {safeString(item.topic)}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {safeArray<string>(item.format).map((f) => (
                          <Badge key={f} variant="outline" className="text-xs font-normal">
                            {f}
                          </Badge>
                        ))}
                        <Badge
                          variant={item.status === 'published' ? 'default' : item.status === 'scheduled' ? 'secondary' : 'outline'}
                          className={`text-xs font-normal ${item.status === 'published' ? 'bg-green-700 text-white border-green-700' : item.status === 'scheduled' ? 'bg-blue-700 text-white border-blue-700' : ''}`}
                        >
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right column - Stats */}
      <div className="border-l border-border bg-card p-6 flex flex-col gap-6 shrink-0 md:w-2/5 overflow-y-auto">
        <h3 className="font-serif font-semibold text-base" style={{ letterSpacing: '-0.02em' }}>
          Quick Stats
        </h3>

        <div className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted flex items-center justify-center">
                  <FiEdit size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-serif">{drafts}</p>
                  <p className="text-xs text-muted-foreground">Drafts</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted flex items-center justify-center">
                  <FiClock size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-serif">{scheduled}</p>
                  <p className="text-xs text-muted-foreground">Scheduled</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted flex items-center justify-center">
                  <FiCheck size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-serif">{published}</p>
                  <p className="text-xs text-muted-foreground">Published</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted flex items-center justify-center">
                  <FiBarChart2 size={18} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-serif">{formatsUsed.size}</p>
                  <p className="text-xs text-muted-foreground">Formats Used</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        <div>
          <h4 className="font-serif font-semibold text-sm mb-3" style={{ letterSpacing: '-0.02em' }}>
            Content Formats
          </h4>
          <div className="flex flex-wrap gap-2">
            {formatsUsed.size > 0 ? (
              Array.from(formatsUsed).map((f) => (
                <Badge key={f} variant="outline" className="text-xs font-normal">
                  {f}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No formats yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// CREATE CONTENT SCREEN
// ============================================================
function CreateScreen({
  onGenerate,
  loading,
  progressStep,
  error,
  onRetry
}: {
  onGenerate: (brief: { topic: string; formats: string[]; platform: string; brandNotes: string; seoKeywords: string[] }) => void
  loading: boolean
  progressStep: string
  error: string | null
  onRetry: () => void
}) {
  const [topic, setTopic] = useState('')
  const [formats, setFormats] = useState<string[]>([])
  const [platform, setPlatform] = useState('Twitter')
  const [brandNotes, setBrandNotes] = useState('')
  const [seoKeywords, setSeoKeywords] = useState<string[]>([])
  const [keywordInput, setKeywordInput] = useState('')

  const formatOptions = ['Blog', 'Social Caption', 'Video Script']

  const toggleFormat = (fmt: string) => {
    setFormats((prev) => (prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]))
  }

  const addKeyword = () => {
    const trimmed = keywordInput.trim()
    if (trimmed && !seoKeywords.includes(trimmed)) {
      setSeoKeywords((prev) => [...prev, trimmed])
      setKeywordInput('')
    }
  }

  const removeKeyword = (kw: string) => {
    setSeoKeywords((prev) => prev.filter((k) => k !== kw))
  }

  const handleKeywordKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addKeyword()
    }
  }

  const progressSteps = [
    { label: 'Researching trends...', icon: <FiSearch size={14} /> },
    { label: 'Analyzing competitors...', icon: <FiTrendingUp size={14} /> },
    { label: 'Writing draft...', icon: <FiEdit size={14} /> },
    { label: 'Finalizing content...', icon: <FiCheck size={14} /> }
  ]

  const currentStepIndex = progressSteps.findIndex((s) => s.label === progressStep)
  const progressValue = loading ? Math.min(((currentStepIndex + 1) / progressSteps.length) * 100, 95) : 0

  const handleSubmit = () => {
    if (!topic.trim() || formats.length === 0) return
    onGenerate({ topic, formats, platform, brandNotes, seoKeywords })
  }

  return (
    <ScrollArea className="flex-1">
      <div className="max-w-2xl mx-auto py-10 px-6">
        <div className="mb-8">
          <h3 className="font-serif font-bold text-2xl mb-2" style={{ letterSpacing: '-0.02em' }}>
            Create Content
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Define your content brief and our AI team will research trends, analyze competitors, and draft your content.
          </p>
        </div>

        {loading ? (
          <Card className="border border-border shadow-none">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <FiLoader className="animate-spin mx-auto mb-4" size={28} />
                <h4 className="font-serif font-semibold text-base mb-1">Generating Content</h4>
                <p className="text-muted-foreground text-sm">Our AI agents are working on your content brief</p>
              </div>
              <Progress value={progressValue} className="mb-6" />
              <div className="space-y-3">
                {progressSteps.map((step, i) => (
                  <div
                    key={step.label}
                    className={`flex items-center gap-3 text-sm ${i <= currentStepIndex ? 'text-foreground' : 'text-muted-foreground/50'}`}
                  >
                    {i < currentStepIndex ? (
                      <FiCheck size={14} className="text-green-600" />
                    ) : i === currentStepIndex ? (
                      <FiLoader className="animate-spin" size={14} />
                    ) : (
                      <div className="w-3.5 h-3.5" />
                    )}
                    <span>{step.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="border border-border shadow-none">
            <CardContent className="p-8 text-center">
              <FiAlertCircle size={28} className="mx-auto mb-4 text-destructive" />
              <h4 className="font-serif font-semibold text-base mb-2">Generation Failed</h4>
              <p className="text-muted-foreground text-sm mb-6">{error}</p>
              <Button onClick={onRetry} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
                <FiZap size={14} />
                Try Again
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border border-border shadow-none">
            <CardContent className="p-6 space-y-6">
              <div>
                <Label htmlFor="topic" className="text-sm font-medium mb-2 block">
                  Topic *
                </Label>
                <Input
                  id="topic"
                  placeholder="e.g., AI in Content Marketing, Sustainable Fashion"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="border-border"
                />
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Format *</Label>
                <div className="flex gap-2 flex-wrap">
                  {formatOptions.map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => toggleFormat(fmt)}
                      className={`px-4 py-2 text-sm border transition-colors ${formats.includes(fmt) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="platform" className="text-sm font-medium mb-2 block">
                  Platform
                </Label>
                <Select value={platform} onValueChange={setPlatform}>
                  <SelectTrigger className="border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Twitter">Twitter</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="brand-notes" className="text-sm font-medium mb-2 block">
                  Brand Notes
                </Label>
                <Textarea
                  id="brand-notes"
                  placeholder="Any brand voice guidelines, tone preferences, or specific angles to take..."
                  value={brandNotes}
                  onChange={(e) => setBrandNotes(e.target.value)}
                  rows={4}
                  className="border-border"
                />
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">SEO Keywords</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Type a keyword and press Enter"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    className="border-border"
                  />
                  <Button variant="outline" onClick={addKeyword} className="border-border shrink-0">
                    <FiPlus size={14} />
                  </Button>
                </div>
                {seoKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {seoKeywords.map((kw) => (
                      <Badge key={kw} variant="secondary" className="text-xs font-normal gap-1 pr-1">
                        {kw}
                        <button onClick={() => removeKeyword(kw)} className="ml-1 hover:text-foreground">
                          <FiX size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <Button
                onClick={handleSubmit}
                disabled={!topic.trim() || formats.length === 0}
                className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium py-5"
              >
                <FiZap size={16} />
                Generate Content
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  )
}

// ============================================================
// REVIEW SCREEN
// ============================================================
function ReviewScreen({
  item,
  onBack,
  onSave,
  onSchedule,
  scheduling,
  scheduleStatus,
  scheduleError
}: {
  item: ContentItem
  onBack: () => void
  onSave: (updated: ContentItem) => void
  onSchedule: (item: ContentItem) => void
  scheduling: boolean
  scheduleStatus: string | null
  scheduleError: string | null
}) {
  const [editedBody, setEditedBody] = useState(safeString(item.body))
  const [editedTitle, setEditedTitle] = useState(safeString(item.title))
  const [editedHook, setEditedHook] = useState(safeString(item.hook))
  const [editedCta, setEditedCta] = useState(safeString(item.callToAction))
  const [editedHashtags, setEditedHashtags] = useState(safeArray<string>(item.hashtags).join(', '))
  const [scheduledDate, setScheduledDate] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [researchOpen, setResearchOpen] = useState(true)
  const [seoOpen, setSeoOpen] = useState(false)

  const research = item.researchSummary
  const seo = item.seoAnalysis
  const trends = safeArray<string>(research?.keyTrends)
  const dataPoints = safeArray<DataPoint>(research?.dataPoints)
  const competitorInsights = safeArray<string>(research?.competitorInsights)
  const keywordsUsed = safeArray<string>(seo?.keywordsUsed)

  const charCount = editedBody.length

  const handleSave = () => {
    const updatedItem: ContentItem = {
      ...item,
      title: editedTitle,
      body: editedBody,
      hook: editedHook,
      callToAction: editedCta,
      hashtags: editedHashtags.split(',').map((h) => h.trim()).filter(Boolean),
      characterCount: charCount
    }
    onSave(updatedItem)
    setIsEditing(false)
  }

  const handleSchedule = () => {
    const updatedItem: ContentItem = {
      ...item,
      title: editedTitle,
      body: editedBody,
      hook: editedHook,
      callToAction: editedCta,
      hashtags: editedHashtags.split(',').map((h) => h.trim()).filter(Boolean),
      characterCount: charCount,
      scheduledDate: scheduledDate || undefined
    }
    onSchedule(updatedItem)
  }

  return (
    <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
      {/* Left Panel - Research */}
      <div className="border-r border-border bg-card flex flex-col shrink-0 md:w-2/5">
        <div className="px-6 pt-6 pb-4 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-1 hover:bg-muted transition-colors">
              <FiChevronLeft size={18} />
            </button>
            <h3 className="font-serif font-semibold text-base" style={{ letterSpacing: '-0.02em' }}>
              Research & Insights
            </h3>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-6 space-y-6">
            {/* Key Trends */}
            <Collapsible open={researchOpen} onOpenChange={setResearchOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <FiTrendingUp size={14} className="text-muted-foreground" />
                  <span className="font-serif font-semibold text-sm">Key Trends</span>
                  <Badge variant="secondary" className="text-xs">{trends.length}</Badge>
                </div>
                {researchOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                {trends.length > 0 ? (
                  <ul className="space-y-2">
                    {trends.map((trend, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                        <span className="text-muted-foreground mt-0.5 shrink-0">{i + 1}.</span>
                        <span>{trend}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">No trends data available</p>
                )}
              </CollapsibleContent>
            </Collapsible>

            <Separator />

            {/* Data Points */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FiBarChart2 size={14} className="text-muted-foreground" />
                <span className="font-serif font-semibold text-sm">Data Points</span>
                <Badge variant="secondary" className="text-xs">{dataPoints.length}</Badge>
              </div>
              {dataPoints.length > 0 ? (
                <div className="space-y-3">
                  {dataPoints.map((dp, i) => (
                    <div key={i} className="border border-border p-3">
                      <p className="text-sm font-medium mb-1">{safeString(dp?.statistic, 'N/A')}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <FiExternalLink size={10} />
                        {safeString(dp?.source, 'Unknown source')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No data points available</p>
              )}
            </div>

            <Separator />

            {/* Competitor Insights */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FiEye size={14} className="text-muted-foreground" />
                <span className="font-serif font-semibold text-sm">Competitor Insights</span>
                <Badge variant="secondary" className="text-xs">{competitorInsights.length}</Badge>
              </div>
              {competitorInsights.length > 0 ? (
                <ul className="space-y-2">
                  {competitorInsights.map((insight, i) => (
                    <li key={i} className="text-sm leading-relaxed pl-3 border-l-2 border-border">
                      {insight}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">No competitor insights available</p>
              )}
            </div>

            <Separator />

            {/* SEO Analysis */}
            <Collapsible open={seoOpen} onOpenChange={setSeoOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <FiTarget size={14} className="text-muted-foreground" />
                  <span className="font-serif font-semibold text-sm">SEO Analysis</span>
                </div>
                {seoOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Optimization Score</p>
                  <Badge variant="outline" className="text-sm font-medium">
                    {safeString(seo?.optimizationScore, 'N/A')}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Keywords Used</p>
                  <div className="flex flex-wrap gap-1">
                    {keywordsUsed.length > 0 ? (
                      keywordsUsed.map((kw, i) => (
                        <Badge key={i} variant="secondary" className="text-xs font-normal">
                          {kw}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No keywords data</p>
                    )}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Separator />

            {/* Quality Notes */}
            {safeString(item.qualityNotes) && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FiFileText size={14} className="text-muted-foreground" />
                  <span className="font-serif font-semibold text-sm">Quality Notes</span>
                </div>
                <div className="text-sm leading-relaxed text-muted-foreground border-l-2 border-border pl-3">
                  {renderMarkdown(safeString(item.qualityNotes))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right Panel - Content Draft */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-6 pt-6 pb-4 border-b border-border flex items-center justify-between shrink-0">
          <h3 className="font-serif font-semibold text-base" style={{ letterSpacing: '-0.02em' }}>
            Content Draft
          </h3>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-normal">
              {safeString(item.estimatedReadTime, 'N/A')}
            </Badge>
            <Badge
              variant={item.status === 'published' ? 'default' : item.status === 'scheduled' ? 'secondary' : 'outline'}
              className={`text-xs font-normal ${item.status === 'published' ? 'bg-green-700 text-white border-green-700' : item.status === 'scheduled' ? 'bg-blue-700 text-white border-blue-700' : ''}`}
            >
              {item.status}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="gap-1 border-border text-xs"
            >
              <FiEdit size={12} />
              {isEditing ? 'Preview' : 'Edit'}
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-6 space-y-6">
            {/* Title */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Title</Label>
              {isEditing ? (
                <Input
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="border-border font-serif font-bold text-xl"
                />
              ) : (
                <h2 className="font-serif font-bold text-xl" style={{ letterSpacing: '-0.02em', lineHeight: 1.3 }}>
                  {editedTitle || 'Untitled'}
                </h2>
              )}
            </div>

            {/* Format & Platform */}
            <div className="flex gap-2 flex-wrap">
              {safeArray<string>(item.format).map((f) => (
                <Badge key={f} variant="outline" className="text-xs font-normal">
                  {f}
                </Badge>
              ))}
              <Badge variant="secondary" className="text-xs font-normal">
                {safeString(item.platform, 'General')}
              </Badge>
            </div>

            <Separator />

            {/* Hook */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Hook</Label>
              {isEditing ? (
                <Textarea
                  value={editedHook}
                  onChange={(e) => setEditedHook(e.target.value)}
                  rows={2}
                  className="border-border text-sm italic"
                />
              ) : (
                <p className="text-sm italic leading-relaxed border-l-2 border-border pl-3 text-muted-foreground">
                  {editedHook || 'No hook provided'}
                </p>
              )}
            </div>

            {/* Body */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Body</Label>
              {isEditing ? (
                <Textarea
                  value={editedBody}
                  onChange={(e) => setEditedBody(e.target.value)}
                  rows={12}
                  className="border-border text-sm"
                />
              ) : (
                <div className="text-sm leading-relaxed">
                  {renderMarkdown(editedBody)}
                </div>
              )}
            </div>

            {/* Hashtags */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Hashtags</Label>
              {isEditing ? (
                <Input
                  value={editedHashtags}
                  onChange={(e) => setEditedHashtags(e.target.value)}
                  placeholder="Comma-separated hashtags"
                  className="border-border text-sm"
                />
              ) : (
                <div className="flex flex-wrap gap-1">
                  {editedHashtags.split(',').filter((h) => h.trim()).map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs font-normal">
                      <FiHash size={10} className="mr-0.5" />
                      {tag.trim().replace(/^#/, '')}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Call to Action */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Call to Action</Label>
              {isEditing ? (
                <Input
                  value={editedCta}
                  onChange={(e) => setEditedCta(e.target.value)}
                  className="border-border text-sm"
                />
              ) : (
                <p className="text-sm font-medium">
                  {editedCta || 'No call to action'}
                </p>
              )}
            </div>

            <Separator />

            {/* Character Count */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Character count: {charCount}</span>
              {charCount > 280 && item.platform === 'Twitter' && (
                <span className="text-destructive font-medium">Exceeds Twitter 280 char limit</span>
              )}
            </div>

            {/* Schedule Section */}
            <Card className="border border-border shadow-none">
              <CardContent className="p-4 space-y-4">
                <h4 className="font-serif font-semibold text-sm" style={{ letterSpacing: '-0.02em' }}>
                  Publish to Twitter
                </h4>
                <div>
                  <Label htmlFor="schedule-date" className="text-xs text-muted-foreground mb-1 block">
                    Schedule Date & Time (optional)
                  </Label>
                  <Input
                    id="schedule-date"
                    type="datetime-local"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="border-border text-sm"
                  />
                </div>

                {scheduleStatus && (
                  <div className="flex items-center gap-2 p-3 border text-sm bg-green-50 border-green-200 text-green-800">
                    <FiCheck size={14} />
                    <span>{scheduleStatus}</span>
                  </div>
                )}

                {scheduleError && (
                  <div className="flex items-center gap-2 p-3 border text-sm bg-red-50 border-red-200 text-red-800">
                    <FiAlertCircle size={14} />
                    <span>{scheduleError}</span>
                  </div>
                )}

                <div className="flex gap-3">
                  {isEditing && (
                    <Button
                      variant="outline"
                      onClick={handleSave}
                      className="gap-2 border-border text-sm flex-1"
                    >
                      <FiCheck size={14} />
                      Save Draft
                    </Button>
                  )}
                  <Button
                    onClick={handleSchedule}
                    disabled={scheduling || item.status === 'published'}
                    className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm flex-1"
                  >
                    {scheduling ? (
                      <>
                        <FiLoader className="animate-spin" size={14} />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <FiSend size={14} />
                        {item.status === 'published' ? 'Already Published' : 'Schedule Post'}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

// ============================================================
// CALENDAR SCREEN
// ============================================================
function CalendarScreen({
  contentItems,
  showSample,
  sampleItems,
  onViewItem
}: {
  contentItems: ContentItem[]
  showSample: boolean
  sampleItems: ContentItem[]
  onViewItem: (item: ContentItem) => void
}) {
  const [currentDate, setCurrentDate] = useState<{ year: number; month: number }>({ year: 2025, month: 1 })
  const [formatFilter, setFormatFilter] = useState<string>('all')

  useEffect(() => {
    const now = new Date()
    setCurrentDate({ year: now.getFullYear(), month: now.getMonth() })
  }, [])

  const items = showSample ? sampleItems : contentItems
  const filteredItems = formatFilter === 'all' ? items : items.filter((i) => safeArray<string>(i.format).includes(formatFilter))

  const allFormats = Array.from(new Set(items.flatMap((i) => safeArray<string>(i.format))))

  const daysInMonth = new Date(currentDate.year, currentDate.month + 1, 0).getDate()
  const firstDayOfWeek = new Date(currentDate.year, currentDate.month, 1).getDay()

  const monthName = new Date(currentDate.year, currentDate.month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const prevMonth = () => {
    setCurrentDate((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 }
      return { ...prev, month: prev.month - 1 }
    })
  }

  const nextMonth = () => {
    setCurrentDate((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 }
      return { ...prev, month: prev.month + 1 }
    })
  }

  const getItemsForDay = (day: number) => {
    return filteredItems.filter((item) => {
      const dateStr = item.scheduledDate || item.createdAt
      if (!dateStr) return false
      const d = new Date(dateStr)
      return d.getFullYear() === currentDate.year && d.getMonth() === currentDate.month && d.getDate() === day
    })
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-6 pt-6 pb-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={prevMonth} className="p-1.5 hover:bg-muted transition-colors border border-border">
            <FiChevronLeft size={16} />
          </button>
          <h3 className="font-serif font-semibold text-base min-w-[200px] text-center" style={{ letterSpacing: '-0.02em' }}>
            {monthName}
          </h3>
          <button onClick={nextMonth} className="p-1.5 hover:bg-muted transition-colors border border-border">
            <FiChevronRight size={16} />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFormatFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors ${formatFilter === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
          >
            All
          </button>
          {allFormats.map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFormatFilter(fmt)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors ${formatFilter === fmt ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'}`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 px-6 pb-6">
        {/* Week day headers */}
        <div className="grid grid-cols-7 border-b border-border">
          {weekDays.map((day) => (
            <div key={day} className="p-2 text-center text-xs font-medium text-muted-foreground border-r border-border last:border-r-0">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 border-l border-border">
          {/* Empty cells for days before first day of month */}
          {Array.from({ length: firstDayOfWeek }, (_, i) => (
            <div key={`empty-${i}`} className="min-h-24 p-2 border-r border-b border-border bg-muted/30" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1
            const dayItems = getItemsForDay(day)
            return (
              <div key={day} className="min-h-24 p-2 border-r border-b border-border bg-card">
                <div className="text-xs font-medium text-muted-foreground mb-1">{day}</div>
                <div className="space-y-1">
                  {dayItems.map((dItem) => (
                    <button
                      key={dItem.id}
                      onClick={() => onViewItem(dItem)}
                      className={`w-full text-left p-1 text-xs truncate border transition-colors hover:bg-muted/50 ${dItem.status === 'published' ? 'border-green-300 bg-green-50 text-green-800' : dItem.status === 'scheduled' ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-border bg-card text-muted-foreground'}`}
                    >
                      {safeString(dItem.title, 'Untitled').substring(0, 20)}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}

// ============================================================
// SETTINGS SCREEN
// ============================================================
function SettingsScreen({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    {
      id: CONTENT_COORDINATOR_ID,
      name: 'Content Coordinator',
      type: 'Manager Agent',
      desc: 'Orchestrates trend research and script writing; routes content brief to sub-agents and aggregates output'
    },
    {
      id: TREND_RESEARCH_ID,
      name: 'Trend Research Agent',
      type: 'Sub-Agent',
      desc: 'Searches the web for current trends, viral topics, competitor angles, and relevant statistics'
    },
    {
      id: SCRIPT_WRITER_ID,
      name: 'Script Writer Agent',
      type: 'Sub-Agent',
      desc: 'Writes multi-format content (blog posts, social captions, video scripts) using research output'
    },
    {
      id: POST_SCHEDULER_ID,
      name: 'Post Scheduler Agent',
      type: 'Independent',
      desc: 'Takes approved content and publishes it to Twitter using Twitter API tools'
    }
  ]

  return (
    <ScrollArea className="flex-1">
      <div className="max-w-2xl mx-auto py-10 px-6 space-y-8">
        <div>
          <h3 className="font-serif font-bold text-2xl mb-2" style={{ letterSpacing: '-0.02em' }}>
            Settings
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            View the AI agents powering ContentFlow and their current status.
          </p>
        </div>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base" style={{ letterSpacing: '-0.02em' }}>
              AI Agent Team
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0">
            {agents.map((agent, i) => (
              <div key={agent.id} className={`py-4 ${i < agents.length - 1 ? 'border-b border-border' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="font-serif font-semibold text-sm">{agent.name}</h4>
                      <Badge
                        variant={agent.type === 'Manager Agent' ? 'default' : agent.type === 'Independent' ? 'outline' : 'secondary'}
                        className="text-xs font-normal"
                      >
                        {agent.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{agent.desc}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1 font-mono">{agent.id}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeAgentId === agent.id ? (
                      <div className="flex items-center gap-1 text-xs text-blue-600">
                        <FiLoader className="animate-spin" size={12} />
                        Active
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <FiActivity size={12} />
                        Ready
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base" style={{ letterSpacing: '-0.02em' }}>
              Workflow Architecture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm leading-relaxed">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                <div>
                  <p className="font-medium">User submits content brief</p>
                  <p className="text-muted-foreground text-xs">Topic, format, platform, brand notes, and SEO keywords</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                <div>
                  <p className="font-medium">Content Coordinator orchestrates sub-agents</p>
                  <p className="text-muted-foreground text-xs">Routes brief to Trend Research + Script Writer automatically</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                <div>
                  <p className="font-medium">User reviews and edits the draft</p>
                  <p className="text-muted-foreground text-xs">Research insights shown alongside the content for context</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</div>
                <div>
                  <p className="font-medium">Post Scheduler publishes to Twitter</p>
                  <p className="text-muted-foreground text-xs">Approved content is sent to the Twitter API via the Post Scheduler Agent</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================
export default function Page() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showSample, setShowSample] = useState(false)
  const [contentItems, setContentItems] = useState<ContentItem[]>([])
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Create screen state
  const [generating, setGenerating] = useState(false)
  const [progressStep, setProgressStep] = useState('')
  const [generateError, setGenerateError] = useState<string | null>(null)

  // Schedule screen state
  const [scheduling, setScheduling] = useState(false)
  const [scheduleStatus, setScheduleStatus] = useState<string | null>(null)
  const [scheduleError, setScheduleError] = useState<string | null>(null)

  // Sample data
  const [sampleItems] = useState<ContentItem[]>(getSampleContentItems)

  // LocalStorage persistence
  useEffect(() => {
    try {
      const stored = localStorage.getItem('contentflow_items')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setContentItems(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  useEffect(() => {
    if (contentItems.length > 0) {
      try {
        localStorage.setItem('contentflow_items', JSON.stringify(contentItems))
      } catch {
        // ignore storage errors
      }
    }
  }, [contentItems])

  // Navigate
  const navigate = useCallback((screen: ScreenType) => {
    setCurrentScreen(screen)
    if (screen !== 'review') {
      setActiveItem(null)
      setScheduleStatus(null)
      setScheduleError(null)
    }
  }, [])

  // View item
  const viewItem = useCallback((item: ContentItem) => {
    setActiveItem(item)
    setScheduleStatus(null)
    setScheduleError(null)
    setCurrentScreen('review')
  }, [])

  // Generate content
  const handleGenerate = useCallback(
    async (brief: { topic: string; formats: string[]; platform: string; brandNotes: string; seoKeywords: string[] }) => {
      setGenerating(true)
      setGenerateError(null)
      setProgressStep('Researching trends...')

      try {
        const message = `Content Brief:
Topic: ${brief.topic}
Format: ${brief.formats.join(', ')}
Platform: ${brief.platform}
Brand Notes: ${brief.brandNotes || 'None provided'}
SEO Keywords: ${brief.seoKeywords.length > 0 ? brief.seoKeywords.join(', ') : 'None specified'}

Please research current trends for this topic and create a ${brief.formats.join('/')} for ${brief.platform}.`

        setActiveAgentId(CONTENT_COORDINATOR_ID)

        const stepTimer1 = setTimeout(() => setProgressStep('Analyzing competitors...'), 5000)
        const stepTimer2 = setTimeout(() => setProgressStep('Writing draft...'), 12000)
        const stepTimer3 = setTimeout(() => setProgressStep('Finalizing content...'), 20000)

        const result = await callAIAgent(message, CONTENT_COORDINATOR_ID)

        clearTimeout(stepTimer1)
        clearTimeout(stepTimer2)
        clearTimeout(stepTimer3)

        setActiveAgentId(null)

        if (result.success) {
          const data = result?.response?.result

          const researchSummary = data?.research_summary
          const contentDraft = data?.content_draft
          const seoAnalysis = data?.seo_analysis

          const newItem: ContentItem = {
            id: generateId(),
            topic: brief.topic,
            format: brief.formats,
            platform: brief.platform,
            title: safeString(contentDraft?.title, brief.topic),
            body: safeString(contentDraft?.body, ''),
            hook: safeString(contentDraft?.hook, ''),
            hashtags: safeArray<string>(contentDraft?.hashtags),
            callToAction: safeString(contentDraft?.call_to_action, ''),
            characterCount: safeNumber(contentDraft?.character_count, 0),
            estimatedReadTime: safeString(contentDraft?.estimated_read_time, ''),
            researchSummary: {
              keyTrends: safeArray<string>(researchSummary?.key_trends),
              dataPoints: safeArray<DataPoint>(researchSummary?.data_points).map((dp: Record<string, unknown>) => ({
                statistic: safeString(dp?.statistic),
                source: safeString(dp?.source)
              })),
              competitorInsights: safeArray<string>(researchSummary?.competitor_insights)
            },
            seoKeywords: brief.seoKeywords,
            seoAnalysis: {
              keywordsUsed: safeArray<string>(seoAnalysis?.keywords_used),
              optimizationScore: safeString(seoAnalysis?.optimization_score, 'N/A')
            },
            qualityNotes: safeString(data?.quality_notes, ''),
            status: 'draft',
            createdAt: new Date().toISOString()
          }

          setContentItems((prev) => [newItem, ...prev])
          setActiveItem(newItem)
          setCurrentScreen('review')
        } else {
          setGenerateError(safeString(result?.error, 'Failed to generate content. Please try again.'))
        }
      } catch (err) {
        setGenerateError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      } finally {
        setGenerating(false)
        setProgressStep('')
        setActiveAgentId(null)
      }
    },
    []
  )

  // Save updated item
  const handleSaveItem = useCallback((updated: ContentItem) => {
    setContentItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    setActiveItem(updated)
  }, [])

  // Schedule / Publish
  const handleSchedule = useCallback(
    async (item: ContentItem) => {
      setScheduling(true)
      setScheduleStatus(null)
      setScheduleError(null)
      setActiveAgentId(POST_SCHEDULER_ID)

      try {
        const hashtags = safeArray<string>(item.hashtags)
        const contentToPost = `${safeString(item.hook)}\n\n${safeString(item.body)}`.trim()
        const hashtagStr = hashtags.length > 0 ? hashtags.join(' ') : ''

        const message = `Please publish this content to Twitter:

Content: ${contentToPost}
${hashtagStr ? `Hashtags: ${hashtagStr}` : ''}
${safeString(item.callToAction) ? `Call to Action: ${item.callToAction}` : ''}

Post this content to Twitter now.`

        const result = await callAIAgent(message, POST_SCHEDULER_ID)

        setActiveAgentId(null)

        if (result.success) {
          const data = result?.response?.result
          const confirmMsg = safeString(data?.confirmation_message, 'Content has been posted to Twitter successfully.')

          const updatedItem: ContentItem = {
            ...item,
            status: 'published' as const,
            scheduledDate: item.scheduledDate || new Date().toISOString()
          }

          setContentItems((prev) =>
            prev.map((ci) => (ci.id === updatedItem.id ? updatedItem : ci))
          )
          setActiveItem(updatedItem)
          setScheduleStatus(confirmMsg)
        } else {
          setScheduleError(safeString(result?.error, 'Failed to schedule post. Please try again.'))
        }
      } catch (err) {
        setScheduleError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      } finally {
        setScheduling(false)
        setActiveAgentId(null)
      }
    },
    []
  )

  // Screen titles
  const screenTitles: Record<ScreenType, { title: string; subtitle?: string }> = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview of your content pipeline' },
    create: { title: 'Create Content', subtitle: 'Define your content brief' },
    review: { title: 'Review & Schedule', subtitle: 'Edit and publish your content' },
    calendar: { title: 'Content Calendar', subtitle: 'Visual overview of scheduled content' },
    settings: { title: 'Settings', subtitle: 'Agent configuration and workflow' }
  }

  const currentTitle = screenTitles[currentScreen] || screenTitles.dashboard

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen h-screen bg-background text-foreground flex overflow-hidden" style={{ lineHeight: '1.7' }}>
        {/* Sidebar */}
        <AppSidebar
          currentScreen={currentScreen}
          onNavigate={navigate}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AppHeader
            title={currentTitle.title}
            subtitle={currentTitle.subtitle}
            showSample={showSample}
            onToggleSample={setShowSample}
            activeAgentId={activeAgentId}
          />

          {/* Screen Content */}
          {currentScreen === 'dashboard' && (
            <DashboardScreen
              contentItems={contentItems}
              onCreateNew={() => navigate('create')}
              onViewItem={viewItem}
              showSample={showSample}
              sampleItems={sampleItems}
            />
          )}

          {currentScreen === 'create' && (
            <CreateScreen
              onGenerate={handleGenerate}
              loading={generating}
              progressStep={progressStep}
              error={generateError}
              onRetry={() => setGenerateError(null)}
            />
          )}

          {currentScreen === 'review' && activeItem && (
            <ReviewScreen
              item={activeItem}
              onBack={() => navigate('dashboard')}
              onSave={handleSaveItem}
              onSchedule={handleSchedule}
              scheduling={scheduling}
              scheduleStatus={scheduleStatus}
              scheduleError={scheduleError}
            />
          )}

          {currentScreen === 'review' && !activeItem && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FiFileText size={40} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm mb-4">No content selected. Go to the Dashboard to select a piece of content.</p>
                <Button onClick={() => navigate('dashboard')} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm">
                  <FiHome size={14} />
                  Go to Dashboard
                </Button>
              </div>
            </div>
          )}

          {currentScreen === 'calendar' && (
            <CalendarScreen
              contentItems={contentItems}
              showSample={showSample}
              sampleItems={sampleItems}
              onViewItem={viewItem}
            />
          )}

          {currentScreen === 'settings' && (
            <SettingsScreen activeAgentId={activeAgentId} />
          )}
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
