import React, { useState } from "react";
import { PLACEHOLDER_IMAGE } from "@/Service/images";

// An <img> that swaps to the placeholder if its src fails (common with AI URLs).
function SmartImage({ src, alt = "", className = "" }) {
  const [errored, setErrored] = useState(false);
  const finalSrc = errored || !src ? PLACEHOLDER_IMAGE : src;
  return (
    <img src={finalSrc} alt={alt} className={className} loading="lazy"
         onError={() => setErrored(true)} />
  );
}

export default SmartImage;
