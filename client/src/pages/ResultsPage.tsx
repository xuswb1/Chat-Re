import * as React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Share2 } from 'lucide-react';
import { StatsOverview } from '@/components/results/StatsOverview';
import { CompactStatsOverview } from '@/components/results/CompactStatsOverview';
import { EmojiAnalysis } from '@/components/results/EmojiAnalysis';
import { TimeAnalysis } from '@/components/results/TimeAnalysis';
import { ParticipantRoles } from '@/components/results/ParticipantRoles';
import { WordCloud } from '@/components/results/WordCloud';
import { AdvancedAnalysis } from '@/components/results/AdvancedAnalysis';
import { CompactAnalysis } from '@/components/results/CompactAnalysis';
import { ViewToggle } from '@/components/results/ViewToggle';
import { PDFExport } from '@/components/results/PDFExport';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useLanguage } from '@/contexts/LanguageContext';

interface ChatAnalysis {
  sessionId: string;
  fileName: string;
  totalMessages: number;
  participants: string[];
  messageStats: Record<string, number>;
  emojiStats: Record<string, number>;
  timeStats: {
    hourlyActivity: Record<string, number>;
    monthlyActivity: Record<string, number>;
    responseDelays: Record<string, number[]>;
  };
  insights: {
    roles: Record<string, string>;
    dynamics: string[];
    topEmojis: Array<{ emoji: string; count: number }>;
    topWords: Array<{ word: string; count: number }>;
    isMultiFile?: boolean;
    fileCount?: number;
    analysis: {
      language: string;
      activityAnalysis: string;
      responseAnalysis: string;
      languageAnalysis: string;
      emojiAnalysis: string;
      timeAnalysis: string;
      dynamicsAnalysis: string;
      redFlags: string[];
      standoutMoments: string[];
    };
  };
  createdAt: string;
}

