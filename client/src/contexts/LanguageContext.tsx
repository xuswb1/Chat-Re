import * as React from 'react';

type Language = 'en' | 'de';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = React.createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Header
    'nav.home': 'Back to Home',
    'nav.share': 'Share',
    'nav.export': 'Export PDF',
    
    // Home Page
    'home.title': 'Chat Rewind',
    'home.subtitle': 'Get your WhatsApp chat analysis! 📊 Discover your messaging patterns, communication style, and conversation dynamics with AI-powered insights ✨',
    'home.cta': 'Start Your Chat Analysis 🚀',
    'home.features.dna': 'Communication DNA',
    'home.features.dna.desc': 'Discover who texts the most, response patterns, and conversation activity insights',
    'home.features.champions': 'Expression Champions',
    'home.features.champions.desc': 'Analyze your emoji usage, word patterns, and unique communication style',
    'home.features.personalities': 'Chat Personalities',
    'home.features.personalities.desc': 'Get fun labels like "Speed Responder", "Emoji Enthusiast", or "Thoughtful Texter"',
    'home.features.ai': 'AI Insights',
    'home.features.ai.desc': 'Smart analysis of your conversation dynamics and communication patterns',
    'home.features.timeline': 'Activity Timeline',
    'home.features.timeline.desc': 'See when you\'re most active and discover your chatting rhythms',
    'home.features.multilang': 'Multi-Language',
    'home.features.multilang.desc': 'Supports German and English chats with culturally aware analysis',
    'home.howto.title': 'How It Works',
    'home.howto.step1': 'Export Your Chat',
    'home.howto.step1.desc': 'Export your WhatsApp chat as a ZIP file from your phone',
    'home.howto.step2': 'AI Analysis',
    'home.howto.step2.desc': 'Our AI analyzes your messages, patterns, and communication style',
    'home.howto.step3': 'Discover Insights',
    'home.howto.step3.desc': 'Get personalized insights, share with friends, and learn about your chat style',
    
    // Upload Page
    'upload.title': 'Upload Your WhatsApp Chats',
    'upload.subtitle': 'You can upload multiple ZIP files (max 10). If they\'re from the same person, we\'ll merge them for a comprehensive analysis.',
    'upload.cta': 'Start Analysis 🚀',
    'upload.analyzing': 'Analyzing Your Chat...',
    'upload.howto.title': 'How to export your WhatsApp chat:',
    'upload.howto.step1': 'Open WhatsApp and go to the chat you want to analyze',
    'upload.howto.step2': 'Tap the chat name at the top → Export Chat',
    'upload.howto.step3': 'Choose "Without Media" and save as ZIP file',
    'upload.howto.step4': 'Upload the ZIP file(s) here',
    'upload.howto.step5': 'For multiple chats from the same person, upload all ZIP files together',
    
    // Results Page
    'results.title': 'Your Chat Analysis',
    'results.analyzing': 'Analyzing Your Chat...',
    'results.subtitle': 'Creating your personalized analysis ✨',
    'results.error': 'Oops! Something went wrong',
    'results.error.notfound': 'Analysis not found',
    'results.try.another': 'Try Another Chat',
    'results.ready.title': 'Ready for another Chat Analysis?',
    'results.ready.subtitle': 'Discover the insights hidden in your other conversations',
    'results.upload.another': 'Upload Another Chat',
    'results.complete': 'Analysis Complete',
    'results.view.wide': 'Wide View',
    'results.view.compact': 'Compact View',
    
    // Analysis Components
    'analysis.champions.title': 'Expression Champions',
    'analysis.champions.subtitle': 'Your emotional vocabulary',
    'analysis.champions.signature': 'Your Signature Expression!',
    'analysis.champions.hall': 'Your Emoji Hall of Fame',
    'analysis.champions.insights': 'Expression Insights:',
    'analysis.champions.fluent': 'You\'re fluent in the language of emojis! 📱',
    'analysis.champions.goto': 'is clearly your go-to expression',
    'analysis.champions.different': 'different emoji types',
    'analysis.champions.personality': 'Your emoji style adds personality to every message ✨',
    'analysis.champions.noemo': 'No emojis found - you\'re keeping it real!',
    
    'analysis.vault.title': 'Vocabulary Vault',
    'analysis.vault.subtitle': 'Your most-loved words revealed',
    'analysis.vault.champions': 'Word Champions',
    'analysis.vault.insights': 'Language Insights:',
    'analysis.vault.favorite': 'Your favorite word:',
    'analysis.vault.diverse': 'signature words',
    'analysis.vault.style.rich': 'rich and expressive',
    'analysis.vault.style.focused': 'focused and direct',
    'analysis.vault.personality': 'Your word choices reveal your unique personality ✨',
    
    // Common
    'common.messages': 'Messages',
    'common.people': 'People',
    'common.emojis': 'Emojis',
    'common.files': 'files',
    'common.and': 'and'
  },
  de: {
    // Header
    'nav.home': 'Zurück zur Startseite',
    'nav.share': 'Teilen',
    'nav.export': 'PDF exportieren',
    
    // Home Page
    'home.title': 'Chat Rewind',
    'home.subtitle': 'Hol dir deine WhatsApp Chat-Analyse! 📊 Entdecke deine Nachrichtenmuster, deinen Kommunikationsstil und die Gesprächsdynamiken mit KI-gestützten Einblicken ✨',
    'home.cta': 'Starte deine Chat-Analyse 🚀',
    'home.features.dna': 'Kommunikations-DNA',
    'home.features.dna.desc': 'Entdecke wer am meisten schreibt, Antwortmuster und Einblicke in die Gesprächsaktivität',
    'home.features.champions': 'Ausdrucks-Champions',
    'home.features.champions.desc': 'Analysiere deine Emoji-Nutzung, Wortmuster und deinen einzigartigen Kommunikationsstil',
    'home.features.personalities': 'Chat-Persönlichkeiten',
    'home.features.personalities.desc': 'Erhalte lustige Bezeichnungen wie "Schnell-Antworter", "Emoji-Enthusiast" oder "Bedächtiger Texter"',
    'home.features.ai': 'KI-Einblicke',
    'home.features.ai.desc': 'Intelligente Analyse deiner Gesprächsdynamiken und Kommunikationsmuster',
    'home.features.timeline': 'Aktivitäts-Timeline',
    'home.features.timeline.desc': 'Sieh wann du am aktivsten bist und entdecke deine Chat-Rhythmen',
    'home.features.multilang': 'Mehrsprachig',
    'home.features.multilang.desc': 'Unterstützt deutsche und englische Chats mit kulturell bewusster Analyse',
    'home.howto.title': 'So funktioniert es',
    'home.howto.step1': 'Chat exportieren',
    'home.howto.step1.desc': 'Exportiere deinen WhatsApp-Chat als ZIP-Datei von deinem Handy',
    'home.howto.step2': 'KI-Analyse',
    'home.howto.step2.desc': 'Unsere KI analysiert deine Nachrichten, Muster und deinen Kommunikationsstil',
    'home.howto.step3': 'Erkenntnisse entdecken',
    'home.howto.step3.desc': 'Erhalte personalisierte Einblicke, teile sie mit Freunden und lerne deinen Chat-Stil kennen',
    
    // Upload Page
    'upload.title': 'Lade deine WhatsApp-Chats hoch',
    'upload.subtitle': 'Du kannst mehrere ZIP-Dateien hochladen (max. 10). Falls sie von derselben Person sind, kombinieren wir sie für eine umfassende Analyse.',
    'upload.cta': 'Analyse starten 🚀',
    'upload.analyzing': 'Analysiere deinen Chat...',
    'upload.howto.title': 'So exportierst du deinen WhatsApp-Chat:',
    'upload.howto.step1': 'Öffne WhatsApp und gehe zu dem Chat, den du analysieren möchtest',
    'upload.howto.step2': 'Tippe auf den Chat-Namen oben → Chat exportieren',
    'upload.howto.step3': 'Wähle "Ohne Medien" und speichere als ZIP-Datei',
    'upload.howto.step4': 'Lade die ZIP-Datei(en) hier hoch',
    'upload.howto.step5': 'Für mehrere Chats derselben Person, lade alle ZIP-Dateien zusammen hoch',
    
    // Results Page
    'results.title': 'Deine Chat-Analyse',
    'results.analyzing': 'Analysiere deinen Chat...',
    'results.subtitle': 'Erstelle deine personalisierte Analyse ✨',
    'results.error': 'Ups! Etwas ist schief gelaufen',
    'results.error.notfound': 'Analyse nicht gefunden',
    'results.try.another': 'Anderen Chat versuchen',
    'results.ready.title': 'Bereit für eine weitere Chat-Analyse?',
    'results.ready.subtitle': 'Entdecke die Einblicke, die in deinen anderen Unterhaltungen verborgen sind',
    'results.upload.another': 'Weiteren Chat hochladen',
    'results.complete': 'Analyse abgeschlossen',
    'results.view.wide': 'Breite Ansicht',
    'results.view.compact': 'Kompakte Ansicht',
    
    // Analysis Components
    'analysis.champions.title': 'Ausdrucks-Champions',
    'analysis.champions.subtitle': 'Dein emotionales Vokabular',
    'analysis.champions.signature': 'Dein Erkennungszeichen!',
    'analysis.champions.hall': 'Deine Emoji-Ruhmeshalle',
    'analysis.champions.insights': 'Ausdrucks-Einblicke:',
    'analysis.champions.fluent': 'Du sprichst fließend die Sprache der Emojis! 📱',
    'analysis.champions.goto': 'ist eindeutig dein bevorzugter Ausdruck',
    'analysis.champions.different': 'verschiedene Emoji-Typen',
    'analysis.champions.personality': 'Dein Emoji-Stil verleiht jeder Nachricht Persönlichkeit ✨',
    'analysis.champions.noemo': 'Keine Emojis gefunden - du bleibst bei den Fakten!',
    
    'analysis.vault.title': 'Wort-Schatzkammer',
    'analysis.vault.subtitle': 'Deine meist-geliebten Wörter enthüllt',
    'analysis.vault.champions': 'Wort-Champions',
    'analysis.vault.insights': 'Sprach-Einblicke:',
    'analysis.vault.favorite': 'Dein Lieblingswort:',
    'analysis.vault.diverse': 'charakteristische Wörter',
    'analysis.vault.style.rich': 'reich und ausdrucksstark',
    'analysis.vault.style.focused': 'fokussiert und direkt',
    'analysis.vault.personality': 'Deine Wortwahl verrät deine einzigartige Persönlichkeit ✨',
    
    // Common
    'common.messages': 'Nachrichten',
    'common.people': 'Personen',
    'common.emojis': 'Emojis',
    'common.files': 'Dateien',
    'common.and': 'und'
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = React.useState<Language>('en');

  const t = React.useCallback((key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  }, [language]);

  React.useEffect(() => {
    // Detect browser language
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('de')) {
      setLanguage('de');
    }
  }, []);

  const value = React.useMemo(() => ({
    language,
    setLanguage,
    t
  }), [language, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = React.useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
