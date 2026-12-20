import { useState } from 'react';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { ArticlesSection } from './components/ArticlesSection';
import { CampusBlogSpotlightSection } from './components/CampusBlogSpotlightSection';
import { EventReportModal } from './components/EventReportModal';
import { EventsSection } from './components/EventsSection';
import { FeaturedStory } from './components/FeaturedStory';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SmartSearchModal } from './components/SmartSearchModal';
import { EVENT_REPORTS, FEATURED_STORY, LATEST_ARTICLES } from './data/editorialData';
import type { Article, EventReport } from './types/editorial';

const ARTICLES = [FEATURED_STORY, ...LATEST_ARTICLES];
const TRENDING_TOPICS = ['Systems Design', 'Cybersecurity', 'Artificial Intelligence', 'Algorithms'];

export function App() {
  const [selectedEvent, setSelectedEvent] = useState<EventReport | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const handleOpenArticle = (article: Article) => {
    setSelectedArticle(article);
  };

  return (
    <div className="min-h-screen bg-[#FFFEFA]/80 text-[#171717]">
      <Header onOpenSearch={() => setSearchModalOpen(true)} />

      <main>
        <HeroSection publishedCount={ARTICLES.length} eventsCount={EVENT_REPORTS.length} />
        <CampusBlogSpotlightSection articles={ARTICLES} onReadArticle={handleOpenArticle} />
        <EventsSection events={EVENT_REPORTS} onSelectEvent={setSelectedEvent} />
        <FeaturedStory article={FEATURED_STORY} onReadArticle={handleOpenArticle} />
        <ArticlesSection articles={LATEST_ARTICLES} onReadArticle={handleOpenArticle} />
      </main>

      <Footer />
      <EventReportModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      <ArticleReaderModal
        article={selectedArticle}
        allArticles={ARTICLES}
        onClose={() => setSelectedArticle(null)}
        onSelectArticle={handleOpenArticle}
      />
      <SmartSearchModal
        isOpen={searchModalOpen}
        articles={ARTICLES}
        trendingTopics={TRENDING_TOPICS}
        onClose={() => setSearchModalOpen(false)}
        onSelectArticle={handleOpenArticle}
      />
    </div>
  );
}

export default App;
