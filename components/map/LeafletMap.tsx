'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { Device } from '@/types';

interface LeafletMapProps {
  selectedKabupaten?: string;
  selectedStatus?: string;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  selectedKabupaten = 'all',
  selectedStatus = 'all',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  const { devices, setSelectedDeviceForModal } = useFarmStore();

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView([-1.68, 113.38], 7);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; Dinas TPHP Prov. Kalimantan Tengah | OpenStreetMap',
        maxZoom: 18,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      // Keep instance or destroy on unmount
    };
  }, []);

  // Update Markers whenever devices or filters change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    const markersGroup = markersGroupRef.current;
    markersGroup.clearLayers();

    devices.forEach((dev: Device) => {
      if (selectedKabupaten !== 'all' && dev.kabupaten !== selectedKabupaten) return;
      if (selectedStatus !== 'all' && dev.status !== selectedStatus) return;

      const isOffline = dev.status === 'offline';
      let markerColor = '#059669'; // Normal
      if (dev.status === 'warning') markerColor = '#d97706';
      if (dev.status === 'critical') markerColor = '#dc2626';
      if (isOffline) markerColor = '#64748b';

      const customIcon = L.divIcon({
        className: 'custom-leaflet-pin',
        html: `<div style="background-color: ${markerColor}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.45); display:flex; align-items:center; justify-content:center; color:white; font-size:11px;"><i class="fa-solid fa-seedling" style="margin:auto;"></i></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([dev.lat, dev.lng], { icon: customIcon }).addTo(markersGroup);

      // Create interactive popup element
      const popupDiv = document.createElement('div');
      popupDiv.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
      popupDiv.style.width = '230px';

      popupDiv.innerHTML = `
        <div style="font-weight: 800; font-size: 13px; color: #0f172a;">${dev.device_code} - ${dev.farm_name}</div>
        <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">Kab. ${dev.kabupaten} (${dev.crop}) &bull; <span style="font-weight: bold; color: ${isOffline ? '#64748b' : '#059669'};">${isOffline ? 'OFFLINE' : 'ONLINE'}</span></div>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 6px 0;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; margin-bottom: 8px;">
          <div>Kelembaban: <strong style="color:${isOffline ? '#64748b' : dev.moisture < 35 ? '#dc2626' : '#059669'}">${isOffline ? '-' : `${dev.moisture}%`}</strong></div>
          <div>Suhu: <strong>${isOffline ? '-' : `${dev.temp}°C`}</strong></div>
          <div>Baterai: <strong>${isOffline ? '-' : `${dev.battery}%`}</strong></div>
          <div>EC: <strong>${isOffline ? '-' : `${dev.nutrient}`}</strong></div>
        </div>
      `;

      const detailBtn = document.createElement('button');
      detailBtn.innerText = 'Lihat Detail Sensor';
      detailBtn.style.cssText =
        'width: 100%; padding: 7px; background-color: #059669; color: white; border: none; border-radius: 8px; font-weight: bold; font-size: 11px; cursor: pointer; transition: background 0.2s;';
      detailBtn.onmouseover = () => (detailBtn.style.backgroundColor = '#047857');
      detailBtn.onmouseout = () => (detailBtn.style.backgroundColor = '#059669');

      detailBtn.onclick = () => {
        setSelectedDeviceForModal(dev);
      };

      popupDiv.appendChild(detailBtn);
      marker.bindPopup(popupDiv);
    });
  }, [devices, selectedKabupaten, selectedStatus, setSelectedDeviceForModal]);

  return <div ref={mapContainerRef} className="w-full h-[520px] rounded-xl" />;
};
