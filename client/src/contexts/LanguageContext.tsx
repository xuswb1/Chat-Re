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
    'results.view.detailed': 'Detailed View',
    'results.view.summary': 'Summary View',
    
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
    'nav.export