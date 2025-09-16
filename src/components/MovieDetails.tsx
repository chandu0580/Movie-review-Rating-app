import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Clock, DollarSign, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MovieDetails as MovieDetailsType, movieService } from "@/services/movieService";
import StarRating from "./StarRating";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import { useToast } from "@/hooks/use-toast";

interface MovieDetailsProps {
  movieId: number;
  onBack: () => void;
}

const MovieDetails = ({ movieId, onBack }: MovieDetailsProps) => {
  const [movie, setMovie] = useState<MovieDetailsType | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const movieData = await movieService.getMovieDetails(movieId);
        setMovie(movieData);
        setReviews(movieService.getUserReviews(movieId));
      } catch (error) {
        console.error("Error fetching movie details:", error);
        toast({
          title: "Error",
          description: "Failed to load movie details. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [movieId, toast]);

  const handleReviewSubmitted = () => {
    setReviews(movieService.getUserReviews(movieId));
    setShowReviewForm(false);
  };

  const handleReviewDeleted = () => {
    setReviews(movieService.getUserReviews(movieId));
  };

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Movie not found</h2>
          <Button onClick={onBack} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const userRating = movieService.getUserRating(movieId);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA';

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative">
        {movie.backdrop_path && (
          <div className="absolute inset-0">
            <img
              src={movieService.getBackdropUrl(movie.backdrop_path, 'w1280')}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
          </div>
        )}
        
        <div className="relative container mx-auto px-6 py-8">
          <Button 
            onClick={onBack} 
            variant="outline" 
            className="mb-6 bg-background/80 backdrop-blur-sm border-border hover:bg-background/90"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Search
          </Button>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Movie Poster */}
            <div className="md:col-span-1">
              <img
                src={movieService.getPosterUrl(movie.poster_path, 'w500')}
                alt={movie.title}
                className="w-full rounded-lg shadow-cinema movie-poster"
              />
            </div>

            {/* Movie Info */}
            <div className="md:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-bold mb-2 gradient-text">{movie.title}</h1>
                {movie.tagline && (
                  <p className="text-lg text-muted-foreground italic mb-4">"{movie.tagline}"</p>
                )}
                
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{releaseYear}</span>
                  </div>
                  {movie.runtime && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{formatRuntime(movie.runtime)}</span>
                    </div>
                  )}
                  <Badge variant="secondary">{movie.status}</Badge>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {movie.genres.map((genre) => (
                    <Badge key={genre.id} variant="outline">
                      {genre.name}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center gap-6 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">TMDB Rating</p>
                    <div className="flex items-center gap-2">
                      <StarRating rating={movie.vote_average / 2} readonly size="sm" />
                      <span className="text-sm">({movie.vote_count} votes)</span>
                    </div>
                  </div>
                  {userRating && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Your Rating</p>
                      <StarRating rating={userRating} readonly size="sm" />
                    </div>
                  )}
                </div>

                <p className="text-foreground leading-relaxed mb-6">{movie.overview}</p>

                <Button 
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="cinema-button"
                >
                  {showReviewForm ? "Cancel Review" : "Write a Review"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Cast & Crew */}
          <div className="md:col-span-2 space-y-8">
            {/* Cast */}
            {movie.credits?.cast && movie.credits.cast.length > 0 && (
              <Card className="cinema-card">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-4">Cast</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {movie.credits.cast.slice(0, 8).map((actor) => (
                      <div key={actor.id} className="text-center">
                        <img
                          src={movieService.getPosterUrl(actor.profile_path, 'w185')}
                          alt={actor.name}
                          className="w-full h-24 object-cover rounded-lg mb-2"
                          loading="lazy"
                        />
                        <p className="font-semibold text-sm">{actor.name}</p>
                        <p className="text-xs text-muted-foreground">{actor.character}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Production Info */}
            <Card className="cinema-card">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4">Production Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {movie.budget > 0 && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Budget</p>
                        <p className="font-semibold">{formatCurrency(movie.budget)}</p>
                      </div>
                    </div>
                  )}
                  {movie.revenue > 0 && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="font-semibold">{formatCurrency(movie.revenue)}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {movie.production_companies.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">Production Companies</p>
                    <div className="flex flex-wrap gap-2">
                      {movie.production_companies.slice(0, 3).map((company) => (
                        <Badge key={company.id} variant="outline">
                          {company.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">
                  Reviews ({reviews.length})
                </h3>
              </div>

              {showReviewForm && (
                <ReviewForm
                  movieId={movieId}
                  movieTitle={movie.title}
                  onReviewSubmitted={handleReviewSubmitted}
                />
              )}

              <ReviewList
                reviews={reviews}
                onReviewDeleted={handleReviewDeleted}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="md:col-span-1">
            <Card className="cinema-card sticky top-8">
              <CardContent className="p-6">
                <h4 className="font-bold mb-4">Movie Facts</h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Original Title:</span>
                    <p className="font-semibold">{movie.original_title}</p>
                  </div>
                  <Separator />
                  <div>
                    <span className="text-muted-foreground">Language:</span>
                    <p className="font-semibold uppercase">{movie.original_language}</p>
                  </div>
                  <Separator />
                  <div>
                    <span className="text-muted-foreground">Release Date:</span>
                    <p className="font-semibold">
                      {movie.release_date ? new Date(movie.release_date).toLocaleDateString() : 'TBA'}
                    </p>
                  </div>
                  {movie.runtime && (
                    <>
                      <Separator />
                      <div>
                        <span className="text-muted-foreground">Runtime:</span>
                        <p className="font-semibold">{formatRuntime(movie.runtime)}</p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;