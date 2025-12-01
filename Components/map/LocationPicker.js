import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} /> : null;
}

function MapCenterUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 15);
    }
  }, [center, map]);
  return null;
}

export default function LocationPicker({ lat, lng, location, onLocationChange }) {
  const [position, setPosition] = useState(lat && lng ? [lat, lng] : null);
  const [searchAddress, setSearchAddress] = useState(location || "");
  const [searching, setSearching] = useState(false);
  const defaultCenter = [40.7128, -74.0060]; // New York default

  useEffect(() => {
    if (lat && lng) {
      setPosition([lat, lng]);
    }
  }, [lat, lng]);

  useEffect(() => {
    if (position) {
      onLocationChange({
        lat: position[0],
        lng: position[1],
        location: searchAddress
      });
    }
  }, [position]);

  const handleSearch = async () => {
    if (!searchAddress.trim()) return;
    
    setSearching(true);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddress)}`
    );
    const data = await response.json();
    
    if (data && data.length > 0) {
      const { lat, lon, display_name } = data[0];
      setPosition([parseFloat(lat), parseFloat(lon)]);
      setSearchAddress(display_name);
      onLocationChange({
        lat: parseFloat(lat),
        lng: parseFloat(lon),
        location: display_name
      });
    }
    setSearching(false);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          setSearchAddress("Current Location");
          onLocationChange({
            lat: latitude,
            lng: longitude,
            location: "Current Location"
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            placeholder="Enter address or click on map..."
            className="pl-10"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
          />
        </div>
        <Button 
          type="button" 
          variant="outline" 
          onClick={handleSearch}
          disabled={searching}
        >
          {searching ? "..." : "Search"}
        </Button>
        <Button 
          type="button" 
          variant="outline" 
          onClick={getCurrentLocation}
          title="Use current location"
        >
          <Navigation className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="h-64 rounded-xl overflow-hidden border border-gray-200">
        <MapContainer
          center={position || defaultCenter}
          zoom={13}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} />
          <MapCenterUpdater center={position} />
        </MapContainer>
      </div>
      <p className="text-sm text-gray-500">
        Click on the map or search an address to set the location
      </p>
    </div>
  );
}