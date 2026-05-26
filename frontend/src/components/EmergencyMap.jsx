import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Utility component to dynamically update map center
const ChangeMapView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const EmergencyMap = ({ userLocation, activeRequestLocation, otherLocations = [], markerType = 'default' }) => {
  const [mapCenter, setMapCenter] = useState([17.3850, 78.4867]); // Default Hyderabad

  useEffect(() => {
    if (userLocation && userLocation.coordinates) {
      // Invert MongoDB [lng, lat] to Leaflet [lat, lng]
      setMapCenter([userLocation.coordinates[1], userLocation.coordinates[0]]);
    } else if (activeRequestLocation && activeRequestLocation.coordinates) {
      setMapCenter([activeRequestLocation.coordinates[1], activeRequestLocation.coordinates[0]]);
    }
  }, [userLocation, activeRequestLocation]);

  // Create custom marker icons using CSS animations
  const requesterIcon = L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div class="radar-pulse-container"><div class="radar-pulse"></div></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  const donorIcon = L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div class="radar-pulse-container"><div class="donor-pulse"></div></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  // Standard marker fallback
  const standardIcon = (color) => L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border: 2px solid white; border-radius: 50%;"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <MapContainer
        center={mapCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="leaflet-container"
      >
        {/* CartoDB Dark Matter tile layer matches the premium dark-mode theme */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <ChangeMapView center={mapCenter} />

        {/* Current user marker */}
        {userLocation && userLocation.coordinates && (
          <Marker
            position={[userLocation.coordinates[1], userLocation.coordinates[0]]}
            icon={markerType === 'patient' ? requesterIcon : donorIcon}
          >
            <Popup>
              <div className="text-dark py-1">
                <strong>You are here</strong><br />
                {userLocation.address || 'Your saved location'}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Active Emergency Request marker */}
        {activeRequestLocation && activeRequestLocation.coordinates && (
          <Marker
            position={[activeRequestLocation.coordinates[1], activeRequestLocation.coordinates[0]]}
            icon={requesterIcon}
          >
            <Popup>
              <div className="text-dark py-1">
                <strong className="text-danger">EMERGENCY REQUEST</strong><br />
                Blood: {activeRequestLocation.bloodType}<br />
                Hospital: {activeRequestLocation.hospitalName || 'Emergency site'}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Other markers (e.g. nearby donors or nearby requests) */}
        {otherLocations.map((loc, idx) => {
          if (!loc.coordinates || loc.coordinates.length !== 2) return null;
          return (
            <Marker
              key={idx}
              position={[loc.coordinates[1], loc.coordinates[0]]}
              icon={loc.role === 'donor' ? donorIcon : requesterIcon}
            >
              <Popup>
                <div className="text-dark py-1">
                  <strong>{loc.name || 'Available Spot'}</strong><br />
                  {loc.bloodType && `Blood Type: ${loc.bloodType}`}<br />
                  {loc.role && `Role: ${loc.role}`}<br />
                  {loc.address}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      {/* Visual overlay indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: '15px',
          left: '15px',
          zIndex: 1000,
          background: 'rgba(10, 11, 13, 0.85)',
          padding: '8px 12px',
          borderRadius: '8px',
          border: '1px solid rgba(255,255,255,0.1)',
          fontSize: '0.8rem',
          backdropFilter: 'blur(5px)'
        }}
      >
        <div className="d-flex align-items-center mb-1">
          <div className="radar-pulse me-2" style={{ width: '8px', height: '8px', animation: 'none' }}></div>
          <span>Active Request</span>
        </div>
        <div className="d-flex align-items-center">
          <div className="donor-pulse me-2" style={{ width: '8px', height: '8px', animation: 'none' }}></div>
          <span>Available Donor</span>
        </div>
      </div>
    </div>
  );
};

export default EmergencyMap;
