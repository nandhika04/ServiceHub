import React, { useState } from "react";

const RatingStars = ({
  value = 0,
  editable = false,
  size = 32,
  onChange = () => {}
}) => {

  const [hover, setHover] = useState(0);

  const handleClick = (rating) => {
    if (!editable) return;
    onChange(rating);
  };

  const handleMouseEnter = (rating) => {
    if (!editable) return;
    setHover(rating);
  };

  const handleMouseLeave = () => {
    if (!editable) return;
    setHover(0);
  };

  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map((star)=>{

        const active = hover ? star <= hover : star <= value;

        return(
          <button
            key={star}
            type="button"
            onClick={()=>handleClick(star)}
            onMouseEnter={()=>handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            className={`transition-all duration-300 ${
              editable
                ? "cursor-pointer hover:scale-125"
                : "cursor-default"
            }`}
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill={active ? "#FBBF24" : "none"}
              stroke="#FBBF24"
              strokeWidth="2"
            >
              <path d="M12 .9l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 16.9l-6.18 3.25L7 13.03 2 8.16l6.91-1L12 .9z"/>
            </svg>
          </button>
        );

      })}

      <span className="ml-2 text-gray-700 font-semibold">
        {hover || value}/5
      </span>

    </div>
  );

};

export default RatingStars;