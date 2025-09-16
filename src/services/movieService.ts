export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
}

export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number;
  budget: number;
  revenue: number;
  status: string;
  tagline: string;
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  credits?: Credits;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Credits {
  cast: CastMember[];
  crew: CrewMember[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface UserReview {
  id: string;
  movieId: number;
  rating: number;
  review: string;
  createdAt: string;
  userName: string;
}

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// This would normally come from environment variables
// For demo purposes, using a placeholder - users will add their own key
const API_KEY = process.env.TMDB_API_KEY || 'demo_key';

class MovieService {
  private apiKey: string;

  constructor() {
    this.apiKey = API_KEY;
  }

  // Search movies by query
  async searchMovies(query: string, page: number = 1): Promise<TMDBResponse> {
    if (!query.trim()) {
      return { page: 1, results: [], total_pages: 0, total_results: 0 };
    }

    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/search/movie?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error searching movies:', error);
      throw error;
    }
  }

  // Get popular movies
  async getPopularMovies(page: number = 1): Promise<TMDBResponse> {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/popular?api_key=${this.apiKey}&page=${page}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching popular movies:', error);
      throw error;
    }
  }

  // Get movie details
  async getMovieDetails(movieId: number): Promise<MovieDetails> {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}?api_key=${this.apiKey}&append_to_response=credits`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching movie details:', error);
      throw error;
    }
  }

  // Utility functions for image URLs
  getPosterUrl(posterPath: string | null, size: string = 'w500'): string {
    if (!posterPath) {
      return '/placeholder.svg';
    }
    return `${TMDB_IMAGE_BASE_URL}/${size}${posterPath}`;
  }

  getBackdropUrl(backdropPath: string | null, size: string = 'w1280'): string {
    if (!backdropPath) {
      return '/placeholder.svg';
    }
    return `${TMDB_IMAGE_BASE_URL}/${size}${backdropPath}`;
  }

  // Local storage methods for user reviews
  getUserReviews(movieId?: number): UserReview[] {
    const reviews = localStorage.getItem('movieReviews');
    const allReviews: UserReview[] = reviews ? JSON.parse(reviews) : [];
    
    if (movieId !== undefined) {
      return allReviews.filter(review => review.movieId === movieId);
    }
    
    return allReviews;
  }

  saveUserReview(review: Omit<UserReview, 'id' | 'createdAt'>): UserReview {
    const reviews = this.getUserReviews();
    const newReview: UserReview = {
      ...review,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    reviews.push(newReview);
    localStorage.setItem('movieReviews', JSON.stringify(reviews));
    
    return newReview;
  }

  deleteUserReview(reviewId: string): void {
    const reviews = this.getUserReviews();
    const updatedReviews = reviews.filter(review => review.id !== reviewId);
    localStorage.setItem('movieReviews', JSON.stringify(updatedReviews));
  }

  // Get user rating for a specific movie
  getUserRating(movieId: number): number | null {
    const reviews = this.getUserReviews(movieId);
    if (reviews.length > 0) {
      // Return the most recent rating
      return reviews[reviews.length - 1].rating;
    }
    return null;
  }
}

export const movieService = new MovieService();