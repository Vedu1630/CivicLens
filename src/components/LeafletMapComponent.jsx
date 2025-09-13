import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Component to handle map bounds
function MapBounds({ reports }) {
  const map = useMap();
  
  useEffect(() => {
    if (reports.length > 0) {
      const validReports = reports.filter(r => r.location);
      if (validReports.length > 0) {
        const bounds = validReports.map(r => [r.location.latitude, r.location.longitude]);
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [reports, map]);
  
  return null;
}

const LeafletMapComponent = ({ reports, filters }) => {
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

  const getMarkerIcon = (status) => {
    const color = status === 'New' ? '#ef4444' : 
                  status === 'In-Progress' ? '#f59e0b' : 
                  status === 'Resolved' ? '#10b981' : '#6b7280';
    
    const svgIcon = `
      <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
        <path d="M12.5 0C5.5 0 0 5.5 0 12.5C0 21.5 12.5 41 12.5 41S25 21.5 25 12.5C25 5.5 19.5 0 12.5 0Z" fill="${color}"/>
        <circle cx="12.5" cy="12.5" r="8" fill="white"/>
      </svg>
    `;
    
    return L.divIcon({
      html: svgIcon,
      className: 'custom-marker',
      iconSize: [25, 41],
      iconAnchor: [12.5, 41],
      popupAnchor: [0, -41]
    });
  };

  return (
    <div className="w-full h-full relative">
      <MapContainer 
        center={[21.3498, 74.8802]} 
        zoom={13}
        style={{ height: '100%', width: '100%', position: 'relative', zIndex: 1 }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapBounds reports={filteredReports} />
        
        {filteredReports.map((report) => {
          if (!report.location) return null;
          
          return (
            <Marker
              key={report.id}
              position={[report.location.latitude, report.location.longitude]}
              icon={getMarkerIcon(report.status)}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold text-sm mb-1">{report.category}</h4>
                  <p className="text-xs text-gray-600 mb-2">{report.description}</p>
                  <p className="text-xs text-gray-500 mb-2">{report.address}</p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full text-white ${
                    report.status === 'New' ? 'bg-red-500' :
                    report.status === 'In-Progress' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}>
                    {report.status}
                  </span>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default LeafletMapComponent;
