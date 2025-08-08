import OpenAI from 'openai';

interface Message {
  timestamp: Date;
  sender: string;
  content: string;
}

interface ChatStats {
  totalMessages: number;
  participants: string[];
  messagesByPerson: Record<string, number>;
  emojiStats: Record<string, number>;
  wordStats: Record<string, number>;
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
}

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
}) : null;

export async function parseWhatsAppChat(chatText: string): Promise<ChatStats> {
  console.log('Starting WhatsApp chat parsing...');
  console.log('Input text length:', chatText.length);
  
  const lines = chatText.split('\n').filter(line => line.trim().length > 0);
  console.log('Total non-empty lines to process:', lines.length);
  
  const messages: Message[] = [];
  
  // Enhanced regex patterns to handle different WhatsApp export formats
  const messagePatterns = [
    // Standard format: DD/MM/YYYY, HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Format with AM/PM: DD/MM/YYYY, HH:MM AM/PM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*([AP]M)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // US format: MM/DD/YYYY, HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Bracketed format: [DD/MM/YYYY, HH:MM:SS] Name: Message
    /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}:\d{2})\]\s*([^:]+?):\s*(.+)$/,
    
    // German format: DD.MM.YY, HH:MM - Name: Message
    /^(\d{1,2}\.\d{1,2}\.\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Dash format: DD-MM-YYYY HH:MM - Name: Message
    /^(\d{1,2}-\d{1,2}-\d{2,4})\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // ISO format: YYYY-MM-DD HH:MM:SS - Name: Message
    /^(\d{4}-\d{1,2}-\d{1,2})\s+(\d{1,2}:\d{2}:\d{2})\s*-\s*([^:]+?):\s*(.+)$/,
    
    // WhatsApp Business format: DD/MM/YYYY at HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4})\s+at\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Alternative format with comma: DD/MM/YYYY, HH:MM:SS - Name: Message  
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}:\d{2})\s*-\s*([^:]+?):\s*(.+)$/
  ];
  
  let parsedLines = 0;
  let currentMessage: Message | null = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    let matchFound = false;
    
    // Try each pattern to match the line
    for (const pattern of messagePatterns) {
      const match = line.match(pattern);
      if (match) {
        try {
          let date, time, sender, content, ampm = '';
          
          // Handle different match group configurations
          if (pattern.toString().includes('[AP]M')) {
            // Pattern with AM/PM as separate group
            [, date, time, ampm, sender, content] = match;
          } else if (match.length === 5) {
            // Standard 4-group pattern
            [, date, time, sender, content] = match;
          } else if (match.length === 6) {
            // 5-group pattern (might have AM/PM)
            [, date, time, ampm, sender, content] = match;
          } else {
            continue;
          }
          
          const timestamp = parseDateTime(date, time, ampm);
          
          if (timestamp && !isNaN(timestamp.getTime()) && sender && content) {
            // Save any previous multi-line message
            if (currentMessage) {
              messages.push(currentMessage);
            }
            
            // Create new message
            currentMessage = {
              timestamp,
              sender: sender.trim(),
              content: content.trim()
            };
            
            parsedLines++;
            matchFound = true;
            break;
          }
        } catch (error) {
          console.log(`Error parsing line ${i + 1}:`, error);
          continue;
        }
      }
    }
    
    // If no pattern matched and we have a current message, treat as continuation
    if (!matchFound && currentMessage && line.length > 0) {
      // This might be a continuation of the previous message
      currentMessage.content += ' ' + line;
    }
    
    // Log first few non-matching lines for debugging
    if (!matchFound && i < 10) {
      console.log(`No pattern matched line ${i + 1}: "${line}"`);
    }
  }
  
  // Don't forget the last message
  if (currentMessage) {
    messages.push(currentMessage);
  }
  
  console.log(`Successfully parsed ${messages.length} messages from ${parsedLines} matched lines out of ${lines.length} total lines`);
  
  if (messages.length === 0) {
    console.log('No messages found. Sample lines for debugging:');
    lines.slice(0, 20).forEach((line, index) => {
      console.log(`Line ${index + 1}: "${line}"`);
    });
    throw new Error('No valid messages found in the chat file. Please ensure this is a WhatsApp chat export file with the correct format.');
  }
  
  // Remove duplicates and system messages
  const cleanMessages = messages.filter((message, index, array) => {
    // Check for system messages
    const systemMessages = [
      'message deleted', 'messages and calls are end-to-end encrypted', 
      'you deleted this message', 'this message was deleted',
      'nachricht gelöscht', 'nachrichten und anrufe sind mit einer ende-zu-ende-verschlüsselung geschützt',
      'diese nachricht wurde gelöscht', 'security code changed',
      'missed voice call', 'missed video call', 'verpasster sprachanruf', 'verpasster videoanruf',
      'created group', 'changed the subject', 'left', 'added', 'removed',
      'gruppe erstellt', 'hat den betreff geändert', 'hat die gruppe verlassen'
    ];
    
    const isSystemMessage = systemMessages.some(sys => 
      message.content.toLowerCase().includes(sys.toLowerCase())
    );
    
    if (isSystemMessage) return false;
    
    // Remove very short messages (likely system notifications)
    if (message.content.length < 2) return false;
    
    // Check for near-duplicates (same sender, similar timestamp, same content)
    const isDuplicate = array.slice(0, index).some(prevMessage => 
      prevMessage.sender === message.sender &&
      prevMessage.content === message.content &&
      Math.abs(prevMessage.timestamp.getTime() - message.timestamp.getTime()) < 5000 // 5 seconds
    );
    
    return !isDuplicate;
  });
  
  console.log(`After cleaning: ${cleanMessages.length} valid messages (removed ${messages.length - cleanMessages.length} system/duplicate messages)`);
  
  // Analyze the clean messages
  const participants = [...new Set(cleanMessages.map(m => m.sender))];
  const messagesByPerson: Record<string, number> = {};
  const emojiStats: Record<string, number> = {};
  const wordStats: Record<string, number> = {};
  const hourlyActivity: Record<string, number> = {};
  const monthlyActivity: Record<string, number> = {};
  const responseDelays: Record<string, number[]> = {};
  
  // Initialize counters
  participants.forEach(p => {
    messagesByPerson[p] = 0;
    responseDelays[p] = [];
  });
  
  // Sort messages by timestamp
  cleanMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  
  console.log(`Analyzing messages from ${participants.length} participants:`, participants);
  
  // Analyze each message
  for (let i = 0; i < cleanMessages.length; i++) {
    const message = cleanMessages[i];
    messagesByPerson[message.sender]++;
    
    // Calculate response delays
    if (i > 0) {
      const prevMessage = cleanMessages[i - 1];
      if (prevMessage.sender !== message.sender) {
        const delay = (message.timestamp.getTime() - prevMessage.timestamp.getTime()) / (1000 * 60); // minutes
        responseDelays[message.sender].push(delay);
      }
    }
    
    // Time analysis
    const hour = message.timestamp.getHours();
    const monthYear = `${message.timestamp.getFullYear()}-${String(message.timestamp.getMonth() + 1).padStart(2, '0')}`;
    
    hourlyActivity[hour] = (hourlyActivity[hour] || 0) + 1;
    monthlyActivity[monthYear] = (monthlyActivity[monthYear] || 0) + 1;
    
    // Enhanced emoji analysis with more comprehensive regex
    const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA70}-\u{1FAFF}]|[\u{1FB00}-\u{1FBFF}]|[\u{2049}\u{203C}\u{2139}\u{2194}-\u{2199}\u{21A9}-\u{21AA}\u{231A}-\u{231B}\u{2328}\u{23CF}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{24C2}\u{25AA}-\u{25AB}\u{25B6}\u{25C0}\u{25FB}-\u{25FE}\u{2600}-\u{2604}\u{260E}\u{2611}\u{2614}-\u{2615}\u{2618}\u{261D}\u{2620}\u{2622}-\u{2623}\u{2626}\u{262A}\u{262E}-\u{262F}\u{2638}-\u{263A}\u{2640}\u{2642}\u{2648}-\u{2653}\u{2660}\u{2663}\u{2665}-\u{2666}\u{2668}\u{267B}\u{267E}-\u{267F}\u{2692}-\u{2697}\u{2699}\u{269B}-\u{269C}\u{26A0}-\u{26A1}\u{26A7}\u{26AA}-\u{26AB}\u{26B0}-\u{26B1}\u{26BD}-\u{26BE}\u{26C4}-\u{26C5}\u{26C8}\u{26CE}-\u{26CF}\u{26D1}\u{26D3}-\u{26D4}\u{26E9}-\u{26EA}\u{26F0}-\u{26F5}\u{26F7}-\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{270F}\u{2712}\u{2714}\u{2716}\u{271D}\u{2721}\u{2728}\u{2733}-\u{2734}\u{2744}\u{2747}\u{274C}\u{274E}\u{2753}-\u{2755}\u{2757}\u{2763}-\u{2764}\u{2795}-\u{2797}\u{27A1}\u{27B0}\u{27BF}\u{2934}-\u{2935}\u{2B05}-\u{2B07}\u{2B1B}-\u{2B1C}\u{2B50}\u{2B55}\u{3030}\u{303D}\u{3297}\u{3299}]/gu;
    const emojis = message.content.match(emojiRegex) || [];
    emojis.forEach(emoji => {
      emojiStats[emoji] = (emojiStats[emoji] || 0) + 1;
    });
    
    // Enhanced word analysis
    const words = message.content.toLowerCase()
      .replace(/[^\w\säöüß]/g, ' ') // Keep German characters
      .split(/\s+/)
      .filter(word => word.length > 2 && !isStopWord(word));
    
    words.forEach(word => {
      wordStats[word] = (wordStats[word] || 0) + 1;
    });
  }
  
  console.log('Message analysis complete:');
  console.log('- Total messages per person:', messagesByPerson);
  console.log('- Total unique emojis:', Object.keys(emojiStats).length);
  console.log('- Total unique words:', Object.keys(wordStats).length);
  
  // Generate insights with enhanced AI analysis
  const insights = await generateAdvancedInsights(
    cleanMessages, 
    messagesByPerson, 
    emojiStats, 
    wordStats, 
    responseDelays, 
    hourlyActivity, 
    monthlyActivity, 
    participants
  );
  
  return {
    totalMessages: cleanMessages.length,
    participants,
    messagesByPerson,
    emojiStats,
    wordStats,
    timeStats: {
      hourlyActivity,
      monthlyActivity,
      responseDelays
    },
    insights
  };
}

