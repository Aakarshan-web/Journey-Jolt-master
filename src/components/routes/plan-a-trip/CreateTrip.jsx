import { Input } from "@/components/ui/input";
import LocationAutocomplete from "@/components/custom/LocationAutocomplete";
import React, { useContext, useEffect, useState } from "react";
import {
  PROMPT,
  SelectBudgetOptions,
  SelectNoOfPersons,
} from "../../constants/Options";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { chatSession } from "@/Service/AiModel";

import { LogInContext } from "@/Context/LogInContext/Login";

import { db } from "@/Service/Firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function CreateTrip({createTripPageRef}) {
  const [place, setPlace] = useState("");
  const [formData, setFormData] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Travel dates (replaces the old "number of days" input).
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { user, loginWithPopup, isAuthenticated } = useContext(LogInContext);

  const handleInputChange = (name, value) => {
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  // Today, and the latest allowed end date (start + 4 days => max 5-day trip).
  const todayStr = new Date().toISOString().split("T")[0];
  const maxEndStr = startDate
    ? new Date(new Date(startDate).getTime() + 4 * 86400000)
        .toISOString()
        .split("T")[0]
    : "";

  // Validate a start/end pair and store the inclusive day count.
  const computeDays = (start, end) => {
    if (!start || !end) {
      handleInputChange("noOfDays", "");
      return;
    }
    const diff = (new Date(end) - new Date(start)) / 86400000;
    if (diff < 0) {
      toast.error("End date can't be before the start date.");
      setEndDate("");
      handleInputChange("noOfDays", "");
      return;
    }
    const days = diff + 1; // inclusive of both days
    if (days > 5) {
      toast.error("Trips are limited to 5 days — pick a closer end date.");
      setEndDate("");
      handleInputChange("noOfDays", "");
      return;
    }
    handleInputChange("noOfDays", days);
    handleInputChange("startDate", start);
    handleInputChange("endDate", end);
  };

  const onStartChange = (e) => {
    const v = e.target.value;
    setStartDate(v);
    if (endDate) computeDays(v, endDate); // re-check if end was already set
  };

  const onEndChange = (e) => {
    const v = e.target.value;
    setEndDate(v);
    computeDays(startDate, v);
  };

  const SignIn = async () => {
    loginWithPopup();
  };

  

  const SaveUser = async () => {
    const User = JSON.parse(localStorage.getItem("User"));
    const id = User?.email;
    await setDoc(doc(db, "Users", id), {
      userName: User?.name,
      userEmail: User?.email,
      userPicture: User?.picture,
      userNickname: User?.nickname,
    });
  };

  useEffect(() => {
    if (user && isAuthenticated) {
      localStorage.setItem("User", JSON.stringify(user));
      SaveUser();
    }
  }, [user]);

  const SaveTrip = async (TripData) => {
    const User = JSON.parse(localStorage.getItem("User"));
    const id = Date.now().toString();
    setIsLoading(true);
    await setDoc(doc(db, "Trips", id), {
      tripId: id,
      userSelection: formData,
      tripData: TripData,

      userName: User?.name,
      userEmail: User?.email,
    });
    setIsLoading(false);
    localStorage.setItem("Trip", JSON.stringify(TripData));
    localStorage.setItem("UserSelection", JSON.stringify(formData));

  //   const toDownload = {
  //     userSelection: formData,
  //     tripData: TripData,
  //   }

  // const fileData = new Blob([JSON.stringify(toDownload, null, 2)], { type: 'application/json' });
  // const url = URL.createObjectURL(fileData);
  // const link = document.createElement('a');
  // link.href = url;
  // link.download = `Trip_${id}.json`;
  // document.body.appendChild(link);
  // link.click();
  // document.body.removeChild(link);
  // URL.revokeObjectURL(url);


    navigate("/my-trips/" + id);
  };

  const generateTrip = async () => {
    if (!isAuthenticated) {
      toast("Sign In to continue", {
        icon: "⚠️",
      });
      return setIsDialogOpen(true);
    }
    if (!formData?.location) {
      return toast.error("Please enter a destination.");
    }
    if (!startDate || !endDate || !formData?.noOfDays) {
      return toast.error("Please select your start and end dates.");
    }
    if (!formData?.People || !formData?.Budget) {
      return toast.error("Please fill out every field or select every option.");
    }
    const FINAL_PROMPT = PROMPT.replace(/{location}/g, formData?.location)
      .replace(/{noOfDays}/g, formData?.noOfDays)
      .replace(/{People}/g, formData?.People)
      .replace(/{Budget}/g, formData?.Budget);

    try {
      const toastId = toast.loading("Generating Trip", {
        icon: "✈️",
      });

      setIsLoading(true);
      const result = await chatSession.sendMessage(FINAL_PROMPT);
      const trip = JSON.parse(result.response.text());
      setIsLoading(false);
      SaveTrip(trip);

      toast.dismiss(toastId);
      toast.success("Trip Generated Successfully");
    } catch (error) {
      setIsLoading(false);
      toast.dismiss();
      toast.error("Failed to generate trip. Please try again.");
      console.error(error);
    }
  };

  return (
    <div ref={createTripPageRef} className="mt-10 text-center">
      <div className="text">
        <h2 className="text-3xl md:text-5xl font-bold mb-5 flex items-center justify-center">
          <span className="hidden md:block">🚀</span>{" "}
          <span className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
            Share Your Travel Preferences{" "}
          </span>{" "}
          <span className="hidden md:block">🚀</span>
        </h2>
        <p className="opacity-90 mx-auto text-center text-md md:text-xl font-medium tracking-tight text-primary/80">
          Embark on your dream adventure with just a few simple details. <br />
          <span className="bg-gradient-to-b text-2xl from-blue-400 to-blue-700 bg-clip-text text-center text-transparent">
            TripEasy
          </span>{" "}
          <br /> will curate a personalized itinerary, crafted to match your
          unique preferences!
        </p>
      </div>

      <div className="form mt-14 flex flex-col gap-16 md:gap-20 ">
        <div className="place">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            <span className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
              Where do you want to Explore?
            </span>{" "}
            🏖️
          </h2>

          <LocationAutocomplete
            value={formData?.location || ""}
            onSelect={(loc) => handleInputChange("location", loc)}
          />
        </div>

        <div className="day">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            <span className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
              When are you travelling?
            </span>{" "}
            🗓️
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-2xl mx-auto">
            <div className="w-full text-left">
              <label className="block text-sm font-medium text-primary/70 mb-1 ml-1">
                Start date
              </label>
              <Input
                type="date"
                value={startDate}
                min={todayStr}
                onChange={onStartChange}
                className="text-center cursor-pointer dark:[color-scheme:dark]"
                required
              />
            </div>
            <div className="w-full text-left">
              <label className="block text-sm font-medium text-primary/70 mb-1 ml-1">
                End date
              </label>
              <Input
                type="date"
                value={endDate}
                min={startDate || todayStr}
                max={maxEndStr || undefined}
                disabled={!startDate}
                onChange={onEndChange}
                className="text-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:[color-scheme:dark]"
                required
              />
            </div>
          </div>
          {formData?.noOfDays ? (
            <p className="mt-3 text-sm font-medium text-primary/70">
              ✨ {formData.noOfDays} {formData.noOfDays === 1 ? "day" : "days"} trip
            </p>
          ) : (
            <p className="mt-3 text-sm text-primary/50">
              Pick a start date, then an end date (up to 5 days).
            </p>
          )}
        </div>

        <div className="budget">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            <span className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
              {" "}
              What is your Budget?
            </span>{" "}
            💳
          </h2>
          {/* <div className="options grid grid-cols-1 gap-5 md:grid-cols-3"> */}
          <Input
            className="text-center"
            placeholder="₹ 5000"
            type="number"
            min="1000"
            max="100000"
            // name="noOfDays"
            required
            onChange={(budget) => handleInputChange("Budget", budget.target.value)}
          />
            {/* {SelectBudgetOptions.map((item) => {
              return (
                <div
                  onClick={(e) => handleInputChange("Budget", item.title)}
                  key={item.id}
                  className={`option cursor-pointer transition-all hover:scale-110 p-4 h-32 flex items-center justify-center flex-col border hover:shadow-foreground/10 hover:shadow-md rounded-lg
                  ${
                    formData?.Budget == item.title &&
                    "border border-foreground/80"
                  }
                  `}
                >
                  <h3 className="font-bold text-[15px] md:font-[18px]">
                    {item.icon} <span className={`
                      ${formData?.Budget == item.title ? 
                      "bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-center text-transparent" :
                      ""}
                      `}>{item.title}</span>
                  </h3>
                  <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">{item.desc}</p>
                </div>
              );
            })} */}
          {/* </div> */}
        </div>

        <div className="people">
          <h2 className="font-semibold  text-lg md:text-xl mb-3 ">
            <span className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
              Who are you traveling with?{" "}
            </span>{" "}
            🚗
          </h2>
          <div className="options grid grid-cols-1 gap-5 md:grid-cols-3">
            {SelectNoOfPersons.map((item) => {
              return (
                <div
                  onClick={(e) => handleInputChange("People", item.no)}
                  key={item.id}
                  className={`option cursor-pointer transition-all hover:scale-110 p-4 h-32 flex items-center justify-center flex-col border rounded-lg hover:shadow-foreground/10 hover:shadow-md
                    ${formData?.People == item.no && "border border-foreground/80"}
                  `}
                >
                  <h3 className="font-bold text-[15px] md:font-[18px]">
                    {item.icon} <span className={`
                      ${formData?.People == item.no ? 
                      "bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-center text-transparent" :
                      ""}
                      `}>{item.title}</span>
                  </h3>
                  <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">{item.desc}</p>
                  <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">{item.no}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="create-trip-btn w-full flex items-center justify-center h-32">
        <Button disabled={isLoading} onClick={generateTrip}>
          {isLoading ? (
            <AiOutlineLoading3Quarters className="h-6 w-6 animate-spin" />
          ) : (
            "Let's Go 🌏"
          )}
        </Button>
      </div>

      <Dialog
        className="m-4"
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
              {user ? "Thank you for LogIn" : "Sign In to Continue"}
            </DialogTitle>
            <DialogDescription>
              <span className="flex gap-2">
                <span className="text-center w-full opacity-90 mx-auto tracking-tight text-primary/80">
                  {user
                    ? "Logged In Securely to TripEasy with Google Authentication"
                    : "Sign In to TripEasy with Google Authentication Securely"}
                </span>
              </span>
              {user ? (
                ""
              ) : (
                <Button
                  onClick={SignIn}
                  className="w-full mt-5 flex gap-2 items-center justify-center"
                >
                  Sign In with <FcGoogle className="h-5 w-5" />
                </Button>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose className="w-full">
              <Button variant="outline" className="w-full">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateTrip;
