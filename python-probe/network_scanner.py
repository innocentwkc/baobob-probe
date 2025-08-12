#!/usr/bin/env python3
"""
Network Scanner Script for Device Discovery
Uses nmap for network discovery and basic device identification
"""

import sys
import json
import socket
import subprocess
import ipaddress
from concurrent.futures import ThreadPoolExecutor
import threading

try:
    import nmap
    NMAP_AVAILABLE = True
except ImportError:
    NMAP_AVAILABLE = False


class NetworkScanner:
    def __init__(self):
        self.lock = threading.Lock()
        self.discovered_devices = []

    def ping_host(self, ip):
        """
        Simple ping test to check if host is alive
        """
        try:
            # Use ping command based on OS
            import platform
            param = "-n" if platform.system().lower() == "windows" else "-c"
            command = ["ping", param, "1", str(ip)]
            
            result = subprocess.run(command, capture_output=True, text=True, timeout=3)
            return result.returncode == 0
        except Exception:
            return False

    def get_hostname(self, ip):
        """
        Try to resolve hostname for IP address
        """
        try:
            hostname = socket.gethostbyaddr(str(ip))[0]
            return hostname
        except Exception:
            return str(ip)

    def scan_single_host(self, ip):
        """
        Scan a single host and gather basic information
        """
        ip_str = str(ip)
        
        if not self.ping_host(ip_str):
            return None

        device_info = {
            'ip_address': ip_str,
            'hostname': self.get_hostname(ip_str),
            'mac_address': '',
            'device_type': 'Unknown',
            'os_name': '',
            'os_version': '',
            'manufacturer': '',
            'model': '',
            'serial_number': ''
        }

        # Try to get more detailed info with nmap if available
        if NMAP_AVAILABLE:
            try:
                nm = nmap.PortScanner()
                nm.scan(ip_str, arguments='-O -sS --top-ports 100')
                
                if ip_str in nm.all_hosts():
                    host_info = nm[ip_str]
                    
                    # Get OS information
                    if 'osmatch' in host_info and host_info['osmatch']:
                        os_match = host_info['osmatch'][0]
                        device_info['os_name'] = os_match.get('name', '')
                        device_info['device_type'] = self.classify_device(os_match.get('name', ''))
                    
                    # Get MAC address if available
                    if 'addresses' in host_info and 'mac' in host_info['addresses']:
                        device_info['mac_address'] = host_info['addresses']['mac']
                        
                        # Try to identify manufacturer from MAC
                        mac = device_info['mac_address']
                        if mac:
                            device_info['manufacturer'] = self.get_mac_vendor(mac)

            except Exception as e:
                print(f"Nmap scan failed for {ip_str}: {e}", file=sys.stderr)

        return device_info

    def classify_device(self, os_name):
        """
        Classify device type based on OS name
        """
        os_name_lower = os_name.lower()
        
        if 'windows' in os_name_lower:
            return 'Windows Computer'
        elif 'linux' in os_name_lower:
            return 'Linux Computer'
        elif 'mac' in os_name_lower or 'darwin' in os_name_lower:
            return 'Mac Computer'
        elif 'cisco' in os_name_lower:
            return 'Cisco Device'
        elif 'router' in os_name_lower:
            return 'Router'
        elif 'switch' in os_name_lower:
            return 'Switch'
        elif 'printer' in os_name_lower:
            return 'Printer'
        else:
            return 'Network Device'

    def get_mac_vendor(self, mac_address):
        """
        Try to identify manufacturer from MAC address OUI
        """
        # This is a simplified version - in production you'd use a proper OUI database
        oui_map = {
            '00:50:56': 'VMware',
            '08:00:27': 'VirtualBox',
            '00:0C:29': 'VMware',
            '00:1B:21': 'Intel',
            '00:15:5D': 'Microsoft',
            '00:50:C2': 'IEEE Registration Authority',
        }
        
        if len(mac_address) >= 8:
            oui = mac_address[:8].upper()
            return oui_map.get(oui, 'Unknown')
        
        return 'Unknown'

    def scan_network_range(self, network_range, max_threads=50):
        """
        Scan a network range for live devices
        """
        try:
            network = ipaddress.ip_network(network_range, strict=False)
            
            print(f"Scanning network range: {network_range}", file=sys.stderr)
            print(f"Total hosts to scan: {network.num_addresses}", file=sys.stderr)
            
            # Use ThreadPoolExecutor for concurrent scanning
            with ThreadPoolExecutor(max_workers=max_threads) as executor:
                futures = []
                
                for ip in network.hosts():
                    future = executor.submit(self.scan_single_host, ip)
                    futures.append(future)
                
                # Collect results
                for future in futures:
                    try:
                        result = future.result(timeout=10)
                        if result:
                            with self.lock:
                                self.discovered_devices.append(result)
                                # Output device info immediately for real-time processing
                                print(json.dumps(result))
                                sys.stdout.flush()
                    except Exception as e:
                        print(f"Error processing scan result: {e}", file=sys.stderr)
            
            print(f"Scan completed. Found {len(self.discovered_devices)} devices.", file=sys.stderr)
            
        except Exception as e:
            print(f"Error scanning network range {network_range}: {e}", file=sys.stderr)
            sys.exit(1)


def main():
    """
    Main function to handle command line arguments and execute scan
    """
    if len(sys.argv) < 2:
        print("Usage: python network_scanner.py <network_range>", file=sys.stderr)
        print("Example: python network_scanner.py 192.168.1.0/24", file=sys.stderr)
        sys.exit(1)
    
    network_range = sys.argv[1]
    
    # Validate network range
    try:
        ipaddress.ip_network(network_range, strict=False)
    except ValueError as e:
        print(f"Invalid network range: {e}", file=sys.stderr)
        sys.exit(1)
    
    scanner = NetworkScanner()
    scanner.scan_network_range(network_range)


if __name__ == '__main__':
    main()
