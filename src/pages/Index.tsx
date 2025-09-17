import { useState, useEffect } from "react";
import { Film, Star, TrendingUp, Languages } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import MovieCard from "@/components/MovieCard";
import MovieDetails from "@/components/MovieDetails";
import LanguageCarousel from "@/components/LanguageCarousel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Movie, movieService, LANGUAGE_CATEGORIES, LanguageKey } from "@/services/movieService";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState("popular");
  const { toast } = useToast();

  // Load popular movies on initial load
  useEffect(() => {
    const loadPopularMovies = async () => {
      try {
        setLoading(true);
        const response = await movieService.getPopularMovies();
        setMovies(response.results);
      } catch (error) {
        console.error("Error loading popular movies:", error);
        toast({
          title: "Error",
          description: "Failed to load popular movies. Please check your TMDB API key.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadPopularMovies();
  }, [toast]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      // If empty search, reload popular movies
      setSearchQuery("");
      setIsSearching(false);
      try {
        setLoading(true);
        const response = await movieService.getPopularMovies();
        setMovies(response.results);
      } catch (error) {
        console.error("Error loading popular movies:", error);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      setSearchQuery(query);
      setIsSearching(true);
      const response = await movieService.searchMovies(query);
      setMovies(response.results);
      
      if (response.results.length === 0) {
        toast({
          title: "No Results",
          description: `No movies found for "${query}". Try a different search term.`,
        });
      }
    } catch (error) {
      console.error("Error searching movies:", error);
      toast({
        title: "Error",
        description: "Failed to search movies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie.id);
  };

  const handleBackToSearch = () => {
    setSelectedMovie(null);
  };

  // If a movie is selected, show movie details
  if (selectedMovie) {
    return (
      <MovieDetails 
        movieId={selectedMovie} 
        onBack={handleBackToSearch} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-cinema opacity-90" />
        <div className="relative container mx-auto px-6 py-16">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <Film className="w-16 h-16 text-primary animate-bounce-in" />
                <div className="absolute -top-1 -right-1">
                  <Star className="w-6 h-6 text-star-filled fill-current animate-pulse" />
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">Cinema</span>
              <span className="text-foreground"> Reviews</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Discover movies, share your thoughts, and explore what others are watching. 
              Your personal movie review platform.
            </p>
            
            <div className="max-w-2xl mx-auto">
              <SearchBar 
                onSearch={handleSearch}
                placeholder="Search for movies to review..."
                initialValue={searchQuery}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Movies Section */}
      <div className="container mx-auto px-6 py-12">
        {isSearching ? (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">
                  Search Results for "{searchQuery}"
                </h2>
                <Button 
                  variant="outline" 
                  onClick={() => handleSearch("")}
                  className="text-sm"
                >
                  Clear Search
                </Button>
              </div>
              
              <div className="text-sm text-muted-foreground">
                {movies.length} movie{movies.length !== 1 ? 's' : ''} found
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {[...Array(10)].map((_, i) => (
                  <Card key={i} className="cinema-card animate-pulse">
                    <CardContent className="p-0">
                      <div className="bg-muted h-[300px] rounded-t-lg" />
                      <div className="p-4 space-y-3">
                        <div className="h-6 bg-muted rounded" />
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-16 bg-muted rounded" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : movies.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {movies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onClick={handleMovieClick}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Film className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No movies found</h3>
                <p className="text-muted-foreground mb-6">
                  `No results for "${searchQuery}". Try a different search term.`
                </p>
                <Button onClick={() => handleSearch("")} variant="outline">
                  Show Popular Movies
                </Button>
              </div>
            )}
          </>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto mb-8">
              <TabsTrigger value="popular" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Popular
              </TabsTrigger>
              <TabsTrigger value="languages" className="flex items-center gap-2">
                <Languages className="w-4 h-4" />
                By Language
              </TabsTrigger>
            </TabsList>

            <TabsContent value="popular">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <h2 className="text-2xl font-bold">Popular Movies</h2>
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {movies.length} movie{movies.length !== 1 ? 's' : ''} found
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {[...Array(10)].map((_, i) => (
                    <Card key={i} className="cinema-card animate-pulse">
                      <CardContent className="p-0">
                        <div className="bg-muted h-[300px] rounded-t-lg" />
                        <div className="p-4 space-y-3">
                          <div className="h-6 bg-muted rounded" />
                          <div className="h-4 bg-muted rounded w-3/4" />
                          <div className="h-16 bg-muted rounded" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : movies.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      onClick={handleMovieClick}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Film className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">No movies found</h3>
                  <p className="text-muted-foreground mb-6">
                    Unable to load movies. Please check your internet connection.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="languages">
              <div className="flex items-center gap-3 mb-8">
                <Languages className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Movies by Language</h2>
              </div>

              <div className="space-y-8">
                {(Object.keys(LANGUAGE_CATEGORIES) as LanguageKey[]).map((languageKey) => (
                  <LanguageCarousel
                    key={languageKey}
                    languageKey={languageKey}
                    onMovieClick={handleMovieClick}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
              <Film className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg gradient-text">Cinema Reviews</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Powered by The Movie Database (TMDB) API. 
              All movie data and images are provided by TMDB.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
