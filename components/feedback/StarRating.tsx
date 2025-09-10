
import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

const StarRating: React.FC<StarRatingProps> = ({ 
  rating, 
  interactive = false, 
  onRatingChange 
}) => {
  return (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button 
          key={star} 
          type="button" 
          onClick={() => interactive && onRatingChange && onRatingChange(star)} 
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`} 
          disabled={!interactive}
        >
          <Star 
            size={18} 
            className={`${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;