export async function mergeChatAnalyses(analyses: ChatStats[]): Promise<ChatStats> {
  console.log(`Merging ${analyses.length} chat analyses`);
  
  const merged: ChatStats = {
    totalMessages: 0,
    participants: [],
    messagesByPerson: {},
    emojiStats: {},
    wordStats: {},
    timeStats: {
      hourlyActivity: {},
      monthlyActivity: {},
      responseDelays: {}
    },
    insights: {
      roles: {},
      dynamics: [],
      topEmojis: [],
      topWords: [],
      analysis: {
        language: '',
        activityAnalysis: '',
        responseAnalysis: '',
        languageAnalysis: '',
        emojiAnalysis: '',
        timeAnalysis: '',
        dynamicsAnalysis: '',
        redFlags: [],
        standoutMoments: []
      }
    }
  };
  
  // Merge all data
  for (const analysis of analyses) {
    merged.totalMessages += analysis.totalMessages;
    
    // Merge participants
    analysis.participants.forEach(p => {
      if (!merged.participants.includes(p)) {
        merged.participants.push(p);
      }
    });
    
    // Merge message stats
    Object.entries(analysis.messagesByPerson).forEach(([person, count]) => {
      merged.messagesByPerson[person] = (merged.messagesByPerson[person] || 0) + count;
    });
    
    // Merge emoji stats
    Object.entries(analysis.emojiStats).forEach(([emoji, count]) => {
      merged.emojiStats[emoji] = (merged.emojiStats[emoji] || 0) + count;
    });
    
    // Merge word stats
    Object.entries(analysis.wordStats).forEach(([word, count]) => {
      merged.wordStats[word] = (merged.wordStats[word] || 0) + count;
    });
    
    // Merge time stats
    Object.entries(analysis.timeStats.hourlyActivity).forEach(([hour, count]) => {
      merged.timeStats.hourlyActivity[hour] = (merged.timeStats.hourlyActivity[hour] || 0) + count;
    });
    
    Object.entries(analysis.timeStats.monthlyActivity).forEach(([month, count]) => {
      merged.timeStats.monthlyActivity[month] = (merged.timeStats.monthlyActivity[month] || 0) + count;
    });
    
    Object.entries(analysis.timeStats.responseDelays).forEach(([person, delays]) => {
      if (!merged.timeStats.responseDelays[person]) {
        merged.timeStats.responseDelays[person] = [];
      }
      merged.timeStats.responseDelays[person].push(...delays);
    });
  }
  
  // Generate merged insights
  merged.insights = await generateAdvancedInsights(
    [], // We don't have combined messages, so pass empty array
    merged.messagesByPerson, 
    merged.emojiStats, 
    merged.wordStats, 
    merged.timeStats.responseDelays,
    merged.timeStats.hourlyActivity,
    merged.timeStats.monthlyActivity,
    merged.participants
  );
  
  // Add multi-file specific analysis
  merged.insights.analysis.activityAnalysis = `Combined analysis from ${analyses.length} chat exports reveals comprehensive communication patterns across multiple conversations. ${merged.insights.analysis.activityAnalysis}`;
  
  console.log('Merge complete:', {
    totalMessages: merged.totalMessages,
    participants: merged.participants.length,
    fileCount: analyses.length
  });
  
  return merged;
}

