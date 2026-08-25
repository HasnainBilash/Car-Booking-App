// app/api/geocode/route.js
import { NextResponse } from "next/server";

// Forward-geocoding / address search, proxied through Nominatim (OpenStreetMap)
// — the same provider already used by /api/reverse-geocode, restricted to
// Bangladesh to match the app's service area.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");

  if (!q) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        q
      )}&countrycodes=bd&limit=5`,
      { headers: { "User-Agent": "RideFinder/1.0" } }
    );
    const data = await res.json();

    const suggestions = (data || []).map((place) => ({
      name: place.display_name,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
    }));

    return NextResponse.json({ suggestions });
  } catch (err) {
    console.error("Geocode search error:", err);
    return NextResponse.json({ suggestions: [] }, { status: 500 });
  }
}
