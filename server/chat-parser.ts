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

export function parseWhatsAppChat(chatText: string): ChatStats {
  console.log('Starting chat parsing...');
  console.log('Chat text preview:', chatText.substring(0, 500));
  
  const lines = chatText.split('\n').filter(line => line.trim().length > 0);
  console.log('Total lines to process:', lines.length);
  
  const messages: Message[] = [];
  
  // Multiple regex patterns to handle different WhatsApp export formats
  const messagePatterns = [
    // Format: DD/MM/YYYY, HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+):\s*(.*)$/,
    
    // Format: DD/MM/YYYY, HH:MM AM/PM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*([AP]M)\s*-\s*([^:]+):\s*(.*)$/,
    
    // Format: MM/DD/YYYY, HH:MM - Name: Message (US format)
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+):\s*(.*)$/,
    
    // Format: [DD/MM/YYYY, HH:MM:SS] Name: Message
    /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}:\d{2})\]\s*([^:]+):\s*(.*)$/,
    
    // Format: DD.MM.YY, HH:MM - Name: Message (German format)
    /^(\d{1,2}\.\d{1,2}\.\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+):\s*(.*)$/,
    
    // Format: DD-MM-YYYY HH:MM - Name: Message
    /^(\d{1,2}-\d{1,2}-\d{2,4})\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+):\s*(.*)$/,
    
    // Format: YYYY-MM-DD HH:MM:SS - Name: Message
    /^(\d{4}-\d{1,2}-\d{1,2})\s+(\d{1,2}:\d{2}:\d{2})\s*-\s*([^:]+):\s*(.*)$/
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let matchFound = false;
    
    for (const pattern of messagePatterns) {
      const match = line.match(pattern);
      if (match) {
        try {
          let date, time, sender, content, ampm = '';
          
          if (match.length === 5 && pattern.toString().includes('[AP]M')) {
            // Pattern with AM/PM
            [, date, time, ampm, sender, content] = match;
          } else if (match.length === 5) {
            // Standard pattern without AM/PM
            [, date, time, sender, content] = match;
          } else if (match.length === 6) {
            // Pattern with AM/PM as separate group
            [, date, time, ampm, sender, content] = match;
          } else {
            continue;
          }
          
          const timestamp = parseDateTime(date, time, ampm);
          
          if (timestamp && !isNaN(timestamp.getTime())) {
            messages.push({
              timestamp,
              sender: sender.trim(),
              content: content.trim()
            });
            matchFound = true;
            break;
          }
        } catch (error) {
          console.log(`Error parsing line ${i + 1}: ${line}`, error);
          continue;
        }
      }
    }
    
    if (!matchFound && i < 10) {
      console.log(`No match for line ${i + 1}: ${line}`);
    }
  }
  
  console.log(`Parsed ${messages.length} messages from ${lines.length} lines`);
  
  if (messages.length === 0) {
    console.log('Sample lines for debugging:');
    lines.slice(0, 10).forEach((line, index) => {
      console.log(`Line ${index + 1}: ${line}`);
    });
    throw new Error('No valid messages found in the chat file. Please ensure this is a WhatsApp chat export file.');
  }
  
  // Analyze messages
  const participants = [...new Set(messages.map(m => m.sender))];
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
  messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    messagesByPerson[message.sender]++;
    
    // Calculate response delays
    if (i > 0) {
      const prevMessage = messages[i - 1];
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
    
    // Emoji analysis
    const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA70}-\u{1FAFF}]/gu;
    const emojis = message.content.match(emojiRegex) || [];
    emojis.forEach(emoji => {
      emojiStats[emoji] = (emojiStats[emoji] || 0) + 1;
    });
    
    // Word analysis - filter out common stop words and system messages
    const systemMessages = ['message deleted', 'messages and calls are end-to-end encrypted', 'you deleted this message', 'nachricht gelöscht', 'nachrichten und anrufe sind mit einer', 'diese nachricht wurde gelöscht'];
    const isSystemMessage = systemMessages.some(sys => message.content.toLowerCase().includes(sys));
    
    if (!isSystemMessage) {
      const words = message.content.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !isStopWord(word));
      
      words.forEach(word => {
        wordStats[word] = (wordStats[word] || 0) + 1;
      });
    }
  }
  
  // Generate insights with AI analysis
  const insights = generateAdvancedInsights(
    messages, 
    messagesByPerson, 
    emojiStats, 
    wordStats, 
    responseDelays, 
    hourlyActivity, 
    monthlyActivity, 
    participants
  );
  
  console.log('Analysis complete:', {
    totalMessages: messages.length,
    participants: participants.length,
    topEmojis: Object.keys(emojiStats).length,
    topWords: Object.keys(wordStats).length
  });
  
  return {
    totalMessages: messages.length,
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

export function mergeChatAnalyses(analyses: ChatStats[]): ChatStats {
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
  
  let allMessages: Message[] = [];
  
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
  merged.insights = generateAdvancedInsights(
    allMessages,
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
  const sampleTexts = messages.slice(0, 100).map(m => m.content.toLowerCase()).join(' ');
  
  // German indicators
  const germanWords = ['und', 'ich', 'ist', 'das', 'der', 'die', 'mit', 'auf', 'für', 'nicht', 'aber', 'habe', 'bin', 'sind', 'haben', 'wird', 'war', 'auch', 'nur', 'noch', 'schon', 'jetzt', 'dann', 'wenn', 'oder'];
  const englishWords = ['the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'his', 'they', 'this', 'have', 'from', 'had', 'but', 'what', 'can', 'out', 'other', 'were', 'all', 'your', 'when', 'said', 'there', 'use'];
  
  const germanScore = germanWords.reduce((score, word) => score + (sampleTexts.split(word).length - 1), 0);
  const englishScore = englishWords.reduce((score, word) => score + (sampleTexts.split(word).length - 1), 0);
  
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
  
  // Sort participants by message count
  const sortedParticipants = participants.sort((a, b) => messagesByPerson[b] - messagesByPerson[a]);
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
    language
  };
  
  let analysis;
  
  if (openai) {
    try {
      console.log('Using OpenAI for analysis...');
      analysis = await generateAIAnalysis(analysisData, isGerman);
    } catch (error) {
      console.error('Error with OpenAI analysis, falling back to basic analysis:', error);
      analysis = generateBasicAnalysis(analysisData, isGerman);
    }
  } else {
    console.log('No OpenAI API key, using basic analysis...');
    analysis = generateBasicAnalysis(analysisData, isGerman);
  }
  
  // Generate roles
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
    
    // Assign sophisticated roles
    if (index === 0 && percentage > 0.6) {
      roles[participant] = isGerman ? "Gesprächs-Dominator 👑" : "Chat Dominator 👑";
    } else if (percentage > 0.4) {
      roles[participant] = isGerman ? "Vielschreiber 💬" : "Heavy Texter 💬";
    } else if (avgResponseTime > 60) {
      roles[participant] = isGerman ? "Bedächtiger Antworter ⏰" : "Thoughtful Responder ⏰";
    } else if (avgResponseTime < 2 && avgResponseTime > 0) {
      roles[participant] = isGerman ? "Schnell-Antworter ⚡" : "Speed Responder ⚡";
    } else if (emojiRatio > 0.3) {
      roles[participant] = isGerman ? "Emoji-Enthusiast 😍" : "Emoji Enthusiast 😍";
    } else if (questionRatio > 0.2) {
      roles[participant] = isGerman ? "Fragesteller 🤔" : "Question Master 🤔";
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
    .filter(([word, count]) => count > 2 && word.length > 3)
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
  const prompt = `
Analyze this WhatsApp chat data and provide insights in ${isGerman ? 'German' : 'English'}. Return a JSON object with the following structure:

{
  "language": "${data.language}",
  "activityAnalysis": "Analysis of message activity patterns...",
  "responseAnalysis": "Analysis of response patterns...",  
  "languageAnalysis": "Analysis of language and tone...",
  "emojiAnalysis": "Analysis of emoji usage...",
  "timeAnalysis": "Analysis of timing patterns...",
  "dynamicsAnalysis": "Analysis of group dynamics...",
  "redFlags": ["list", "of", "potential", "concerns"],
  "standoutMoments": ["notable", "moments", "or", "patterns"]
}

Chat Data:
- Total messages: ${data.totalMessages}
- Participants: ${data.participants}
- Top participants: ${Object.entries(data.messagesByPerson).slice(0, 3).map(([name, count]) => `${name}: ${count} messages`).join(', ')}
- Top emojis: ${data.topEmojis.slice(0, 5).map(([emoji, count]: [string, number]) => `${emoji}: ${count}`).join(', ')}
- Top words: ${data.topWords.slice(0, 10).map(([word, count]: [string, number]) => `${word}: ${count}`).join(', ')}
- Peak activity hour: ${data.peakHour?.[0] || 'Unknown'}:00
- Peak activity month: ${data.peakMonth?.[0] || 'Unknown'}
- Average response times: ${data.avgResponseTimes.map((item: any) => `${item.person}: ${item.avgDelay.toFixed(1)}min`).join(', ')}
- Sample messages: ${data.sampleMessages.slice(0, 10).join(' | ')}

Provide detailed, engaging analysis that feels like a Spotify Wrapped for chat conversations. Focus on personality insights, communication patterns, and fun observations. Make it personal and entertaining while being accurate.
`;

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system", 
        content: "You are an expert chat analyst who creates fun, insightful, and engaging analysis of WhatsApp conversations. Respond only with valid JSON."
      },
      { role: "user", content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 2000
  });

  const response = completion.choices[0]?.message?.content;
  if (!response) {
    throw new Error('No response from OpenAI');
  }
  
  try {
    return JSON.parse(response);
  } catch (error) {
    console.error('Error parsing OpenAI response:', response);
    throw new Error('Invalid JSON response from OpenAI');
  }
}

function generateBasicAnalysis(data: any, isGerman: boolean): any {
  const topParticipant = Object.entries(data.messagesByPerson).sort(([,a], [,b]) => (b as number) - (a as number))[0];
  const topPercentage = Math.round(((topParticipant[1] as number) / data.totalMessages) * 100);
  
  return {
    language: data.language,
    activityAnalysis: isGerman 
      ? `${topParticipant[0]} dominiert die Unterhaltung mit ${topPercentage}% aller Nachrichten. Die Gesprächsaktivität zeigt interessante Muster in der Gruppendynamik.`
      : `${topParticipant[0]} dominates the conversation with ${topPercentage}% of all messages. The chat activity shows interesting patterns in group dynamics.`,
    responseAnalysis: isGerman
      ? "Die Antwortzeiten variieren stark zwischen den Teilnehmern und zeigen unterschiedliche Kommunikationsstile auf."
      : "Response times vary significantly between participants, revealing different communication styles.",
    languageAnalysis: isGerman
      ? "Der Tonfall ist größtenteils freundlich und entspannt, mit gelegentlichen emotionalen Höhepunkten."
      : "The tone is mostly friendly and relaxed, with occasional emotional peaks.",
    emojiAnalysis: isGerman
      ? "Emojis werden aktiv zur emotionalen Unterstützung der Nachrichten eingesetzt."
      : "Emojis are actively used to provide emotional support to messages.",
    timeAnalysis: isGerman
      ? `Die aktivste Zeit ist um ${data.peakHour?.[0] || '20'}:00 Uhr, was typische Kommunikationsmuster widerspiegelt.`
      : `Peak activity is around ${data.peakHour?.[0] || '20'}:00, reflecting typical communication patterns.`,
    dynamicsAnalysis: isGerman
      ? "Die Gruppendynamik zeigt eine ausgewogene Mischung aus aktiven und zurückhaltenden Teilnehmern."
      : "Group dynamics show a balanced mix of active and reserved participants.",
    redFlags: [],
    standoutMoments: isGerman
      ? ["Besonders aktive Gesprächsphasen", "Interessante Emoji-Trends"]
      : ["Particularly active conversation phases", "Interesting emoji trends"]
  };
}

function parseDateTime(dateStr: string, timeStr: string, ampm: string = ''): Date | null {
  try {
    let parsedDate: Date | null = null;
    
    // Handle different date formats
    if (dateStr.includes('/')) {
      // MM/DD/YYYY or DD/MM/YYYY format
      const [part1, part2, part3] = dateStr.split('/');
      const year = part3.length === 2 ? `20${part3}` : part3;
      
      // Try both DD/MM/YYYY and MM/DD/YYYY
      const date1 = new Date(`${year}-${part2.padStart(2, '0')}-${part1.padStart(2, '0')}`);
      const date2 = new Date(`${year}-${part1.padStart(2, '0')}-${part2.padStart(2, '0')}`);
      
      // Use the date that makes more sense (day <= 12 could be either format)
      if (!isNaN(date1.getTime()) && (parseInt(part1) <= 12 || parseInt(part2) > 12)) {
        parsedDate = date1;
      } else if (!isNaN(date2.getTime())) {
        parsedDate = date2;
      } else {
        parsedDate = date1; // Default to first format
      }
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
    
    parsedDate.setHours(hourNum, parseInt(minutes), parseInt(seconds));
    
    return parsedDate;
  } catch (error) {
    console.log('Error parsing date/time:', { dateStr, timeStr, ampm }, error);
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
    'came', 'take', 'took', 'give', 'gave', 'make', 'made', 'know', 'knew'
  ];
  
  const germanStopWords = [
    'der', 'die', 'das', 'und', 'ich', 'ist', 'mit', 'auf', 'für', 'von', 'zu', 'im', 'am',
    'ein', 'eine', 'einen', 'einer', 'einem', 'eines', 'aber', 'oder', 'wenn', 'dann',
    'auch', 'nur', 'noch', 'schon', 'jetzt', 'hier', 'dort', 'war', 'sind', 'haben',
    'hatte', 'wird', 'wurde', 'werden', 'kann', 'könnte', 'soll', 'sollte', 'muss',
    'nicht', 'nein', 'ja', 'alle', 'alles', 'viele', 'mehr', 'wenig', 'andere',
    'was', 'wer', 'wie', 'wo', 'wann', 'warum', 'welche', 'welcher', 'welches'
  ];
  
  return englishStopWords.includes(word.toLowerCase()) || germanStopWords.includes(word.toLowerCase());
}
