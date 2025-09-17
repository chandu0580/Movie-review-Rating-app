import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MovieCard from "@/components/MovieCard";
import { Movie, movieService, LANGUAGE_CATEGORIES, LanguageKey } from "@/services/movieService";
import { useToast } from "@/hooks/use-toast";

interface LanguageCarouselProps {
  languageKey: LanguageKey;
  onMovieClick: (movie: Movie) => void;
}

const LanguageCarousel = ({ languageKey, onMovieClick }: LanguageCarouselProps) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const { toast } = useToast();

  const language = LANGUAGE_CATEGORIES[languageKey];

  useEffect(() => {
    const fetchLanguageMovies = async () => {
      try {
        setLoading(true);
        const response = await movieService.getMoviesByLanguage(language.code, language.region);
        setMovies(response.results.slice(0, 10)); // Limit to 10 movies per language
      } catch (error) {
        console.error(`Error fetching ${language.name} movies:`, error);
        toast({
          title: "Error",
          description: `Failed to load ${language.name} movies. Please try again.`,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchLanguageMovies();
  }, [languageKey, language, toast]);

  const scroll = (direction: 'left' | 'right') => {
    const container = document.getElementById(`carousel-${languageKey}`);
    if (container) {
      const scrollAmount = 300;
      const newPosition = direction === 'left' 
        ? Math.max(0, scrollPosition - scrollAmount)
        : scrollPosition + scrollAmount;
      
      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  if (loading) {
    return (
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4">{language.name} Movies</h3>
        <div className="flex gap-4 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="cinema-card animate-pulse flex-shrink-0 w-48">
              <CardContent className="p-0">
                <div className="bg-muted h-[280px] rounded-t-lg" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-3 bg-muted rounded w-3/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (movies.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          {language.name} Movies
          <span className="text-sm font-normal text-muted-foreground">
            ({movies.length})
          </span>
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll('left')}
            disabled={scrollPosition === 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll('right')}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div 
        id={`carousel-${languageKey}`}
        className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {movies.map((movie) => (
          <div key={movie.id} className="flex-shrink-0 w-48">
            <MovieCard
              movie={movie}
              onClick={onMovieClick}
              compact={true}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LanguageCarousel;