export function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { t } = useLanguage();
  const [analysis, setAnalysis] = React.useState<ChatAnalysis | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isCompactView, setIsCompactView] = React.useState(false);

  React.useEffect(() => {
    const fetchAnalysis = async () => {
      if (!sessionId) return;
      
      try {
        const response = await fetch(`/api/analysis/${sessionId}`);
        
        if (!response.ok) {
          throw new Error('Analysis not found');
        }
        
        const data = await response.json();
        setAnalysis(data);
      } catch (err) {
        console.error('Error fetching analysis:', err);
        setError(err instanceof Error ? err.message : 'Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [sessionId]);

  const handleToggleView = React.useCallback(() => {
    setIsCompactView(prev => !prev);
  }, []);

  const handleShare = React.useCallback(async () => {
    if (navigator.share && analysis) {
      try {
        await navigator.share({
          title: 'My Chat Analysis 2024',
          text: `Check out my WhatsApp chat analysis! ${analysis.totalMessages.toLocaleString()} messages analyzed 📊`,
          url: window.location.href,
        });
      } catch (err) {
        // Fallback to clipboard
        navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  }, [analysis]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Header with Language Toggle */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center text-purple-600 hover:text-purple-800 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="font-medium">{t('nav.home')}</span>
            </Link>
            <LanguageToggle />
          </div>

          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold mb-2 text-gray-800">{t('results.analyzing')}</h2>
            <p className="text-lg text-gray-600">{t('results.subtitle')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Header with Language Toggle */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center text-purple-600 hover:text-purple-800 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="font-medium">{t('nav.home')}</span>
            </Link>
            <LanguageToggle />
          </div>

          <Card className="text-center p-8 bg-white shadow-xl">
            <div className="text-6xl mb-4">😅</div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">{t('results.error')}</h2>
            <p className="text-gray-700 mb-6 text-lg">{error || t('results.error.notfound')}</p>
            <Link to="/upload">
              <Button className="bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 px-8 py-3 text-lg">
                {t('results.try.another')}
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const isMultiFile = analysis.insights.isMultiFile;
  const StatsComponent = isMultiFile ? CompactStatsOverview : StatsOverview;

  // Render compact view
  if (isCompactView) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Enhanced Header */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center text-purple-600 hover:text-purple-800 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="font-medium">{t('nav.home')}</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <LanguageToggle />
              <PDFExport 
                elementId="chat-analysis-content" 
                filename={`chat-analysis-${analysis.sessionId}`}
                isCompact={true}
              />
              <Button 
                onClick={handleShare}
                variant="outline" 
                size="sm" 
                className="bg-white hover:bg-gray-50 border-gray-300 text-gray-700 shadow-sm"
              >
                <Share2 className="h-4 w-4 mr-2" />
                {t('nav.share')}
              </Button>
            </div>
          </div>

          {/* Enhanced Title Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent">
                {t('results.title')}
              </h1>
              <div className="w-3 h-3 bg-teal-500 rounded-full animate-pulse"></div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100 max-w-2xl mx-auto">
              <p className="text-lg md:text-xl text-gray-800 font-medium">
                {isMultiFile 
                  ? `🔗 Combined analysis from ${analysis.insights.fileCount} chat files` 
                  : `💬 Analysis of ${analysis.fileName.replace('.zip', '')}`
                }
              </p>
              {isMultiFile && (
                <p className="text-sm text-gray-600 mt-2 font-mono">
                  {analysis.fileName}
                </p>
              )}
              <div className="flex items-center justify-center gap-4 mt-3 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  {t('results.complete')}
                </span>
                <span>•</span>
                <span>{new Date(analysis.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <ViewToggle isCompact={isCompactView} onToggle={handleToggleView} />
          
          <div id="chat-analysis-content">
            <CompactAnalysis analysis={analysis} />
          </div>

          {/* Enhanced Footer */}
          <div className="text-center mt-16 p-8 bg-white border border-purple-200 rounded-2xl shadow-xl">
            <div className="text-4xl mb-4">🎉</div>
            <h3 className="text-2xl md:text-3xl font-bold mb-4 text-gray-800">
              {t('results.ready.title')}
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              {t('results.ready.subtitle')}
            </p>
            <Link to="/upload">
              <Button className="bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
                {t('results.upload.another')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Render wide view
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center text-purple-600 hover:text-purple-800 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="font-medium">{t('nav.home')}</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <PDFExport 
              elementId="chat-analysis-content" 
              filename={`chat-analysis-${analysis.sessionId}`}
              isCompact={false}
            />
            <Button 
              onClick={handleShare}
              variant="outline" 
              size="sm" 
              className="bg-white hover:bg-gray-50 border-gray-300 text-gray-700 shadow-sm"
            >
              <Share2 className="h-4 w-4 mr-2" />
              {t('nav.share')}
            </Button>
          </div>
        </div>

        {/* Enhanced Title Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent">
              {t('results.title')}
            </h1>
            <div className="w-3 h-3 bg-teal-500 rounded-full animate-pulse"></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100 max-w-2xl mx-auto">
            <p className="text-lg md:text-xl text-gray-800 font-medium">
              {isMultiFile 
                ? `🔗 Combined analysis from ${analysis.insights.fileCount} chat files` 
                : `💬 Analysis of ${analysis.fileName.replace('.zip', '')}`
              }
            </p>
            {isMultiFile && (
              <p className="text-sm text-gray-600 mt-2 font-mono">
                {analysis.fileName}
              </p>
            )}
            <div className="flex items-center justify-center gap-4 mt-3 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {t('results.complete')}
              </span>
              <span>•</span>
              <span>{new Date(analysis.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <ViewToggle isCompact={isCompactView} onToggle={handleToggleView} />

        <div id="chat-analysis-content">
          {/* Analysis Sections */}
          <div className="space-y-8">
            <StatsComponent analysis={analysis} />
            
            {/* Advanced Analysis - New comprehensive insights */}
            <AdvancedAnalysis analysis={analysis} />
            
            {/* Original components in compact layout for multi-file */}
            {isMultiFile ? (
              <div className="grid lg:grid-cols-2 gap-6">
                <EmojiAnalysis analysis={analysis} />
                <WordCloud analysis={analysis} />
                <ParticipantRoles analysis={analysis} />
                <TimeAnalysis analysis={analysis} />
              </div>
            ) : (
              <>
                <EmojiAnalysis analysis={analysis} />
                <ParticipantRoles analysis={analysis} />
                <WordCloud analysis={analysis} />
                <TimeAnalysis analysis={analysis} />
              </>
            )}
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="text-center mt-16 p-8 bg-white border border-purple-200 rounded-2xl shadow-xl">
          <div className="text-4xl mb-4">🎉</div>
          <h3 className="text-2xl md:text-3xl font-bold mb-4 text-gray-800">
            {t('results.ready.title')}
          </h3>
          <p className="text-gray-600 mb-6 text-lg">
            {t('results.ready.subtitle')}
          </p>
          <Link to="/upload">
            <Button className="bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
              {t('results.upload.another')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