function detectLanguage(messages: Message[]): string {
  if (messages.length === 0) return 'English';
  
  const sampleTexts = messages.slice(0, 200).map(m => m.content.toLowerCase()).join(' ');
  
  // German indicators (more comprehensive)
  const germanWords = [
    'und', 'ich', 'ist', 'das', 'der', 'die', 'mit', 'auf', 'für', 'nicht', 'aber', 
    'habe', 'bin', 'sind', 'haben', 'wird', 'war', 'auch', 'nur', 'noch', 'schon', 
    'jetzt', 'dann', 'wenn', 'oder', 'bei', 'nach', 'über', 'so', 'hier', 'wie',
    'was', 'wir', 'sie', 'er', 'es', 'kann', 'muss', 'soll', 'will', 'würde',
    'könnte', 'sollte', 'müsste', 'hätte', 'wäre', 'dir', 'mir', 'uns', 'euch',
    'ihm', 'ihr', 'ihnen', 'mich', 'dich', 'sich', 'heute', 'morgen', 'gestern'
  ];
  
  const englishWords = [
    'the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'his', 'they', 
    'this', 'have', 'from', 'had', 'but', 'what', 'can', 'out', 'other', 'were', 
    'all', 'your', 'when', 'said', 'there', 'use', 'each', 'which', 'she', 'do',
    'how', 'their', 'if', 'will', 'about', 'who', 'get', 'has', 'him', 'been',
    'would', 'make', 'like', 'into', 'time', 'very', 'when', 'come', 'its', 'now',
    'think', 'see', 'know', 'just', 'first', 'also', 'after', 'back', 'work'
  ];
  
  // Count word occurrences
  const germanScore = germanWords.reduce((score, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = sampleTexts.match(regex);
    return score + (matches ? matches.length : 0);
  }, 0);
  
  const englishScore = englishWords.reduce((score, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = sampleTexts.match(regex);
    return score + (matches ? matches.length : 0);
  }, 0);
  
  console.log(`Language detection - German: ${germanScore}, English: ${englishScore}`);
  return germanScore > englishScore ? 'German' : 'English';
}

