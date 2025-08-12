#!/usr/bin/env python3
"""
WMI Probe Script for Windows System Information Gathering
Collects detailed system information using Windows Management Instrumentation (WMI)
"""

import sys
import json
import socket
import platform
from datetime import datetime

try:
    import wmi
    import psutil
    WMI_AVAILABLE = True
except ImportError:
    WMI_AVAILABLE = False


def get_system_info(target_ip=None):
    """
    Collect comprehensive system information using WMI
    """
    try:
        # Connect to WMI (local if no IP provided, remote if IP provided)
        if target_ip and target_ip != '127.0.0.1' and target_ip != 'localhost':
            try:
                c = wmi.WMI(computer=target_ip)
            except Exception as e:
                print(f"Error connecting to remote system {target_ip}: {e}", file=sys.stderr)
                return None
        else:
            c = wmi.WMI()
            target_ip = '127.0.0.1'
        
        device_info = {
            'ip_address': target_ip,
            'hostname': '',
            'mac_address': '',
            'device_type': 'Computer',
            'os_name': '',
            'os_version': '',
            'manufacturer': '',
            'model': '',
            'serial_number': '',
            'software': []
        }

        # Get computer system information
        for computer in c.Win32_ComputerSystem():
            device_info['hostname'] = computer.Name
            device_info['manufacturer'] = computer.Manufacturer or ''
            device_info['model'] = computer.Model or ''

        # Get operating system information
        for os in c.Win32_OperatingSystem():
            device_info['os_name'] = os.Caption or ''
            device_info['os_version'] = os.Version or ''

        # Get BIOS information for serial number
        for bios in c.Win32_BIOS():
            device_info['serial_number'] = bios.SerialNumber or ''

        # Get network adapter information for MAC address
        for adapter in c.Win32_NetworkAdapterConfiguration():
            if adapter.IPEnabled and adapter.MACAddress:
                device_info['mac_address'] = adapter.MACAddress
                break

        # Get installed software
        software_list = []
        try:
            for product in c.Win32_Product():
                if product.Name:
                    software_list.append({
                        'name': product.Name,
                        'version': product.Version or '',
                        'publisher': product.Vendor or '',
                        'install_date': product.InstallDate or ''
                    })
        except Exception as e:
            print(f"Error getting software inventory: {e}", file=sys.stderr)
        
        device_info['software'] = software_list

        return device_info

    except Exception as e:
        print(f"Error collecting system information: {e}", file=sys.stderr)
        return None


def get_local_system_info():
    """
    Fallback method using psutil and platform for local system info
    """
    try:
        device_info = {
            'ip_address': '127.0.0.1',
            'hostname': socket.gethostname(),
            'mac_address': '',
            'device_type': 'Computer',
            'os_name': platform.system() + ' ' + platform.release(),
            'os_version': platform.version(),
            'manufacturer': '',
            'model': '',
            'serial_number': '',
            'software': []
        }

        # Get network interfaces for MAC address
        try:
            interfaces = psutil.net_if_addrs()
            for interface_name, addresses in interfaces.items():
                for addr in addresses:
                    if addr.family == psutil.AF_LINK and addr.address != '00:00:00:00:00:00':
                        device_info['mac_address'] = addr.address
                        break
                if device_info['mac_address']:
                    break
        except Exception:
            pass

        return device_info

    except Exception as e:
        print(f"Error collecting local system information: {e}", file=sys.stderr)
        return None


def main():
    """
    Main function to handle command line arguments and execute probe
    """
    target_ip = None
    if len(sys.argv) > 1:
        target_ip = sys.argv[1]

    # Check if we're on Windows and WMI is available
    if platform.system() == 'Windows' and WMI_AVAILABLE:
        device_info = get_system_info(target_ip)
    else:
        if target_ip and target_ip not in ['127.0.0.1', 'localhost']:
            print("Remote WMI probing requires Windows and WMI module", file=sys.stderr)
            sys.exit(1)
        device_info = get_local_system_info()

    if device_info:
        # Output JSON for the Node.js backend to parse
        print(json.dumps(device_info, indent=2))
    else:
        print("Failed to collect system information", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
