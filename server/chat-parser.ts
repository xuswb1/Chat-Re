import OpenAI from 'openai';

interface Message {
  timestamp: Date;
  sender: string;
  content: string;
}

interface MediaStats {
  images: number;
  audio: number;
  videos: number;
  documents: number;
  stickers: number;
  gifs: number;
  locations: number;
  contacts: number;
  other: number;
}

interface ChatStats {
  totalMessages: number;
  participants: string[];
  messagesByPerson: Record<string, number>;
  emojiStats: Record<string, number>;
  wordStats: Record<string, number>;
  mediaStats: MediaStats;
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
      mediaAnalysis: string;
      redFlags: string[];
      standoutMoments: string[];
      rankings: {
        topWords: Array<{ word: string; count: number }>;
        topEmojis: Array<{ emoji: string; count: number }>;
        responseStats: Record<string, { avgTime: number; type: string }>;
        activityPeaks: Array<{ time: string; count: number }>;
      };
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
  const mediaStats: MediaStats = {
    images: 0,
    audio: 0,
    videos: 0,
    documents: 0,
    stickers: 0,
    gifs: 0,
    locations: 0,
    contacts: 0,
    other: 0
  };
  
  // Enhanced regex patterns to handle different WhatsApp export formats
  const messagePatterns = [
    // Standard format: DD/MM/YYYY, HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Format with AM/PM: DD/MM/YYYY, HH:MM AM/PM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*([AP]M)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Bracketed iOS format: [DD/MM/YYYY, HH:MM:SS AM/PM] Name: Message
    /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s*(\d{1,2}:\d{2}:\d{2})\s*([AP]M)?\]\s*([^:]+?):\s*(.+)$/,
    
    // German format: DD.MM.YY, HH:MM - Name: Message
    /^(\d{1,2}\.\d{1,2}\.\d{2,4}),?\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // Dash format: DD-MM-YYYY HH:MM - Name: Message
    /^(\d{1,2}-\d{1,2}-\d{2,4})\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/,
    
    // ISO format: YYYY-MM-DD HH:MM:SS - Name: Message
    /^(\d{4}-\d{1,2}-\d{1,2})\s+(\d{1,2}:\d{2}:\d{2})\s*-\s*([^:]+?):\s*(.+)$/,
    