async function generateAdvancedInsights(
  messages: Message[],
  messagesByPerson: Record<string, number>,
  emojiStats: Record<string, number>,
  wordStats: Record<string, number>,
  responseDelays: Record<string, number[]>,
  hourlyActivity: Record<string, number>,
  monthlyActivity: Record<string, number>,
  participants: string[]
) {
  const roles: Record<string, string> = {};
  const dynamics: string[] = [];
  
  // Language detection
  const language = messages.length > 0 ? detectLanguage(messages) : 'English';
  const isGerman = language === 'German';
  
  console.log(`Detected language: ${language}`);
  
  // Sort participants by message count
  const totalMessages = Object.values(messagesByPerson).reduce((sum, count) => sum + count, 0);
  
  // Prepare data for AI analysis
  const analysisData = {
    totalMessages,
    participants: participants.length,
    messagesByPerson,
    topEmojis: Object.entries(emojiStats).sort(([,a], [,b]) => b - a).slice(0, 10),
    topWords: Object.entries(wordStats).sort(([,a], [,b]) => b - a).slice(0, 15),
    peakHour: Object.entries(hourlyActivity).sort(([,a], [,b]) => b - a)[0],
    peakMonth: Object.entries(monthlyActivity).sort(([,a], [,b]) => b - a)[0],
    avgResponseTimes: Object.entries(responseDelays).map(([person, delays]) => ({
      person,
      avgDelay: delays.length > 0 ? delays.reduce((sum, delay) => sum + delay, 0) / delays.length : 0
    })),
    sampleMessages: messages.slice(0, 50).map(m => `${m.sender}: ${m.content.substring(0, 100)}`),
    language,
    isGerman
  };
  
  let analysis;
  
  if (openai && process.env.OPENAI_API_KEY) {
    try {
      console.log('Using OpenAI for enhanced analysis...');
      analysis = await generateAIAnalysis(analysisData, isGerman);
    } catch (error) {
      console.error('Error with OpenAI analysis, falling back to basic analysis:', error);
      analysis = generateBasicAnalysis(analysisData, isGerman);
    }
  } else {
    console.log('No OpenAI API key provided, using basic analysis...');
    if (!process.env.OPENAI_API_KEY) {
      console.log('Tip: Add OPENAI_API_KEY environment variable for enhanced AI analysis');
    }
    analysis = generateBasicAnalysis(analysisData, isGerman);
  }
  
  // Generate sophisticated roles
  participants.forEach((participant, index) => {
    const messageCount = messagesByPerson[participant];
    const percentage = messageCount / totalMessages;
    const avgResponseTime = responseDelays[participant]?.length > 0 
      ? responseDelays[participant].reduce((sum, delay) => sum + delay, 0) / responseDelays[participant].length 
      : 0;
    
    // Emoji usage analysis
    const participantMessages = messages.filter(m => m.sender === participant);
    const participantEmojis = participantMessages.reduce((count, m) => {
      const emojis = m.content.match(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA70}-\u{1FAFF}]/gu) || [];
      return count + emojis.length;
    }, 0);
    const emojiRatio = participantEmojis / messageCount;
    
    // Question analysis
    const questionCount = participantMessages.filter(m => m.content.includes('?')).length;
    const questionRatio = questionCount / messageCount;
    
    // Length analysis
    const avgMessageLength = participantMessages.reduce((sum, m) => sum + m.content.length, 0) / participantMessages.length;
    
    // Assign sophisticated roles based on behavior patterns
    if (percentage > 0.5) {
      roles[participant] = isGerman ? "Chat-Dominator 👑" : "Chat Dominator 👑";
    } else if (percentage > 0.3) {
      roles[participant] = isGerman ? "Vielschreiber 💬" : "Heavy Texter 💬";
    } else if (avgResponseTime > 120) {
      roles[participant] = isGerman ? "Bedächtiger Denker 🤔" : "Thoughtful Responder 🤔";
    } else if (avgResponseTime < 5 && avgResponseTime > 0) {
      roles[participant] = isGerman ? "Schnell-Antworter ⚡" : "Speed Demon ⚡";
    } else if (emojiRatio > 0.4) {
      roles[participant] = isGerman ? "Emoji-Enthusiast 😍" : "Emoji Champion 😍";
    } else if (questionRatio > 0.15) {
      roles[participant] = isGerman ? "Neugieriger Fragesteller 🤨" : "Curious Questioner 🤨";
    } else if (avgMessageLength > 100) {
      roles[participant] = isGerman ? "Geschichtenerzähler 📖" : "Storyteller 📖";
    } else if (percentage < 0.1) {
      roles[participant] = isGerman ? "Stiller Beobachter 👻" : "Silent Observer 👻";
    } else {
      roles[participant] = isGerman ? "Ausgeglichener Chatter ✨" : "Balanced Chatter ✨";
    }
  });
  
  // Top emojis and words
  const topEmojis = Object.entries(emojiStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([emoji, count]) => ({ emoji, count }));
  
  const topWords = Object.entries(wordStats)
    .filter(([word, count]) => count > 1 && word.length > 2)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15)
    .map(([word, count]) => ({ word, count }));
  
  return {
    roles,
    dynamics,
    topEmojis,
    topWords,
    analysis
  };
}

