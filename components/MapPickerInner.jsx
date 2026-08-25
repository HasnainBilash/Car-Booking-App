"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const center = { lat: 23.8103, lng: 90.4125 };

function pin(color, label) {
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};color:white;font-weight:bold;font-size:12px;width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4)"><span style="transform:rotate(45deg)">${label}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  });
}

const pickupIcon = pin("#2563eb", "P");
const dropoffIcon = pin("#dc2626", "D");

function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function MapPickerInner({
  pickup,
  dropoff,
  setPickup,
  setDropoff,
  pickupOnly = false,
}) {
  const [pickupMarker, setPickupMarker] = useState(pickup || null);
  const [dropoffMarker, setDropoffMarker] = useState(dropoff || null);

  // Sync markers with props
  useEffect(() => {
    setPickupMarker(pickup || null);
    if (!pickupOnly) setDropoffMarker(dropoff || null);
  }, [pickup, dropoff, pickupOnly]);

  const handleMapClick = (latLng) => {
    if (pickupOnly) {
      setPickupMarker(latLng);
      if (setPickup) setPickup(latLng);
      return;
    }

    // Two-marker mode
    if (!pickupMarker) {
      setPickupMarker(latLng);
      if (setPickup) setPickup(latLng);
      return;
    }

    setDropoffMarker(latLng);
    if (setDropoff) setDropoff(latLng);
  };

  const handleClear = () => {
    if (pickupOnly) {
      setPickupMarker(null);
      if (setPickup) setPickup(null);
    } else {
      setPickupMarker(null);
      setDropoffMarker(null);
      if (setPickup) setPickup(null);
      if (setDropoff) setDropoff(null);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <button
        onClick={handleClear}
        className="mb-3 px-4 py-2 bg-red-500 text-white rounded"
      >
        Clear Map
      </button>
      <MapContainer
        center={center}
        zoom={12}
        style={{ width: "100%", height: "500px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onClick={handleMapClick} />
        {pickupMarker && (
          <Marker position={[pickupMarker.lat, pickupMarker.lng]} icon={pickupIcon} />
        )}
        {!pickupOnly && dropoffMarker && (
          <Marker position={[dropoffMarker.lat, dropoffMarker.lng]} icon={dropoffIcon} />
        )}
      </MapContainer>
    </div>
  );
}
