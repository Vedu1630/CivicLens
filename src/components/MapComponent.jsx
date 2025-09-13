import React, { useEffect, useRef, useState } from 'react';
import * as maptilersdk from '@maptiler/sdk';
import '@maptiler/sdk/dist/maptiler-sdk.css';

const MapComponent = ({ reports, filters }) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markers = useRef([]);
  const [mapError, setMapError] = useState(null);

  useEffect(() => {
    if (map.current) return; // Initialize map only once

    const apiKey = import.meta.env.VITE_MAPTILER_API_KEY;
    
    if (!apiKey || apiKey === 'YOUR_MAPTILER_KEY_HERE') {
      setMapError('MapTiler API key is missing or invalid. Please add a valid key to your .env file.');
      console.error('MapTiler API key is missing or invalid');
      return;
    }

    maptilersdk.config.apiKey = apiKey;

    try {
      map.current = new maptilersdk.Map({
        container: mapContainer.current,
        style: maptilersdk.MapStyle.STREETS,
        center: [74.8802, 21.3498], // Shirpur, India coordinates
        zoom: 13
      });

      map.current.on('load', () => {
        // Add navigation controls
        map.current.addControl(new maptilersdk.NavigationControl(), 'top-left');
        console.log('Map loaded successfully');
      });

      map.current.on('error', (e) => {
        console.error('Map error:', e);
        setMapError('Error loading map. Please check your API key.');
      });
    } catch (error) {
      console.error('Error initializing map:', error);
      setMapError('Failed to initialize map. Please check your API key and internet connection.');
    }

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    // Filter reports based on current filters
    const filteredReports = reports.filter(report => {
      if (filters.status !== 'All' && report.status !== filters.status) {
        return false;
      }
      if (filters.category !== 'All' && report.category !== filters.category) {
        return false;
      }
      if (filters.assignedTo !== 'All' && report.assignedTo !== filters.assignedTo) {
        return false;
      }
      return true;
    });

    // Add filtered markers
    filteredReports.forEach(report => {
      if (report.location) {
        const color = getMarkerColor(report.status);
        
        // Create custom marker element
        const el = document.createElement('div');
        el.className = 'custom-marker';
        el.style.backgroundColor = color;
        el.style.width = '20px';
        el.style.height = '20px';
        el.style.borderRadius = '50%';
        el.style.border = '2px solid white';
        el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
        el.style.cursor = 'pointer';

        // Create popup
        const popup = new maptilersdk.Popup({ offset: 25 }).setHTML(`
          <div style="padding: 8px;">
            <h4 style="margin: 0 0 4px 0; font-weight: bold;">${report.category}</h4>
            <p style="margin: 0 0 4px 0; font-size: 12px;">${report.description}</p>
            <p style="margin: 0 0 4px 0; font-size: 11px; color: #666;">${report.address}</p>
            <span style="display: inline-block; padding: 2px 8px; background-color: ${color}; color: white; border-radius: 12px; font-size: 11px;">
              ${report.status}
            </span>
          </div>
        `);

        // Create marker
        const marker = new maptilersdk.Marker({ element: el })
          .setLngLat([report.location.longitude, report.location.latitude])
          .setPopup(popup)
          .addTo(map.current);

        markers.current.push(marker);
      }
    });

    // Fit map to markers if there are any
    if (filteredReports.length > 0 && filteredReports[0].location) {
      const bounds = new maptilersdk.LngLatBounds();
      filteredReports.forEach(report => {
        if (report.location) {
          bounds.extend([report.location.longitude, report.location.latitude]);
        }
      });
      map.current.fitBounds(bounds, { padding: 50 });
    }
  }, [reports, filters]);

  const getMarkerColor = (status) => {
    switch (status) {
      case 'New':
        return '#ef4444'; // red
      case 'In-Progress':
        return '#f59e0b'; // yellow
      case 'Resolved':
        return '#10b981'; // green
      default:
        return '#6b7280'; // gray
    }
  };

  if (mapError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center p-8 bg-white rounded-lg shadow-md max-w-md">
          <svg className="w-16 h-16 mx-auto mb-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Map Loading Issue</h3>
          <p className="text-gray-600 mb-4">{mapError}</p>
          <div className="text-sm text-gray-500">
            <p>To get a free MapTiler API key:</p>
            <ol className="text-left mt-2 space-y-1">
              <li>1. Visit <a href="https://cloud.maptiler.com/account/keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">MapTiler Cloud</a></li>
              <li>2. Sign up for a free account</li>
              <li>3. Copy your default API key</li>
              <li>4. Update the VITE_MAPTILER_API_KEY in your .env file</li>
              <li>5. Restart the development server</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={mapContainer} className="w-full h-full" />
  );
};

export default MapComponent;