async function generateAIAnalysis(data: any, isGerman: boolean): Promise<any> {
  const targetLanguage = isGerman ? 'German' : 'English';
  
  const prompt = `
Analyze this WhatsApp chat data and provide detailed insights in ${targetLanguage}. 
Create a comprehensive, engaging analysis that feels like a personalized chat report.
Return ONLY a valid JSON object with this exact structure:

{
  "language": "${data.language}",
  "activityAnalysis": "Detailed analysis of messaging activity patterns and participant behavior...",
  "responseAnalysis": "Analysis of response times, conversation flow, and communication rhythm...",  
  "languageAnalysis": "Analysis of communication style, tone, and linguistic patterns...",
  "emojiAnalysis": "Analysis of emoji usage patterns and emotional expression...",
  "timeAnalysis": "Analysis of activity timing, peak hours, and temporal patterns...",
  "dynamicsAnalysis": "Analysis of group dynamics, interaction patterns, and social roles...",
  "redFlags": ["potential concerns or unusual patterns if any"],
  "standoutMoments": ["notable patterns, interesting findings, or remarkable characteristics"]
}

Chat Statistics:
- Total messages: ${data.totalMessages}
- Participants: ${data.participants}
- Language detected: ${data.language}
- Top participants: ${Object.entries(data.messagesByPerson).slice(0, 3).map(([name, count]) => `${name}: ${count} messages`).join(', ')}
- Top emojis: ${data.topEmojis.slice(0, 5).map(([emoji, count]: [string, number]) => `${emoji}: ${count}`).join(', ')}
- Most used words: ${data.topWords.slice(0, 10).map(([word, count]: [string, number]) => `${word}: ${count}`).join(', ')}
- Peak activity hour: ${data.peakHour?.[0] || 'Unknown'}:00
- Peak activity month: ${data.peakMonth?.[0] || 'Unknown'}
- Response times: ${data.avgResponseTimes.map((item: any) => `${item.person}: ${item.avgDelay.toFixed(1)}min`).join(', ')}

Instructions for ${targetLanguage} analysis:
${isGerman ? `
- Verwende natürliches, lebendiges Deutsch
- Erstelle persönliche, unterhaltsame Einblicke 
- Fokussiere auf Persönlichkeitsmuster und Kommunikationsstile
- Verwende passende deutsche Begriffe und Redewendungen
- Mache es wie eine personalisierte Chat-Zusammenfassung
` : `
- Use natural, engaging English
- Create personal, entertaining insights
- Focus on personality patterns and communication styles  
- Make it feel like a personalized chat summary
- Use casual, friendly language that resonates with users
`}

Make each analysis section substantial (2-4 sentences), insightful, and entertaining. Focus on what makes this chat unique.
`;

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system", 
        content: `You are an expert WhatsApp chat analyst who creates fun, insightful reports about communication patterns. You understand both German and English communication styles. Respond ONLY with valid JSON - no additional text or formatting.`
      },
      { role: "user", content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 2500
  });

  const response = completion.choices[0]?.message?.content;
  if (!response) {
    throw new Error('No response from OpenAI');
  }
  
  try {
    // Clean up the response to ensure it's valid JSON
    const cleanedResponse = response.trim().replace(/```json\n?|\n?```/g, '');
    return JSON.parse(cleanedResponse);
  } catch (error) {
    console.error('Error parsing OpenAI response:', response);
    throw new Error('Invalid JSON response from OpenAI');
  }
}

