import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, User } from "lucide-react";
import { UserReview, movieService } from "@/services/movieService";
import StarRating from "./StarRating";
import { useToast } from "@/hooks/use-toast";

interface ReviewListProps {
  reviews: UserReview[];
  onReviewDeleted?: () => void;
  showDeleteButton?: boolean;
}

const ReviewList = ({ reviews, onReviewDeleted, showDeleteButton = true }: ReviewListProps) => {
  const { toast } = useToast();

  const handleDeleteReview = (reviewId: string, movieTitle?: string) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      try {
        movieService.deleteUserReview(reviewId);
        toast({
          title: "Review Deleted",
          description: movieTitle ? `Your review for "${movieTitle}" has been deleted.` : "Review has been deleted.",
        });
        if (onReviewDeleted) {
          onReviewDeleted();
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete the review. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No reviews yet. Be the first to share your thoughts!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.id} className="cinema-card animate-fade-in">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">{review.userName}</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <StarRating rating={review.rating} readonly size="sm" />
                {showDeleteButton && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteReview(review.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 p-2 h-auto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
            
            <p className="text-foreground leading-relaxed">{review.review}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ReviewList;