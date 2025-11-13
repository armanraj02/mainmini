'use client';

import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { mapMarkers } from '@/lib/data';

type MarkerData = typeof mapMarkers[0];

export default function MapSection() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);

  if (!apiKey) {
    return (
      <section id="map" className="bg-destructive/10">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-destructive">
            Map Configuration Error
          </h2>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-destructive-foreground">
            The Google Maps API key is missing. Please set the NEXT_PUBLIC_GOOGLE_MAPS_API_KEY environment variable to display the map.
          </p>
        </div>
      </section>
    );
  }
  
  const position = { lat: 25, lng: -40 };

  return (
    <section id="map">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">
            Interactive Farm Map
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            Explore your farm fields, crop distribution, and soil health data. Click a marker to view field details and metrics.
          </p>
        </div>
        <div className="w-full h-[600px] rounded-xl overflow-hidden border shadow-lg">
          <APIProvider apiKey={apiKey}>
            <Map
              defaultCenter={position}
              defaultZoom={10}
              mapId="farm_chat_map"
              gestureHandling={'greedy'}
              disableDefaultUI={true}
            >
              {mapMarkers.map((marker) => (
                <AdvancedMarker
                  key={marker.id}
                  position={marker.position}
                  onClick={() => setSelectedMarker(marker)}
                >
                  <Pin background={'hsl(var(--primary))'} glyphColor={'#fff'} borderColor={'#fff'} />
                </AdvancedMarker>
              ))}

              {selectedMarker && (
                <InfoWindow
                  position={selectedMarker.position}
                  onCloseClick={() => setSelectedMarker(null)}
                  headerContent={<div className="font-bold text-primary">{selectedMarker.title}</div>}
                >
                  <div className="p-2">
                    <p className="text-sm text-foreground">{selectedMarker.info}</p>
                    {selectedMarker.link && (
                      <a href={selectedMarker.link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline mt-2 block">
                        Learn More
                      </a>
                    )}
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        </div>
      </div>
    </section>
  );
}
