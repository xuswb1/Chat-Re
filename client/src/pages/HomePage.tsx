import * as React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MessageCircle, BarChart3, Brain, Sparkles, Clock, Users } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';

export function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Language Toggle */}
      <div className="flex justify-end mb-4">
        <LanguageToggle />
      </div>

      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="flex justify-center items-center gap-2 mb-6">
          <MessageCircle className="h-12 w-12 text-purple-600" />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-teal-600 bg-clip-text text-transparent">
            {t('home.title')}
          </h1>
        </div>
        <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto font-medium leading-relaxed">
          {t('home.subtitle')}
        </p>
        
        <Link to="/upload">
          <Button size="lg" className="bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200">
            {t('home.cta')}
          </Button>
        </Link>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-purple-200 bg-white">
          <BarChart3 className="h-12 w-12 text-purple-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.dna')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.dna.desc')}
          </p>
        </Card>

        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-teal-200 bg-white">
          <Sparkles className="h-12 w-12 text-teal-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.champions')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.champions.desc')}
          </p>
        </Card>

        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-pink-200 bg-white">
          <Users className="h-12 w-12 text-pink-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.personalities')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.personalities.desc')}
          </p>
        </Card>

        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-blue-200 bg-white">
          <Brain className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.ai')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.ai.desc')}
          </p>
        </Card>

        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-orange-200 bg-white">
          <Clock className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.timeline')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.timeline.desc')}
          </p>
        </Card>

        <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-green-200 bg-white">
          <MessageCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.multilang')}</h3>
          <p className="text-gray-600 text-sm">
            {t('home.features.multilang.desc')}
          </p>
        </Card>
      </div>

      {/* How It Works */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">{t('home.howto.title')}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
              1
            </div>
            <h3 className="font-semibold text-gray-800">{t('home.howto.step1')}</h3>
            <p className="text-sm text-gray-600">{t('home.howto.step1.desc')}</p>
          </div>
          
          <div className="space-y-3">
            <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
              2
            </div>
            <h3 className="font-semibold text-gray-800">{t('home.howto.step2')}</h3>
            <p className="text-sm text-gray-600">{t('home.howto.step2.desc')}</p>
          </div>
          
          <div className="space-y-3">
            <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
              3
            </div>
            <h3 className="font-semibold text-gray-800">{t('home.howto.step3')}</h3>
            <p className="text-sm text-gray-600">{t('home.howto.step3.desc')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
