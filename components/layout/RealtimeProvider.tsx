'use client';

import React from 'react';
import { useMqttStream } from '@/hooks/useMqttStream';
import { DeviceDetailModal } from '@/components/monitoring/DeviceDetailModal';
import { EditDeviceModal } from '@/components/monitoring/EditDeviceModal';
import { AlertModal } from '@/components/ui/AlertModal';
import { ToastContainer } from '@/components/ui/ToastContainer';

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useMqttStream();

  return (
    <>
      {children}
      <DeviceDetailModal />
      <EditDeviceModal />
      <AlertModal />
      <ToastContainer />
    </>
  );
};
