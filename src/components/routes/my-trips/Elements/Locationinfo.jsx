import { LogInContext } from "@/Context/LogInContext/Login";
import React, { useContext, useEffect } from "react";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useRefContext } from "@/Context/RefContext/RefContext";
import { useCache } from "@/Context/Cache/CacheContext";
import { usePlaceImage } from "@/hooks/usePlaceImage";
import SmartImage from "@/components/constants/SmartImage";

function Locationinfo() {
  const { trip } = useContext(LogInContext);
  const { locationInfoRef } = useRefContext();

  const compliments = [
    "Indeed, a great choice!",
    "Oh, absolutely! That's an excellent pick.",
    "Ah, this is top-notch. You've got great taste!",
    "Can't argue with that—brilliant choice!",
    "Wow, you always know how to pick the perfect one.",
    "This is a fantastic pick, you've got a great eye!",
    "Excellent choice, you nailed it!",
    "Spot on! This is exactly what I would have picked.",
    "Great minds think alike—what a selection!",
    "This is an amazing choice, very impressive!",
    "A fantastic choice, you've got style!",
    "Wow, this is just perfect—well chosen!",
  ];
  const randomCompliment =
    compliments[Math.floor(Math.random() * compliments.length)];

  const city = trip?.tripData?.location;

  // Single representative city photo from Wikipedia (free, no key).
  const { imageUrl: cityImage } = usePlaceImage({ query: city, useWikimedia: true });

  // ---- Booking date/people helpers (used by the hotel details page) ----
  function getCheckinAndCheckout_MMDDYYYY(daysToStay) {
    daysToStay = parseInt(daysToStay, 10);
    const today = new Date();
    const checkoutDate = new Date(today.getTime());
    checkoutDate.setDate(today.getDate() + (daysToStay || 1));
    const fmt = (date) => {
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      return `${mm}${dd}${date.getFullYear()}`;
    };
    return { checkin: fmt(today), checkout: fmt(checkoutDate) };
  }

  function getAdultsAndChildren(peopleString) {
    switch (peopleString) {
      case "1 Person": return { adults: 1, children: 0, rooms: 1 };
      case "2 People": return { adults: 2, children: 0, rooms: 1 };
      case "3 to 5 People": return { adults: 2, children: 2, rooms: 1 };
      case "5 to 10 People": return { adults: 8, children: 0, rooms: 2 };
      default: return { adults: 2, children: 0, rooms: 1 };
    }
  }

  const { setCheckInDate, setCheckOutDate, setAdults, setChildrenCount, setRooms } = useCache();

  useEffect(() => {
    const { checkin, checkout } = getCheckinAndCheckout_MMDDYYYY(trip?.userSelection?.noOfDays);
    const { adults, children, rooms } = getAdultsAndChildren(trip?.userSelection?.People);
    setCheckInDate(checkin);
    setCheckOutDate(checkout);
    setAdults(adults);
    setChildrenCount(children);
    setRooms(rooms);
  }, [trip]);

  return (
    <div ref={locationInfoRef} className="my-1 md:my-5">
      <div className="location text text-center mb-10">
        <h2 className="text-3xl md:text-5xl font-bold mb-2">
          <span className="bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-transparent">
            {city}{" "}
          </span>
        </h2>
        <p className="opacity-90 mx-auto text-center text-md font-medium tracking-tight text-primary/80 md:text-xl">
          {randomCompliment}
        </p>
      </div>
      <div className="carousel img opacity-90 mx-auto text-center text-lg font-medium tracking-tight text-primary/80 md:text-lg">
        Take a sneak peek at what's ahead!
      </div>
      <Carousel className="carousel w-full">
        <CarouselContent>
          <CarouselItem>
            <div className="p-1 h-full w-full">
              <Card>
                <CardContent className="flex max-h-[50vh] rounded-lg overflow-hidden h-full w-full items-center justify-center p-1">
                  <SmartImage
                    src={cityImage}
                    alt={city}
                    className="rounded-lg cursor-pointer object-cover w-full"
                  />
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        </CarouselContent>
      </Carousel>
      <h2 className="location-info md:mt-4 opacity-90 mx-auto text-center text-lg font-medium tracking-tight text-primary/80 md:text-xl">
        Ah, these are your picks—looking great so far!
      </h2>
      <div className="location-info flex items-center justify-center py-2 gap-2 mt-2">
        <h3 className="location-info opacity-90 bg-foreground/20 px-2 md:px-4 flex items-center justify-center rounded-md text-center text-md font-medium tracking-tight text-primary/80 md:text-lg">
          💵 {trip?.userSelection?.Budget}
        </h3>
        <h3 className="location-info opacity-90 bg-foreground/20 px-2 md:px-4 flex items-center justify-center rounded-md text-center text-md font-medium tracking-tight text-primary/80 md:text-lg">
          👨‍👩‍👧‍👦 {trip?.userSelection?.People}
        </h3>
        <h3 className="location-info opacity-90 bg-foreground/20 px-2 md:px-4 flex items-center justify-center rounded-md text-center text-md font-medium tracking-tight text-primary/80 md:text-lg">
          📆 {trip?.userSelection?.noOfDays} Day
        </h3>
      </div>
    </div>
  );
}

export default Locationinfo;