function generateBasicAnalysis(data: any, isGerman: boolean): any {
  const topParticipant = Object.entries(data.messagesByPerson).sort(([,a], [,b]) => (b as number) - (a as number))[0];
  const topPercentage = Math.round(((topParticipant[1] as number) / data.totalMessages) * 100);
  
  if (isGerman) {
    return {
      language: data.language,
      activityAnalysis: `${topParticipant[0]} dominiert diese Unterhaltung mit ${topPercentage}% aller Nachrichten und zeigt eine sehr aktive Kommunikationshaltung. Die Gesprächsverteilung offenbart interessante Dynamiken zwischen den ${data.participants} Teilnehmern.`,
      responseAnalysis: "Die Antwortzeiten variieren deutlich zwischen den Gesprächsteilnehmern und spiegeln unterschiedliche Kommunikationsstile wider - von spontanen Schnell-Antwortern bis hin zu bedächtigen Denkern.",
      languageAnalysis: "Der Gesprächston ist überwiegend freundlich und natürlich, geprägt von authentischer Alltagssprache und persönlichen Ausdrücken, die eine vertraute Atmosphäre schaffen.",
      emojiAnalysis: "Emojis werden gezielt eingesetzt, um Emotionen zu verstärken und der textbasierten Kommunikation mehr Persönlichkeit zu verleihen. Die Auswahl spiegelt die individuellen Ausdrucksstile wider.",
      timeAnalysis: `Die aktivste Zeit liegt um ${data.peakHour?.[0] || '20'}:00 Uhr, was typische deutsche Kommunikationsmuster widerspiegelt und auf gemeinsame Tagesrhythmen hinweist.`,
      dynamicsAnalysis: "Die Gruppendynamik zeigt eine natürliche Balance zwischen dominanten und zurückhaltenden Persönlichkeiten, wobei jeder Teilnehmer seine eigene kommunikative Nische gefunden hat.",
      redFlags: [],
      standoutMoments: ["Besonders lebendige Gesprächsphasen mit hoher Aktivität", "Interessante Emoji-Verwendungsmuster zeigen Persönlichkeiten", "Regelmäßige Kommunikationsrhythmen sprechen für starke Verbindung"]
    };
  } else {
    return {
      language: data.language,
      activityAnalysis: `${topParticipant[0]} leads this conversation with ${topPercentage}% of all messages, showing a highly engaged communication style. The message distribution reveals fascinating dynamics between the ${data.participants} participants.`,
      responseAnalysis: "Response times vary significantly between participants, revealing different communication styles - from rapid-fire responders to thoughtful, measured contributors who take time to craft their messages.",
      languageAnalysis: "The conversation tone is predominantly friendly and natural, characterized by authentic everyday language and personal expressions that create an intimate, comfortable atmosphere.",
      emojiAnalysis: "Emojis are strategically used to enhance emotions and add personality to text-based communication. The selection patterns reveal individual expression styles and emotional preferences.",
      timeAnalysis: `Peak activity occurs around ${data.peakHour?.[0] || '20'}:00, reflecting typical communication patterns and suggesting shared daily rhythms among participants.`,
      dynamicsAnalysis: "Group dynamics show a natural balance between dominant and reserved personalities, with each participant finding their unique communicative niche within the conversation flow.",
      redFlags: [],
      standoutMoments: ["Particularly lively conversation phases with high engagement", "Interesting emoji usage patterns reveal personalities", "Consistent communication rhythms suggest strong connection"]
    };
  }
}