    // WhatsApp Business format: DD/MM/YYYY at HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4})\s+at\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.+)$/
  ];
  
  // Comprehensive multilingual media detection patterns
  const mediaPatterns = {
    // English patterns
    '<media omitted>': 'other',
    'image omitted': 'images',
    'video omitted': 'videos',
    'audio omitted': 'audio',
    'document omitted': 'documents',
    'sticker omitted': 'stickers',
    'gif omitted': 'gifs',
    'location omitted': 'locations',
    'contact omitted': 'contacts',
    'voice message omitted': 'audio',
    'photo omitted': 'images',
    'attachment omitted': 'other',
    'file omitted': 'documents',
    'picture omitted': 'images',
    
    // German patterns
    'bild weggelassen': 'images',
    'video weggelassen': 'videos',
    'audio weggelassen': 'audio',
    'dokument weggelassen': 'documents',
    'sticker weggelassen': 'stickers',
    'gif weggelassen': 'gifs',
    'standort weggelassen': 'locations',
    'kontakt weggelassen': 'contacts',
    'foto weggelassen': 'images',
    'audiodatei weggelassen': 'audio',
    'sprachnachricht weggelassen': 'audio',
    'anhang weggelassen': 'other',
    'medien weggelassen': 'other',
    'datei weggelassen': 'documents',
    
    // Spanish patterns
    'archivo multimedia omitido': 'other',
    'foto omitida': 'images',
    'video omitido': 'videos',
    'audio omitido': 'audio',
    'documento omitido': 'documents',
    'sticker omitido': 'stickers',
    'gif omitido': 'gifs',
    'ubicación omitida': 'locations',
    'contacto omitido': 'contacts',
    'mensaje de voz omitido': 'audio',
    'imagen omitida': 'images',
    'archivo omitido': 'documents',
    
    // Portuguese patterns
    'mídia omitida': 'other',
    'foto omitida': 'images',
    'vídeo omitido': 'videos',
    'áudio omitido': 'audio',
    'documento omitido': 'documents',
    'figurinha omitida': 'stickers',
    'gif omitido': 'gifs',
    'localização omitida': 'locations',
    'contato omitido': 'contacts',
    'mensagem de voz omitida': 'audio',
    'imagem omitida': 'images',
    
    // French patterns
    'média omis': 'other',
    'média omise': 'other',
    'photo omise': 'images',
    'vidéo omise': 'videos',
    'audio omis': 'audio',
    'document omis': 'documents',
    'autocollant omis': 'stickers',
    'gif omis': 'gifs',
    'position omise': 'locations',
    'contact omis': 'contacts',
    'message vocal omis': 'audio',
    'image omise': 'images',
    
    // Italian patterns
    'media omessi': 'other',
    'foto omessa': 'images',
    'video omesso': 'videos',
    'audio omesso': 'audio',
    'documento omesso': 'documents',
    'sticker omesso': 'stickers',
    'gif omessa': 'gifs',
    'posizione omessa': 'locations',
    'contatto omesso': 'contacts',
    'messaggio vocale omesso': 'audio',
    'immagine omessa': 'images',
    
    // Dutch patterns
    'media weggelaten': 'other',
    'foto weggelaten': 'images',
    'video weggelaten': 'videos',
    'audio weggelaten': 'audio',
    'document weggelaten': 'documents',
    'sticker weggelaten': 'stickers',
    'gif weggelaten': 'gifs',
    'locatie weggelaten': 'locations',
    'contact weggelaten': 'contacts',
    'spraakbericht weggelaten': 'audio',
    'afbeelding weggelaten': 'images',
    
    // Turkish patterns
    'medya atlandı': 'other',
    'medya çıkarıldı': 'other',
    'fotoğraf atlandı': 'images',
    'video atlandı': 'videos',
    'ses atlandı': 'audio',
    'belge atlandı': 'documents',
    'çıkartma atlandı': 'stickers',
    'gif atlandı': 'gifs',
    'konum atlandı': 'locations',
    'kişi atlandı': 'contacts',
    'sesli mesaj atlandı': 'audio',
    'resim atlandı': 'images',
    
    // Polish patterns
    'multimedia pominięte': 'other',
    'zdjęcie pominięte': 'images',
    'wideo pominięte': 'videos',
    'audio pominięte': 'audio',
    'dokument pominięty': 'documents',
    'naklejka pominięta': 'stickers',
    'gif pominięty': 'gifs',
    'lokalizacja pominięta': 'locations',
    'kontakt pominięty': 'contacts',
    'wiadomość głosowa pominięta': 'audio',
    'obraz pominięty': 'images'
  };

  // Enhanced system message detection patterns (multilingual)
  const systemMessagePatterns = [
    // English system messages
    /messages? (and calls )?are end-to-end encrypted/i,
    /(you )?deleted this message/i,
    /this message was deleted/i,
    /security code changed/i,
    /missed (voice|video) call/i,
    /created group/i,
    /changed the (subject|group name)/i,
    /\b(left|added|removed)\b.*group/i,
    /waiting for this message/i,
    /changed this group'?s? (icon|picture)/i,
    /changed (group )?description/i,
    /you'?re now an admin/i,
    /now an admin/i,
    /group invite/i,
    /backup completed/i,
    /started a call/i,
    /call ended/i,
    /call declined/i,
    /joined using this group'?s? invite link/i,
    /(you )?created this group/i,
    
    // German system messages
    /nachrichten( und anrufe)? sind mit einer ende-zu-ende-verschlüsselung geschützt/i,
    /(diese )?nachricht (wurde )?gelöscht/i,
    /sicherheitsnummer hat sich geändert/i,
    /verpasster (sprach|video)anruf/i,
    /gruppe erstellt/i,
    /hat den betreff geändert/i,
    /hat (die )?gruppe verlassen/i,
    /wurde (zur gruppe )?hinzugefügt/i,
    /wurde (aus der gruppe )?entfernt/i,
    /warten auf diese nachricht/i,
    /hat das gruppenbild geändert/i,
    /gruppenbeschreibung geändert/i,
    /du bist jetzt administrator/i,
    /ist jetzt administrator/i,
    /gruppeneinladung/i,
    /backup abgeschlossen/i,
    /anruf gestartet/i,
    /anruf beendet/i,
    /anruf abgelehnt/i,
    /ist über gruppeneinladungslink beigetreten/i,
    /(du hast )?diese gruppe erstellt/i,
    
    // Spanish system messages
    /los mensajes( y las llamadas)? están cifrados de extremo a extremo/i,
    /(este )?mensaje (fue )?eliminado/i,
    /código de seguridad cambió/i,
    /llamada (de voz|de video) perdida/i,
    /grupo creado/i,
    /cambió el asunto/i,
    /(abandonó|se unió al|fue agregado al|fue eliminado del) grupo/i,
    /esperando este mensaje/i,
    /cambió la foto del grupo/i,
    /ahora eres administrador/i,
    /invitación al grupo/i,
    /copia de seguridad completada/i,
    
    // Portuguese system messages
    /mensagens( e chamadas)? são criptografadas de ponta a ponta/i,
    /(esta )?mensagem (foi )?apagada/i,
    /código de segurança mudou/i,
    /chamada (de voz|de vídeo) perdida/i,
    /grupo criado/i,
    /mudou o assunto/i,
    /(saiu do|entrou no|foi adicionado ao|foi removido do) grupo/i,
    /aguardando esta mensagem/i,
    /mudou a foto do grupo/i,
    /agora é administrador/i,
    /convite do grupo/i,
    /backup concluído/i,
    
    // French system messages
    /les messages( et les appels)? sont chiffrés de bout en bout/i,
    /ce message a été supprimé/i,
    /code de sécurité modifié/i,
    /appel (vocal|vidéo) manqué/i,
    /groupe créé/i,
    /a modifié le sujet/i,
    /a (quitté|rejoint|été ajouté au|été retiré du) groupe/i,
    /en attente de ce message/i,
    /a modifié la photo du groupe/i,
    /vous êtes maintenant administrateur/i,
    /invitation au groupe/i,
    /sauvegarde terminée/i,
    
    // Italian system messages
    /i messaggi( e le chiamate)? sono crittografati end-to-end/i,
    /(questo )?messaggio (è stato )?eliminato/i,
    /codice di sicurezza cambiato/i,
    /chiamata (vocale|video) persa/i,
    /gruppo creato/i,
    /ha cambiato l'oggetto/i,
    /ha (lasciato|è entrato nel|è stato aggiunto al|è stato rimosso dal) gruppo/i,
    /in attesa di questo messaggio/i,
    /ha cambiato la foto del gruppo/i,
    /ora sei amministratore/i,
    /invito al gruppo/i,
    /backup completato/i,
    
    // Exact media placeholder patterns
    new RegExp(`^(${Object.keys(mediaPatterns).join('|').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})$`, 'i')
  ];
  
  let parsedLines = 0;
  let currentMessage: Message | null = null;
  let systemMessagesFiltered = 0;
  let mediaMessagesFiltered = 0;
  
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
          if (pattern.toString().includes('\\[')) {
            // Bracketed format [date, time AM/PM] name: content
            if (match.length === 6) {
              [, date, time, ampm, sender, content] = match;
            } else if (match.length === 5) {
              [, date, time, sender, content] = match;
            }
          } else if (pattern.toString().includes('[AP]M')) {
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
            const trimmedContent = content.trim().toLowerCase();
            
            // Check if this is a media placeholder message first
            let isMediaMessage = false;
            for (const [pattern, mediaType] of Object.entries(mediaPatterns)) {
              if (trimmedContent === pattern.toLowerCase()) {
                mediaStats[mediaType as keyof MediaStats]++;
                mediaMessagesFiltered++;
                isMediaMessage = true;
                matchFound = true;
                break;
              }
            }
            
            if (isMediaMessage) {
              break; // Skip this message, don't add to messages array
            }
            
            // Check if this is a system message
            const isSystemMessage = systemMessagePatterns.some(pattern => 
              pattern.test(content)
            );
            
            if (isSystemMessage) {
              systemMessagesFiltered++;
              matchFound = true;
              break; // Skip this message, don't add to messages array
            }
            
            // Save any previous multi-line message
            if (currentMessage) {
              messages.push(currentMessage);
            }
            
            // Create new message (only for real user messages)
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
  
  console.log(`Successfully parsed ${messages.length} user messages from ${parsedLines} matched lines out of ${lines.length} total lines`);
  console.log(`Filtered out ${systemMessagesFiltered} system messages and ${mediaMessagesFiltered} media placeholders`);
  console.log('Media statistics:', mediaStats);
  
  if (messages.length === 0) {
    console.log('No messages found. Sample lines for debugging:');
    lines.slice(0, 20).forEach((line, index) => {
      console.log(`Line ${index + 1}: "${line}"`);
    });
    throw new Error('No valid messages found in the chat file. Please ensure this is a WhatsApp chat export file with the correct format.');
  }
  
  // Remove duplicates and filter remaining problematic messages
  const cleanMessages = messages.filter((message, index, array) => {
    // Additional cleanup for very short messages (likely system notifications)
    if (message.content.length < 2) return false;
    
    // Check for near-duplicates (same sender, similar timestamp, same content)
    const isDuplicate = array.slice(0, index).some(prevMessage => 
      prevMessage.sender === message.sender &&
      prevMessage.content === message.content &&
      Math.abs(prevMessage.timestamp.getTime() - message.timestamp.getTime()) < 5000 // 5 seconds
    );
    
    return !isDuplicate;
  });
  
  console.log(`After final cleaning: ${cleanMessages.length} valid messages (removed ${messages.length - cleanMessages.length} duplicates/short messages)`);
  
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
      .replace(/[^\w\säöüßñáéíóúàèìòùâêîôûäëïöüç]/g, ' ') // Keep various language characters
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
    participants,
    mediaStats
  );
  
  return {
    totalMessages: cleanMessages.length,
    participants,
    messagesByPerson,
    emojiStats,
    wordStats,
    mediaStats,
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
    mediaStats: {
      images: 0,
      audio: 0,
      videos: 0,
      documents: 0,
      stickers: 0,
      gifs: 0,
      locations: 0,
      contacts: 0,
      other: 0
    },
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
        mediaAnalysis: '',
        redFlags: [],
        standoutMoments: [],
        rankings: {
          topWords: [],
          topEmojis: [],
          responseStats: {},
          activityPeaks: []
        }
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
    
    // Merge media stats
    Object.entries(analysis.mediaStats).forEach(([mediaType, count]) => {
      merged.mediaStats[mediaType as keyof MediaStats] += count;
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
    merged.participants,
    merged.mediaStats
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
  participants: string[],
  mediaStats: MediaStats
) {
  const roles: Record<string, string> = {};
  const dynamics: string[] = [];
  
  // Language detection
  const language = messages.length > 0 ? detectLanguage(messages) : 'English';
  const isGerman = language === 'German';
  
  console.log(`Detected language: ${language}`);
  
  // Sort participants by message count
  const totalMessages = Object.values(messagesByPerson).reduce((sum, count) => sum + count, 0);
  const totalMedia = Object.values(mediaStats).reduce((sum, count) => sum + count, 0);
  
  // Prepare enhanced data for AI analysis
  const analysisData = {
    totalMessages,
    totalMedia,
    participants: participants.length,
    messagesByPerson,
    mediaStats,
    topEmojis: Object.entries(emojiStats).sort(([,a], [,b]) => b - a).slice(0, 15),
    topWords: Object.entries(wordStats).sort(([,a], [,b]) => b - a).slice(0, 20),
    peakHour: Object.entries(hourlyActivity).sort(([,a], [,b]) => b - a)[0],
    peakMonth: Object.entries(monthlyActivity).sort(([,a], [,b]) => b - a)[0],
    avgResponseTimes: Object.entries(responseDelays).map(([person, delays]) => ({
      person,
      avgDelay: delays.length > 0 ? delays.reduce((sum, delay) => sum + delay, 0) / delays.length : 0,
      delays: delays.slice(0, 10) // Sample delays for pattern analysis
    })),
    sampleMessages: messages.slice(0, 100).map(m => `${m.sender}: ${m.content.substring(0, 150)}`),
    language,
    isGerman,
    hourlyActivity,
    monthlyActivity
  };
  
  let analysis;
  
  if (openai && process.env.OPENAI_API_KEY) {
    try {
      console.log('Using OpenAI for comprehensive WhatsApp analysis...');
      analysis = await generateComprehensiveAIAnalysis(analysisData, isGerman);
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

async function generateComprehensiveAIAnalysis(data: any, isGerman: boolean): Promise<any> {
  const targetLanguage = isGerman ? 'German' : 'English';
  
  const prompt = `
Analyze this WhatsApp chat focusing on personality comparisons and individual communication styles.

IMPORTANT INSTRUCTIONS:
- You MUST respond in ${targetLanguage} language
- Focus on personality differences between chat participants
- Create personality profiles and compare them with each other
- Use ${targetLanguage === 'German' ? 'natural German language with occasional subtle irony' : 'natural English with occasional subtle humor'}
- Focus on "Who is how?" and "How do the people differ?"

${targetLanguage === 'German' ? `
STRUKTUR DER PERSÖNLICHKEITSANALYSE:
1. Gesamtaktivität & Dominanz-Hierarchie zwischen den Teilnehmern
2. Antwortverhalten & Reaktionstypen im Vergleich
3. Sprachliche Eigenarten & Wortschatz-Unterschiede
4. Emoji-Persönlichkeiten & Ausdrucksstile
5. Zeitliche Gewohnheiten im direkten Vergleich
6. Rollen in der Gruppendynamik
7. Mediennutzung & individuelle Vorlieben
8. Charakteristische Verhaltensmuster

WICHTIG: Alle Analysen sollten konkret auf die Persönlichkeitsunterschiede eingehen und nicht nur allgemeine Statistiken wiedergeben. Verwende natürliche deutsche Sprache.
` : `
PERSONALITY ANALYSIS STRUCTURE:
1. Overall Activity & Dominance Hierarchy between participants
2. Response Behavior & Reaction Types comparison
3. Linguistic Characteristics & Vocabulary differences
4. Emoji Personalities & Expression Styles
5. Temporal Habits direct comparison
6. Roles in Group Dynamics
7. Media Usage & individual preferences
8. Characteristic Behavioral Patterns

IMPORTANT: Each analysis should specifically address personality differences and not just repeat general statistics. Use natural English language.
`}

Return ONLY a valid JSON object with this exact structure:

{
  "language": "${data.language}",
  "activityAnalysis": "Detailed personality-focused activity comparison in ${targetLanguage}...",
  "responseAnalysis": "Detailed response behavior personality analysis in ${targetLanguage}...",
  "languageAnalysis": "Linguistic personality profiles comparison in ${targetLanguage}...",
  "emojiAnalysis": "Emoji personalities comparison in ${targetLanguage}...",
  "timeAnalysis": "Temporal habits personality patterns in ${targetLanguage}...",
  "dynamicsAnalysis": "Role dynamics and personality roles in ${targetLanguage}...",
  "mediaAnalysis": "Media usage as personality indicator in ${targetLanguage}...",
  "redFlags": ["Notable patterns in ${targetLanguage}"],
  "standoutMoments": ["Personality highlights in ${targetLanguage}"],
  "rankings": {
    "topWords": [{"word": "example", "count": 123}],
    "topEmojis": [{"emoji": "😂", "count": 456}],
    "responseStats": {"PersonName": {"avgTime": 15.5, "type": "speed_demon"}},
    "activityPeaks": [{"time": "20:00", "count": 250}]
  }
}

Chat Statistics:
- Total messages: ${data.totalMessages}
- Total media files: ${data.totalMedia} (${Object.entries(data.mediaStats).map(([type, count]) => `${type}: ${count}`).join(', ')})
- Participants: ${data.participants}
- Language detected: ${data.language}
- Participant breakdown: ${Object.entries(data.messagesByPerson).map(([name, count]) => `${name}: ${count} messages (${Math.round((count as number / data.totalMessages) * 100)}%)`).join(', ')}
- Top emojis: ${data.topEmojis.slice(0, 5).map(([emoji, count]: [string, number]) => `${emoji}: ${count}`).join(', ')}
- Most used words: ${data.topWords.slice(0, 10).map(([word, count]: [string, number]) => `${word}: ${count}`).join(', ')}
- Peak activity hour: ${data.peakHour?.[0] || 'Unknown'}:00 (${data.peakHour?.[1] || 0} messages)
- Peak activity month: ${data.peakMonth?.[0] || 'Unknown'} (${data.peakMonth?.[1] || 0} messages)
- Response time analysis: ${data.avgResponseTimes.map((item: any) => `${item.person}: ${item.avgDelay.toFixed(1)}min avg`).join(', ')}

Sample Messages (for personality pattern recognition):
${data.sampleMessages.slice(0, 20).join('\n')}

Create an engaging, personality-focused analysis that portrays each participant as an individual person with their own communication characteristics. Make each analysis section substantial (4-6 sentences), personality-focused, and comparative. Highlight what makes each person unique in their communication style.

CRITICAL: Respond ONLY in ${targetLanguage} language as specified!
`;

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system", 
        content: `You are an expert WhatsApp personality analyst who creates comprehensive, entertaining personality comparisons between chat participants. You understand both German and English communication styles deeply and focus on individual differences. You MUST respond in the language requested by the user (${targetLanguage}). Always respond ONLY with valid JSON - no additional text or formatting.`
      },
      { role: "user", content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 4000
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
  
  const rankings = {
    topWords: data.topWords.slice(0, 5).map(([word, count]: [string, number]) => ({ word, count })),
    topEmojis: data.topEmojis.slice(0, 3).map(([emoji, count]: [string, number]) => ({ emoji, count })),
    responseStats: Object.fromEntries(
      data.avgResponseTimes.map((item: any) => [
        item.person, 
        { 
          avgTime: item.avgDelay, 
          type: item.avgDelay < 5 ? 'speed_demon' : item.avgDelay > 60 ? 'thoughtful' : 'normal' 
        }
      ])
    ),
    activityPeaks: [
      { time: `${data.peakHour?.[0] || '20'}:00`, count: data.peakHour?.[1] || 0 }
    ]
  };
  
  if (isGerman) {
    return {
      language: data.language,
      activityAnalysis: `${topParticipant[0]} dominiert diese Unterhaltung mit ${topPercentage}% aller Nachrichten und zeigt eine sehr aktive Kommunikationshaltung. Im Vergleich zu den anderen ${data.participants - 1} Teilnehmern ist dies ein klares Zeichen für eine dominante Persönlichkeit in der digitalen Kommunikation. Die Nachrichtenverteilung zeigt deutlich unterschiedliche Kommunikationstypen: während ${topParticipant[0]} den Chat regelrecht anführt, nehmen andere eine zurückhaltendere, beobachtende Rolle ein. Diese Hierarchie spiegelt oft reale Persönlichkeitsunterschiede wider und zeigt interessante Dynamiken zwischen den Gesprächspartnern auf.`,
      responseAnalysis: `Die Antwortzeiten offenbaren faszinierende Persönlichkeitsunterschiede: ${data.avgResponseTimes.find((p: any) => p.avgDelay < 5)?.person || 'Jemand'} ist ein echter Schnell-Antworter und zeigt spontane, impulsive Kommunikation, während ${data.avgResponseTimes.find((p: any) => p.avgDelay > 60)?.person || 'andere'} sich Zeit zum Nachdenken nimmt - ein Zeichen für bedächtige, überlegte Persönlichkeit. Diese unterschiedlichen Reaktionsmuster prägen die Gesprächsdynamik erheblich und zeigen, wer eher emotional-spontan reagiert versus wer analytisch-durchdacht antwortet. Solche Unterschiede können sowohl bereichernd als auch herausfordernd für die Gruppendynamik sein.`,
      languageAnalysis: `Jeder Teilnehmer hat seinen einzigartigen sprachlichen Fingerabdruck entwickelt. Die Wortwahl verrät viel über Bildungsniveau, Interessen und Persönlichkeit - während manche Teilnehmer einen reichen, expressiven Wortschatz nutzen, bleiben andere bei einfacher, direkter Sprache. Das häufigste Wort "${data.topWords[0]?.[0] || 'und'}" und die Sprachmuster zeigen, ob jemand eher emotional-expressiv oder sachlich-nüchtern kommuniziert. Diese linguistischen Unterschiede spiegeln tieferliegende Persönlichkeitsmerkmale wider und machen jede Person in ihrer individuellen Art erkennbar.`,
      emojiAnalysis: `Die Emoji-Nutzung ist wie ein Persönlichkeitstest: "${data.topEmojis[0]?.[0] || '😂'}" wurde ${data.topEmojis[0]?.[1] || 0} Mal verwendet und zeigt die emotionale Grundstimmung der Gruppe. Manche Teilnehmer sind wahre Emoji-Enthusiasten und nutzen sie zur emotionalen Verstärkung ihrer Nachrichten, während andere sparsamer mit digitalen Emotionen umgehen und eher auf Worte setzen. Diese Unterschiede in der emotionalen Expression verraten viel über Offenheit, Expressivität und den individuellen Umgang mit Gefühlen in der digitalen Kommunikation.`,
      timeAnalysis: `Die Aktivitätszeiten verraten interessante Lebensgewohnheiten und Persönlichkeitstypen: Der Peak um ${data.peakHour?.[0] || '20'}:00 Uhr zeigt gemeinsame Rhythmen, aber individuelle Muster unterscheiden sich deutlich. Frühe Schreiber sind oft strukturiert und diszipliniert, Nachteulen eher kreativ und spontan in ihrer Kommunikation. Der aktivste Monat ${data.peakMonth?.[0] || 'unbekannt'} könnte gemeinsame Ereignisse oder persönliche Lebensumstände widerspiegeln. Diese zeitlichen Präferenzen geben tiefe Einblicke in Lebensstil und unterschiedliche Persönlichkeitstypen der Teilnehmer.`,
      dynamicsAnalysis: `Die Gruppendynamik zeigt klare Rollenverteilungen und Persönlichkeitstypen: ${topParticipant[0]} als natürlicher Anführer dominiert nicht nur durch Quantität, sondern prägt auch aktiv den Gesprächsfluss und die Themenrichtung. Andere Teilnehmer haben komplementäre Rollen entwickelt - als Unterstützer, kritische Stimmen oder stille Beobachter. Diese organisch gewachsenen Rollen spiegeln reale Persönlichkeitstypen wider: Extravertierte übernehmen die Führung, Introvertierte beobachten und reagieren bedacht. Die Balance zwischen verschiedenen Kommunikationstypen macht die Gruppendynamik interessant und funktional.`,
      mediaAnalysis: `Das Medienverhalten mit ${data.totalMedia} geteilten Dateien offenbart unterschiedliche Kommunikationspräferenzen und Persönlichkeitsmerkmale. Mit ${data.mediaStats.images} Bildern, ${data.mediaStats.audio} Audionachrichten und ${data.mediaStats.videos} Videos zeigt sich, wer visuell und multimedial kommuniziert versus wer bei reiner Textkommunikation bleibt. Manche nutzen Medien zur emotionalen Verstärkung und lebendigen Darstellung, andere bleiben bei sachlicher, präziser Textkommunikation. Diese unterschiedlichen Präferenzen verraten wichtige Persönlichkeitsmerkmale wie Kreativität, Expressivität und technische Affinität der einzelnen Teilnehmer.`,
      redFlags: data.totalMessages < 10 ? ['Sehr wenige Nachrichten - möglicherweise eingeschränkte Kommunikation oder oberflächliche Beziehung zwischen den Teilnehmern'] : [],
      standoutMoments: [
        `${topParticipant[0]} zeigt mit ${topPercentage}% Nachrichtenanteil eine stark dominante Kommunikationspersönlichkeit`,
        `Deutliche Persönlichkeitsunterschiede in Antwortzeiten: Spontane vs. bedächtige Kommunikationstypen`,
        `Emoji-Nutzung spiegelt emotionale Offenheit und Expressivität der verschiedenen Persönlichkeiten wider`,
        `Zeitliche Aktivitätsmuster um ${data.peakHour?.[0] || '20'}:00 Uhr zeigen gemeinsame Gewohnheiten bei individuellen Unterschieden`,
        `Mediennutzung mit ${data.totalMedia} geteilten Dateien zeigt unterschiedliche Kommunikationsstile`
      ],
      rankings
    };
  } else {
    return {
      language: data.language,
      activityAnalysis: `${topParticipant[0]} dominates this conversation with ${topPercentage}% of all messages, showing a highly active communication personality. Compared to the other ${data.participants - 1} participants, this clearly indicates a dominant personality in digital communication. The message distribution reveals distinctly different communication types: while ${topParticipant[0]} essentially leads the chat, others take on more reserved, observational roles. This hierarchy often reflects real personality differences between the participants and shows interesting dynamics in how different people approach group conversations.`,
      responseAnalysis: `Response times reveal fascinating personality differences: ${data.avgResponseTimes.find((p: any) => p.avgDelay < 5)?.person || 'Someone'} is a true speed-responder showing spontaneous, impulsive communication, while ${data.avgResponseTimes.find((p: any) => p.avgDelay > 60)?.person || 'others'} take time to think - a sign of deliberate, thoughtful personality. These different reaction patterns significantly shape conversation dynamics and show who reacts emotionally-spontaneous versus who responds analytically-thoughtful. Such differences can be both enriching and challenging for group dynamics.`,
      languageAnalysis: `Each participant has developed their unique linguistic fingerprint. Word choice reveals much about education level, interests, and personality - while some participants use rich, expressive vocabulary, others stick to simple, direct language. The most frequent word "${data.topWords[0]?.[0] || 'the'}" and speech patterns show whether someone communicates more emotionally-expressive or factually-matter-of-fact. These linguistic differences reflect deeper personality traits and communication preferences, making each person recognizable in their individual way.`,
      emojiAnalysis: `Emoji usage is like a personality test: "${data.topEmojis[0]?.[0] || '😂'}" was used ${data.topEmojis[0]?.[1] || 0} times, revealing the emotional undertone of the group. Some participants are true emoji enthusiasts using them for emotional amplification of their messages, while others are more sparing with digital emotions and rely more on words. These differences in emotional expression reveal much about openness, expressiveness, and individual handling of feelings in digital communication.`,
      timeAnalysis: `Activity times reveal interesting lifestyle habits and personality types: Peak at ${data.peakHour?.[0] || '20'}:00 shows shared rhythms, but individual patterns differ significantly. Early writers are often structured and disciplined, night owls more creative and spontaneous in their communication. The most active month ${data.peakMonth?.[0] || 'unknown'} could reflect shared events or personal life circumstances. These temporal preferences provide deep insights into lifestyle and different personality types of the participants.`,
      dynamicsAnalysis: `Group dynamics show clear role distributions and personality types: ${topParticipant[0]} as natural leader dominates not just through quantity but also actively shapes conversation flow and topic direction. Other participants have developed complementary roles - as supporters, critical voices, or silent observers. These organically grown roles reflect real personality types: extroverts take the lead, introverts observe and respond thoughtfully. The balance between different communication types makes the group dynamics interesting and functional.`,
      mediaAnalysis: `Media behavior with ${data.totalMedia} shared files reveals different communication preferences and personality traits. With ${data.mediaStats.images} images, ${data.mediaStats.audio} audio messages, and ${data.mediaStats.videos} videos, it shows who communicates visually and multimedially versus who stays with pure text communication. Some use media for emotional reinforcement and vivid presentation, others stick to factual, precise text communication. These different preferences reveal important personality traits like creativity, expressiveness, and technical affinity of individual participants.`,
      redFlags: data.totalMessages < 10 ? ['Very few messages - possibly limited communication or superficial relationship between participants'] : [],
      standoutMoments: [
        `${topParticipant[0]} shows strongly dominant communication personality with ${topPercentage}% message share`,
        `Clear personality differences in response times: Spontaneous vs. deliberate communication types`,
        `Emoji usage reflects emotional openness and expressiveness of different personalities`,
        `Temporal activity patterns around ${data.peakHour?.[0] || '20'}:00 show shared habits with individual differences`,
        `Media usage with ${data.totalMedia} shared files shows different communication styles`
      ],
      rankings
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
  
  // Add Spanish, Portuguese, French, Italian, Dutch, Turkish, Polish stop words
  const multilingualStopWords = [
    // Spanish
    'el', 'la', 'de', 'que', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'una', 'uno', 'está', 'pero', 'muy', 'más', 'como', 'todo', 'bien', 'ser', 'ha', 'hacer', 'ir', 'ver', 'ya', 'me', 'si', 'cuando', 'donde',
    // Portuguese  
    'de', 'para', 'com', 'não', 'uma', 'por', 'dos', 'das', 'um', 'mais', 'que', 'se', 'na', 'no', 'do', 'da', 'em', 'te', 'me', 'ou', 'mas', 'como', 'muito', 'bem', 'ser', 'ter', 'fazer', 'ir', 'ver', 'já', 'quando', 'onde',
    // French
    'le', 'de', 'et', 'un', 'il', 'être', 'et', 'en', 'avoir', 'que', 'pour', 'dans', 'ce', 'son', 'une', 'sur', 'avec', 'ne', 'se', 'pas', 'tout', 'plus', 'par', 'grand', 'ça', 'lui', 'bien', 'autre', 'comme', 'notre', 'temps', 'très', 'où', 'quand',
    // Italian
    'il', 'di', 'che', 'non', 'un', 'la', 'per', 'in', 'una', 'le', 'da', 'con', 'del', 'su', 'al', 'alla', 'nel', 'nella', 'più', 'come', 'ma', 'anche', 'sono', 'stato', 'fare', 'ho', 'ha', 'essere', 'questo', 'quello', 'tutto', 'molto', 'dove', 'quando',
    // Dutch
    'de', 'het', 'en', 'van', 'dat', 'een', 'is', 'te', 'voor', 'op', 'met', 'hij', 'als', 'zijn', 'ze', 'bij', 'of', 'had', 'er', 'maar', 'om', 'hem', 'dan', 'zou', 'of', 'wat', 'mijn', 'men', 'dit', 'zo', 'door', 'over', 'zij', 'nu', 'al',
    // Turkish
    'bir', 've', 'bu', 'da', 'o', 'için', 'ile', 'de', 'var', 'mi', 'ne', 'ki', 'ya', 'gibi', 've', 'çok', 'daha', 'ben', 'sen', 'biz', 'siz', 'onlar', 'şu', 'kadar', 'nasıl', 'neden', 'nerede', 'ne', 'zaman',
    // Polish
    'i', 'w', 'na', 'z', 'do', 'o', 'że', 'nie', 'się', 'to', 'a', 'od', 'za', 'po', 'dla', 'przez', 'co', 'jak', 'czy', 'już', 'tylko', 'też', 'ale', 'ma', 'jego', 'jej', 'ich', 'przy', 'być', 'mieć', 'gdzie', 'kiedy', 'dlaczego'
  ];
  
  return englishStopWords.includes(word.toLowerCase()) || 
         germanStopWords.includes(word.toLowerCase()) ||
         multilingualStopWords.includes(word.toLowerCase());
}
