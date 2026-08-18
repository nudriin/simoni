'use client';

import React from 'react';
import { useMqttStream } from '@/hooks/useMqttStream';
import { DeviceDetailModal } from '@/components/monitoring/DeviceDetailModal';

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useMqttStream();

  return (
    <>
      {children}
      <DeviceDetailModal />
    </>
  );
};