function parseDateTime(dateStr: string, timeStr: string, ampm: string = ''): Date | null {
  try {
    let parsedDate: Date | null = null;
    
    // Handle different date formats
    if (dateStr.includes('/')) {
      // MM/DD/YYYY or DD/MM/YYYY format
      const [part1, part2, part3] = dateStr.split('/');
      const year = part3.length === 2 ? `20${part3}` : part3;
      
      // Determine if it's DD/MM or MM/DD based on values
      let day, month;
      if (parseInt(part1) > 12) {
        // Must be DD/MM
        day = part1;
        month = part2;
      } else if (parseInt(part2) > 12) {
        // Must be MM/DD  
        month = part1;
        day = part2;
      } else {
        // Could be either, default to DD/MM (European format more common in WhatsApp)
        day = part1;
        month = part2;
      }
      
      parsedDate = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
    } else if (dateStr.includes('.')) {
      // DD.MM.YYYY format (German)
      const [day, month, year] = dateStr.split('.');
      const fullYear = year.length === 2 ? `20${year}` : year;
      parsedDate = new Date(`${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
    } else if (dateStr.includes('-')) {
      // DD-MM-YYYY or YYYY-MM-DD format
      const parts = dateStr.split('-');
      if (parts[0].length === 4) {
        // YYYY-MM-DD format
        parsedDate = new Date(dateStr);
      } else {
        // DD-MM-YYYY format
        const [day, month, year] = parts;
        const fullYear = year.length === 2 ? `20${year}` : year;
        parsedDate = new Date(`${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
      }
    }
    
    if (!parsedDate || isNaN(parsedDate.getTime())) {
      return null;
    }
    
    // Parse time
    let [hours, minutes, seconds = '0'] = timeStr.split(':');
    let hourNum = parseInt(hours);
    
    // Handle AM/PM
    if (ampm.toLowerCase() === 'pm' && hourNum !== 12) {
      hourNum += 12;
    } else if (ampm.toLowerCase() === 'am' && hourNum === 12) {
      hourNum = 0;
    }
    
    parsedDate.setHours(hourNum, parseInt(minutes), parseInt(seconds || '0'));
    
    return parsedDate;
  } catch (error) {
    return null;
  }
}

function isStopWord(word: string): boolean {
  const englishStopWords = [
    'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'this', 'that', 'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
    'can', 'may', 'might', 'must', 'shall', 'not', 'no', 'yes', 'all', 'any',
    'some', 'few', 'more', 'most', 'other', 'another', 'such', 'what', 'which',
    'who', 'when', 'where', 'why', 'how', 'get', 'got', 'see', 'saw', 'come',
    'came', 'take', 'took', 'give', 'gave', 'make', 'made', 'know', 'knew',
    'im', 'ill', 'dont', 'cant', 'wont', 'isnt', 'arent', 'wasnt', 'werent'
  ];
  
  const germanStopWords = [
    'der', 'die', 'das', 'und', 'ich', 'ist', 'mit', 'auf', 'für', 'von', 'zu', 'im', 'am',
    'ein', 'eine', 'einen', 'einer', 'einem', 'eines', 'aber', 'oder', 'wenn', 'dann',
    'auch', 'nur', 'noch', 'schon', 'jetzt', 'hier', 'dort', 'war', 'sind', 'haben',
    'hatte', 'wird', 'wurde', 'werden', 'kann', 'könnte', 'soll', 'sollte', 'muss',
    'nicht', 'nein', 'ja', 'alle', 'alles', 'viele', 'mehr', 'wenig', 'andere',
    'was', 'wer', 'wie', 'wo', 'wann', 'warum', 'welche', 'welcher', 'welches',
    'bei', 'nach', 'über', 'unter', 'vor', 'hinter', 'neben', 'zwischen',
    'bin', 'bist', 'hast', 'hat', 'habt', 'wirst', 'wird', 'werdet',
    'mir', 'dir', 'ihm', 'ihr', 'uns', 'euch', 'ihnen', 'mich', 'dich', 'sich'
  ];
  
  return englishStopWords.includes(word.toLowerCase()) || germanStopWords.includes(word.toLowerCase());
}
