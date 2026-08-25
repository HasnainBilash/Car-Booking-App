"use client";

import dynamic from "next/dynamic";

// Leaflet touches `window` at import time, so it must never be evaluated
// during SSR — ssr:false keeps it out of the server render entirely.
const MapPickerInner = dynamic(() => import("./MapPickerInner"), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

export default function MapPicker(props) {
  return <MapPickerInner {...props} />;
}
