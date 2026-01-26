import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import DOMPurify from 'dompurify';
import type { NearbyAlert } from '@/hooks/useNearbyAlerts';
import { getAlertLabel, getAlertConfig } from '@/components/Navigation/AlertMarker';
import type { ExtendedAlertType } from '@/types/alerts';

// Helper to escape HTML for safe rendering
const escapeHtml = (text: string): string => {
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};

interface AlertMapMarkersProps {
  map: mapboxgl.Map | null;
  alerts: NearbyAlert[];
  onAlertClick?: (alert: NearbyAlert) => void;
}

const AlertMapMarkers: React.FC<AlertMapMarkersProps> = ({ map, alerts, onAlertClick }) => {
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add new markers for each alert
    alerts.forEach(alert => {
      const config = getAlertConfig(alert.alert_type as ExtendedAlertType);
      
      // Create custom marker element
      const el = document.createElement('div');
      el.className = 'alert-map-marker';
      el.style.cssText = `
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        transition: transform 0.2s;
      `;
      
      // Set background color based on alert type
      const bgColors: Record<string, string> = {
        fiscalizacao: '#eab308',
        acidente: '#ef4444',
        estacionamento_lotado: '#3b82f6',
        ponte_baixa: '#f97316',
        obra: '#f59e0b',
        interditada: '#dc2626',
        buraco: '#ea580c',
        objeto_via: '#d97706',
        radar_fixo: '#a855f7',
        transito_lento: '#f87171',
        perigo: '#b91c1c',
      };
      
      el.style.backgroundColor = bgColors[alert.alert_type] || '#ef4444';
      
      // Add icon (simplified - using text emoji for visibility)
      const iconMap: Record<string, string> = {
        fiscalizacao: '🛡️',
        acidente: '🚗',
        estacionamento_lotado: '🅿️',
        ponte_baixa: '⚠️',
        obra: '🚧',
        interditada: '⛔',
        buraco: '🕳️',
        objeto_via: '📦',
        radar_fixo: '📡',
        transito_lento: '🚙',
        perigo: '⚠️',
      };
      el.innerHTML = `<span style="font-size: 18px;">${iconMap[alert.alert_type] || '⚠️'}</span>`;

      // Add hover effect
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });

      // Add click handler
      el.addEventListener('click', () => {
        onAlertClick?.(alert);
      });

      // Create popup with sanitized content to prevent XSS
      const alertLabel = escapeHtml(getAlertLabel(alert.alert_type as ExtendedAlertType));
      const sanitizedDescription = alert.description ? escapeHtml(alert.description) : '';
      
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false,
      }).setHTML(`
        <div style="padding: 8px;">
          <strong>${alertLabel}</strong>
          <p style="margin: 4px 0 0; font-size: 12px; color: #666;">
            ${alert.confirmations} confirmações
          </p>
          ${sanitizedDescription ? `<p style="margin: 4px 0 0; font-size: 12px;">${sanitizedDescription}</p>` : ''}
        </div>
      `);

      // Create marker
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([alert.longitude, alert.latitude])
        .setPopup(popup)
        .addTo(map);

      // Show popup on hover
      el.addEventListener('mouseenter', () => {
        marker.getPopup()?.addTo(map);
      });
      el.addEventListener('mouseleave', () => {
        marker.getPopup()?.remove();
      });

      markersRef.current.push(marker);
    });

    // Cleanup function
    return () => {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
    };
  }, [map, alerts, onAlertClick]);

  return null;
};

export default AlertMapMarkers;
