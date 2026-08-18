import os from 'os';
import { NetworkInterfaceInfo } from '@/types';

export function getLocalNetworkIps(): {
  primaryIp: string;
  serverPort: number;
  allIps: NetworkInterfaceInfo[];
} {
  const interfaces = os.networkInterfaces();
  const allIps: NetworkInterfaceInfo[] = [];

  let wifiIp: string | null = null;
  let ethernetIp: string | null = null;
  let fallbackIp = '127.0.0.1';

  for (const [name, addrs] of Object.entries(interfaces)) {
    if (!addrs) continue;

    for (const addr of addrs) {
      // Only IPv4 and non-internal
      if (addr.family === 'IPv4' && !addr.internal) {
        const lowerName = name.toLowerCase();
        const address = addr.address;

        // Check if virtual or APIPA
        const isVirtual =
          lowerName.includes('virtualbox') ||
          lowerName.includes('vbox') ||
          lowerName.includes('vmware') ||
          lowerName.includes('vethernet') ||
          lowerName.includes('wsl') ||
          lowerName.includes('hyper-v') ||
          lowerName.includes('docker') ||
          lowerName.includes('loopback') ||
          address.startsWith('192.168.56.') || // VirtualBox default Host-Only subnet
          address.startsWith('169.254.');     // APIPA

        const isWifi =
          lowerName.includes('wi-fi') ||
          lowerName.includes('wifi') ||
          lowerName.includes('wireless') ||
          lowerName.includes('wlan');

        allIps.push({
          name,
          address,
          isWifi,
          isVirtual,
        });

        // Priority assignment
        if (!isVirtual) {
          if (isWifi && !wifiIp) {
            wifiIp = address;
          } else if (!isWifi && !ethernetIp) {
            ethernetIp = address;
          }
        }
      }
    }
  }

  // Priority: Wi-Fi > Ethernet > Any non-virtual > First detected > Fallback
  const primaryIp =
    wifiIp ||
    ethernetIp ||
    allIps.find((item) => !item.isVirtual)?.address ||
    allIps[0]?.address ||
    fallbackIp;

  const serverPort = parseInt(process.env.PORT || '3000', 10);

  return {
    primaryIp,
    serverPort,
    allIps,
  };
}
