import React, { useContext } from "react";
import { Link } from "react-router-dom";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { LogInContext } from "@/Context/LogInContext/Login";
import { useCache } from "@/Context/Cache/CacheContext";
import { usePlaceImage } from "@/hooks/usePlaceImage";
import SmartImage from "@/components/constants/SmartImage";
import { parseLatLng } from "@/lib/utils";

function HotelCards({ hotel }) {
  const { trip } = useContext(LogInContext);
  const city = trip?.tripData?.location;
  const { setSelectedHotel } = useCache();

  // Hotels rarely have a Wikipedia page -> trust the AI's image_url, placeholder if it breaks.
  const { imageUrl } = usePlaceImage({
    query: city,
    fallback: hotel.image_url,
    useWikimedia: false,
  });

  const coords = parseLatLng(hotel.coordinates) || parseLatLng(hotel.location);
  const lat = coords?.lat ?? 0;
  const lng = coords?.lng ?? 0;

  const handleSelectHotel = () =>
    setSelectedHotel({ ...hotel, city, lat, lng, image_url: imageUrl });

  return (
    <Link to={`/details-for-hotel/${lat}/${lng}`} onClick={handleSelectHotel}>
      <Card className="border-foreground/20 p-1 h-full flex flex-col gap-3 hover:scale-105 duration-300">
        <div className="img h-full rounded-lg">
          <SmartImage src={imageUrl} alt={hotel.name}
                      className="h-80 w-full object-cover rounded-lg" />
        </div>
        <div className="text-content w-full flex items-center gap-3 justify-between flex-col h-full">
          <CardHeader className="w-full">
            <CardTitle className="opacity-90 w-full text-center text-xl font-black text-primary/80 md:text-3xl">
              {hotel.name}
            </CardTitle>
            <CardDescription className="line-clamp-2 tracking-wide opacity-90 w-full text-center text-sm text-primary/80 md:text-md">
              {hotel.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="w-full">
            <div className="hotel-details">
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                ⭐ Rating: {hotel.rating}
              </span><br />
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                💵 Price: {hotel.price}
              </span><br />
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide line-clamp-1">
                📍 Location: {hotel.address}
              </span>
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}

export default HotelCards;
