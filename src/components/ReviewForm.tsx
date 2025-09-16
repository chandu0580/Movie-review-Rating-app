import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StarRating from "./StarRating";
import { movieService } from "@/services/movieService";
import { useToast } from "@/hooks/use-toast";

interface ReviewFormProps {
  movieId: number;
  movieTitle: string;
  onReviewSubmitted: () => void;
}

const ReviewForm = ({ movieId, movieTitle, onReviewSubmitted }: ReviewFormProps) => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [userName, setUserName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a star rating for the movie.",
        variant: "destructive",
      });
      return;
    }

    if (!userName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name.",
        variant: "destructive",
      });
      return;
    }

    if (!review.trim()) {
      toast({
        title: "Review Required",
        description: "Please write a review.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      movieService.saveUserReview({
        movieId,
        rating,
        review: review.trim(),
        userName: userName.trim(),
      });

      toast({
        title: "Review Submitted!",
        description: `Your review for "${movieTitle}" has been saved.`,
      });

      // Reset form
      setRating(0);
      setReview("");
      setUserName("");
      onReviewSubmitted();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save your review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="cinema-card">
      <CardHeader>
        <CardTitle className="gradient-text">Write a Review</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="userName">Your Name</Label>
            <Input
              id="userName"
              type="text"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="bg-card border-border"
            />
          </div>

          <div className="space-y-2">
            <Label>Your Rating</Label>
            <div className="flex items-center gap-2">
              <StarRating
                rating={rating}
                onRatingChange={setRating}
                size="lg"
              />
              {rating > 0 && (
                <span className="text-sm text-muted-foreground">
                  {rating} star{rating !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review">Your Review</Label>
            <Textarea
              id="review"
              placeholder={`Share your thoughts about "${movieTitle}"...`}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={4}
              className="bg-card border-border resize-none"
            />
            <div className="text-xs text-muted-foreground text-right">
              {review.length} characters
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || rating === 0 || !userName.trim() || !review.trim()}
            className="cinema-button w-full"
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ReviewForm;