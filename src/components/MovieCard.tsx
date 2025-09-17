import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Star } from "lucide-react";
import { Movie, movieService } from "@/services/movieService";
import StarRating from "./StarRating";

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  compact?: boolean;
}

const MovieCard = ({ movie, onClick, compact = false }: MovieCardProps) => {
  const userRating = movieService.getUserRating(movie.id);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA';
  
  const handleClick = () => {
    onClick(movie);
  };

  return (
    <Card 
      className="cinema-card cursor-pointer group animate-fade-in"
      onClick={handleClick}
    >
      <CardContent className="p-0">
        <div className={`relative overflow-hidden rounded-t-lg ${compact ? 'aspect-[2/3]' : ''}`}>
          <img
            src={movieService.getPosterUrl(movie.poster_path)}
            alt={movie.title}
            className={`w-full object-cover movie-poster transition-transform duration-300 group-hover:scale-110 ${compact ? 'h-full' : 'h-[300px]'}`}
            loading="lazy"
          />
          {userRating && (
            <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm rounded-full p-2">
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-star-filled fill-current" />
                <span className="text-xs font-semibold">{userRating}</span>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        
        <div className={`space-y-3 ${compact ? 'p-3' : 'p-4'}`}>
          <div>
            <h3 className={`font-semibold line-clamp-2 group-hover:gradient-text transition-all duration-300 ${compact ? 'text-sm' : 'text-lg'}`}>
              {movie.title}
            </h3>
            {!compact && (
              <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{releaseYear}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <StarRating 
              rating={movie.vote_average / 2} 
              readonly 
              size="sm" 
            />
            <Badge variant="secondary" className="text-xs">
              {movie.vote_average.toFixed(1)}
            </Badge>
          </div>
          
          {!compact && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {movie.overview}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MovieCard;