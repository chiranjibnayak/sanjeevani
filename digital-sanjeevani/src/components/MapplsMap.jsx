import { mappls } from 'mappls-web-maps';
import { useEffect, useRef, useState } from 'react';

export default function MapplsMap({ center = { lat: 28.6139, lng: 77.2090 }, markers = [], id = "mappls-map-container" }) {
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);
  const mapplsRef = useRef(null);

  useEffect(() => {
    // Only initialize once
    if (mapInstance.current) return;

    try {
      const apiKey = import.meta.env.VITE_MAPPLS_API_KEY;
      if (!apiKey || apiKey === 'your_mappls_api_key_here') {
        console.error("Mappls Error: Invalid or missing VITE_MAPPLS_API_KEY in .env");
        return;
      }

      console.log("Initializing Mappls Map with key...");
      const mapplsClassObject = new mappls();
      mapplsRef.current = mapplsClassObject;
      
      const loadObject = { 
        map: true, 
        version: '3.0'
      };

      mapplsClassObject.initialize(apiKey, loadObject, () => {
        console.log("Mappls script loaded. Creating map instance...");
        try {
          const newMap = new mapplsClassObject.Map({
            id: id,
            properties: {
              center: [center.lat, center.lng],
              zoom: 12,
            },
          });

          newMap.on("load", () => {
            console.log("Mappls map fully loaded!");
            setIsMapLoaded(true);
          });
          
          mapInstance.current = newMap;
        } catch (err) {
          console.error("Failed to create map instance: ", err);
        }
      });
    } catch (err) {
      console.error("Failed to initialize Mappls: ", err);
    }

    return () => {
      // Cleanup if needed
    };
  }, [id]); // Only re-init if the ID changes

  // Update center & markers when they change, provided map is loaded
  useEffect(() => {
    if (!isMapLoaded || !mapInstance.current || !mapplsRef.current) return;
    
    // Smoothly pan to new center
    if (typeof mapInstance.current.setCenter === 'function') {
      mapInstance.current.setCenter([center.lat, center.lng]);
    }

    // Clean up old markers
    markersRef.current.forEach(m => {
        if (m && typeof m.remove === 'function') m.remove();
    });
    markersRef.current = [];

    // Add User location marker
    try {
      const userMarker = new mapplsRef.current.Marker({
        map: mapInstance.current,
        position: { lat: center.lat, lng: center.lng },
        popupHtml: `<div><strong>📍 You are here</strong></div>`
      });
      markersRef.current.push(userMarker);
    } catch(e) { console.error('Mappls Marker Error', e) }

    // Add Hospital/Custom markers
    markers.forEach(m => {
      if (!m.lat || !m.lng) return;
      try {
        const marker = new mapplsRef.current.Marker({
          map: mapInstance.current,
          position: { lat: m.lat, lng: m.lng },
          popupHtml: `<div><strong>🏥 ${m.name}</strong><br/>${m.distance || ''}</div>`
        });
        markersRef.current.push(marker);
      } catch(e) { console.error('Mappls Marker Error', e) }
    });
    
  }, [isMapLoaded, center, markers]);

  return (
    <div
      id={id}
      style={{ 
        width: "100%", 
        height: "100%", 
        minHeight: "300px", 
        display: "block", 
        borderRadius: "12px", 
        overflow: "hidden",
        backgroundColor: "#f5f5f5",
        zIndex: 1
      }}
    >
      {!isMapLoaded && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#666' }}>
          Initializing Mappls Map...
        </div>
      )}
    </div>
  );
}
