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

function PlaceCards({ place }) {
  const { trip } = useContext(LogInContext);
  const city = trip?.tripData?.location;
  const { setSelectedPlace } = useCache();

  // Attractions usually have a Wikipedia page -> real photo; AI image_url backs it up.
  const { imageUrl } = usePlaceImage({
    query: `${place.name}, ${city}`,
    fallback: place.image_url,
    useWikimedia: true,
  });

  // AI place data rarely has real coords (often a maps URL); geocoding comes later.
  const coords = parseLatLng(place.coordinates) || parseLatLng(place.location);
  const lat = coords?.lat ?? 0;
  const lng = coords?.lng ?? 0;

  const handleSelectPlace = () =>
    setSelectedPlace({ ...place, city, lat, lng, image_url: imageUrl });

  return (
    <Link to={`/details-for-place/${lat}/${lng}`} onClick={handleSelectPlace}>
      <Card className="border-foreground/20 p-1 h-full flex flex-col gap-3 hover:scale-105 duration-300">
        <div className="img h-full rounded-lg">
          <SmartImage src={imageUrl} alt={place.name}
                      className="h-80 w-full object-cover rounded-lg" />
        </div>
        <div className="text-content w-full flex items-center gap-3 justify-between flex-col h-full">
          <CardHeader className="w-full">
            <CardTitle className="opacity-90 w-full text-center text-xl font-black text-primary/80 md:text-3xl">
              {place.name}
            </CardTitle>
            <CardDescription className="line-clamp-2 tracking-wide opacity-90 w-full text-center text-sm text-primary/80 md:text-md">
              {place.details}
            </CardDescription>
          </CardHeader>
          <CardContent className="w-full">
            <div className="places-details">
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                🕒 Timings: {place.timings}
              </span><br />
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                💵 Price: {place.pricing}
              </span><br />
              <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide line-clamp-1">
                📍 Location: {place.address || city}
              </span>
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}

export default PlaceCards;
