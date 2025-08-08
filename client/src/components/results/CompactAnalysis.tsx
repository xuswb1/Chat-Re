import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle, Users, Clock, Brain, AlertTriangle, Star, Hash, Smile, Calendar, TrendingUp } from 'lucide-react';

interface CompactAnalysisProps {
  analysis: {
    totalMessages: number;
    participants: string[];
    messageStats: Record<string, number>;
    insights: {
      roles: Record<string, string>;
      topEmojis: Array<{ emoji: string; count: number }>;
      topWords: Array<{ word: string; count: number }>;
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
      isMultiFile?: boolean;
      fileCount?: number;
    };
  };
}

export function CompactAnalysis({ analysis }: CompactAnalysisProps) {
  const { insights } = analysis;
  const sortedParticipants = analysis.participants
    .sort((a, b) => analysis.messageStats[b] - analysis.messageStats[a])
    .slice(0, 3);

  const totalEmojis = insights.topEmojis.reduce((sum, emoji) => sum + emoji.count, 0);
  const avgMessagesPerPerson = Math.round(analysis.totalMessages / analysis.participants.length);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Hero Stats Card */}
      <Card className="bg-gradient-to-br from-purple-600 to-teal-600 text-white border-0 shadow-xl">
        <CardContent className="p-8 text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold mb-1">
                {analysis.totalMessages.toLocaleString()}
              </div>
              <div className="text-purple-100 text-sm font-medium">Messages</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-1">
                {analysis.participants.length}
              </div>
              <div className="text-purple-100 text-sm font-medium">
                {insights.isMultiFile ? `People (${insights.fileCount} files)` : 'People'}
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-1">
                {totalEmojis.toLocaleString()}
              </div>
              <div className="text-purple-100 text-sm font-medium">Emojis</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-1">
                {avgMessagesPerPerson}
              </div>
              <div className="text-purple-100 text-sm font-medium">Avg/Person</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Chatters & Roles */}
      <Card className="bg-white shadow-lg border-0">
        <CardHeader className="pb-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl">
          <CardTitle className="text-xl flex items-center gap-3 text-gray-800">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
            Chat Champions & Their Vibes
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {sortedParticipants.map((participant, index) => {
              const messageCount = analysis.messageStats[participant];
              const percentage = Math.round((messageCount / analysis.totalMessages) * 100);
              const role = insights.roles[participant] || "Squad Member ✨";
              
              return (
                <div key={participant} className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        {index === 0 && (
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-xs">
                            👑
                          </div>
                        )}
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg
                          ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                            index === 1 ? 'bg-gradient-to-br from-purple-400 to-pink-500' :
                            'bg-gradient-to-br from-blue-400 to-teal-500'}`}>
                          {participant.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div>
                        <div className="font-bold text-lg text-gray-900">{participant}</div>
                        <div className="text-indigo-600 font-medium text-sm">{role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-xl text-gray-900">{messageCount.toLocaleString()}</div>
                      <div className="text-gray-600 text-sm font-medium">{percentage}% of chat</div>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-1000 ease-out
                        ${index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                          index === 1 ? 'bg-gradient-to-r from-purple-400 to-pink-500' :
                          'bg-gradient-to-r from-blue-400 to-teal-500'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Insights Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Communication Style */}
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-teal-50 rounded-t-xl">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Brain className="h-4 w-4 text-blue-600" />
              </div>
              Communication DNA
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-blue-500" />
                Activity Patterns
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed">{insights.analysis.activityAnalysis}</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-500" />
                Response Style
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed">{insights.analysis.responseAnalysis}</p>
            </div>
          </CardContent>
        </Card>

        {/* Language & Vibes */}
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-t-xl">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-600" />
              </div>
              Conversation Vibes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Language & Tone</h4>
              <p className="text-gray-700 text-sm leading-relaxed">{insights.analysis.languageAnalysis}</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Group Dynamics</h4>
              <p className="text-gray-700 text-sm leading-relaxed">{insights.analysis.dynamicsAnalysis}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Emoji & Word Highlights */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="pb-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-t-xl">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Smile className="h-4 w-4 text-yellow-600" />
              </div>
              Emoji Champions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {insights.topEmojis.length > 0 ? (
              <div className="space-y-3">
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">{insights.topEmojis[0]?.emoji}</div>
                  <div className="text-sm text-gray-600 font-medium">Your #1 Emoji MVP</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {insights.topEmojis.slice(0, 6).map((emoji, index) => (
                    <div key={emoji.emoji} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{emoji.emoji}</span>
                        <span className="text-xs text-gray-600 font-medium">#{index + 1}</span>
                      </div>
                      <span className="font-bold text-sm text-gray-800">{emoji.count}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">{insights.analysis.emojiAnalysis}</p>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">🤔</div>
                <p className="text-gray-600 font-medium">No emojis found - you're keeping it real!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="pb-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-t-xl">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Hash className="h-4 w-4 text-purple-600" />
              </div>
              Word Power
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {insights.topWords.length > 0 ? (
              <div className="space-y-3">
                <div className="text-center mb-4">
                  <div className="text-2xl font-bold text-purple-600 mb-1">"{insights.topWords[0]?.word}"</div>
                  <div className="text-sm text-gray-600 font-medium">Your signature word</div>
                </div>
                <div className="space-y-2">
                  {insights.topWords.slice(0, 6).map((word, index) => (
                    <div key={word.word} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-gray-800">{word.word}</span>
                        <span className="text-xs text-gray-600 font-medium">#{index + 1}</span>
                      </div>
                      <span className="font-bold text-sm text-gray-800">{word.count}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3 font-medium">
                  Your vocabulary reveals {insights.topWords.length} unique words
                </p>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-gray-600 font-medium">Analyzing your word patterns...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Timing & Activity */}
      <Card className="bg-white shadow-lg border-0">
        <CardHeader className="pb-4 bg-gradient-to-r from-teal-50 to-blue-50 rounded-t-xl">
          <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
            <div className="p-2 bg-teal-100 rounded-lg">
              <Calendar className="h-4 w-4 text-teal-600" />
            </div>
            Your Chat Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">Activity Patterns</h4>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">{insights.analysis.timeAnalysis}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">Expression Style</h4>
              <p className="text-gray-700 text-sm leading-relaxed">{insights.analysis.emojiAnalysis}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Red Flags */}
      {insights.analysis.redFlags && insights.analysis.redFlags.length > 0 && (
        <Card className="bg-gradient-to-r from-red-50 to-pink-50 shadow-lg border-l-4 border-red-400">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </div>
              Things to Watch Out For
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {insights.analysis.redFlags.map((flag, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg shadow-sm">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-700 text-sm leading-relaxed font-medium">{flag}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Standout Moments */}
      {insights.analysis.standoutMoments && insights.analysis.standoutMoments.length > 0 && (
        <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 shadow-lg border-l-4 border-amber-400">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2 text-gray-800">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Star className="h-4 w-4 text-amber-600" />
              </div>
              Your Chat Highlights
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {insights.analysis.standoutMoments.map((moment, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg shadow-sm">
                  <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-gray-700 text-sm leading-relaxed font-medium">{moment}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Footer */}
      <div className="text-center p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <p className="text-sm font-medium text-gray-800">
            Analysis Language: <strong>{insights.analysis.language}</strong>
          </p>
        </div>
        <p className="text-xs text-gray-600 font-medium">
          Your chat wrapped is ready! 🎉
        </p>
      </div>
    </div>
  );
}
