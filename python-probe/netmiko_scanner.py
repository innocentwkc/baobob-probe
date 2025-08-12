#!/usr/bin/env python3
"""
Netmiko Network Device Scanner
Connects to network devices using SSH/Telnet to gather detailed information
"""

import sys
import json
import re
from concurrent.futures import ThreadPoolExecutor
import threading

try:
    from netmiko import ConnectHandler
    from netmiko.exceptions import NetmikoTimeoutException, NetmikoAuthenticationException
    NETMIKO_AVAILABLE = True
except ImportError:
    NETMIKO_AVAILABLE = False


class NetmikoScanner:
    def __init__(self):
        self.lock = threading.Lock()
        self.scanned_devices = []

    def scan_cisco_device(self, connection):
        """
        Gather information from Cisco devices
        """
        device_info = {}
        
        try:
            # Get hostname
            output = connection.send_command('show running-config | include hostname')
            hostname_match = re.search(r'hostname\s+(\S+)', output)
            device_info['hostname'] = hostname_match.group(1) if hostname_match else 'Unknown'
            
            # Get version information
            version_output = connection.send_command('show version')
            
            # Parse IOS version
            ios_match = re.search(r'Cisco IOS.*Version\s+([^,\s]+)', version_output)
            device_info['ios_version'] = ios_match.group(1) if ios_match else 'Unknown'
            
            # Parse model
            model_patterns = [
                r'cisco\s+(\S+)\s+\(',
                r'Model number\s*:\s*(\S+)',
                r'Hardware:\s+(\S+)'
            ]
            
            for pattern in model_patterns:
                model_match = re.search(pattern, version_output, re.IGNORECASE)
                if model_match:
                    device_info['model'] = model_match.group(1)
                    break
            else:
                device_info['model'] = 'Unknown'
            
            # Parse uptime
            uptime_match = re.search(r'uptime is\s+(.+)', version_output)
            device_info['uptime'] = uptime_match.group(1) if uptime_match else 'Unknown'
            
            # Get interface information
            interface_output = connection.send_command('show ip interface brief')
            interfaces = []
            
            for line in interface_output.split('\n')[1:]:  # Skip header
                if line.strip():
                    parts = line.split()
                    if len(parts) >= 6:
                        interfaces.append({
                            'name': parts[0],
                            'ip': parts[1] if parts[1] != 'unassigned' else '',
                            'status': parts[4],
                            'protocol': parts[5]
                        })
            
            device_info['interfaces'] = interfaces
            
        except Exception as e:
            print(f"Error gathering Cisco device info: {e}", file=sys.stderr)
        
        return device_info

    def scan_juniper_device(self, connection):
        """
        Gather information from Juniper devices
        """
        device_info = {}
        
        try:
            # Get hostname
            hostname_output = connection.send_command('show configuration system host-name')
            hostname_match = re.search(r'host-name\s+(\S+)', hostname_output)
            device_info['hostname'] = hostname_match.group(1) if hostname_match else 'Unknown'
            
            # Get version information
            version_output = connection.send_command('show version')
            
            # Parse Junos version
            junos_match = re.search(r'Junos:\s+([^\s\[]+)', version_output)
            device_info['ios_version'] = junos_match.group(1) if junos_match else 'Unknown'
            
            # Parse model
            model_match = re.search(r'Model:\s+(\S+)', version_output)
            device_info['model'] = model_match.group(1) if model_match else 'Unknown'
            
            # Get interface information
            interface_output = connection.send_command('show interfaces terse')
            interfaces = []
            
            for line in interface_output.split('\n'):
                if re.match(r'^[a-zA-Z]', line):  # Interface lines start with letters
                    parts = line.split()
                    if len(parts) >= 3:
                        interfaces.append({
                            'name': parts[0],
                            'admin_status': parts[1],
                            'link_status': parts[2],
                            'description': ' '.join(parts[3:]) if len(parts) > 3 else ''
                        })
            
            device_info['interfaces'] = interfaces
            
        except Exception as e:
            print(f"Error gathering Juniper device info: {e}", file=sys.stderr)
        
        return device_info

    def scan_generic_device(self, connection, device_type):
        """
        Gather basic information from generic network devices
        """
        device_info = {}
        
        try:
            if device_type in ['cisco_ios', 'cisco_xe', 'cisco_xr']:
                return self.scan_cisco_device(connection)
            elif device_type in ['juniper', 'juniper_junos']:
                return self.scan_juniper_device(connection)
            else:
                # Generic commands that might work on various devices
                try:
                    version_output = connection.send_command('show version')
                    device_info['version_output'] = version_output[:500]  # Truncate for storage
                except:
                    pass
                
                try:
                    hostname_output = connection.send_command('show running-config | include hostname')
                    if not hostname_output:
                        hostname_output = connection.send_command('show configuration | match host-name')
                    device_info['hostname_output'] = hostname_output
                except:
                    pass
        
        except Exception as e:
            print(f"Error gathering generic device info: {e}", file=sys.stderr)
        
        return device_info

    def scan_device(self, device_config):
        """
        Connect to and scan a single network device
        """
        try:
            # Prepare connection parameters
            device = {
                'device_type': device_config.get('device_type', 'cisco_ios'),
                'host': device_config['ip'],
                'username': device_config.get('username', ''),
                'password': device_config.get('password', ''),
                'port': device_config.get('port', 22),
                'timeout': device_config.get('timeout', 10),
                'session_timeout': device_config.get('session_timeout', 30)
            }
            
            # Optional parameters
            if device_config.get('secret'):
                device['secret'] = device_config['secret']
            if device_config.get('verbose'):
                device['verbose'] = device_config['verbose']
            
            print(f"Connecting to {device['host']}...", file=sys.stderr)
            
            # Establish connection
            with ConnectHandler(**device) as connection:
                device_info = {
                    'ip_address': device['host'],
                    'hostname': device['host'],  # Default to IP
                    'device_type': device_config.get('device_type', 'Network Device'),
                    'vendor': self.get_vendor_from_device_type(device['device_type']),
                    'model': 'Unknown',
                    'ios_version': 'Unknown',
                    'uptime': 'Unknown',
                    'interfaces': []
                }
                
                # Get device-specific information
                detailed_info = self.scan_generic_device(connection, device['device_type'])
                device_info.update(detailed_info)
                
                with self.lock:
                    self.scanned_devices.append(device_info)
                    # Output device info immediately
                    print(json.dumps(device_info))
                    sys.stdout.flush()
                
                print(f"Successfully scanned {device['host']}", file=sys.stderr)
                return device_info
                
        except NetmikoAuthenticationException:
            print(f"Authentication failed for {device_config['ip']}", file=sys.stderr)
        except NetmikoTimeoutException:
            print(f"Connection timeout for {device_config['ip']}", file=sys.stderr)
        except Exception as e:
            print(f"Error scanning {device_config['ip']}: {e}", file=sys.stderr)
        
        return None

    def get_vendor_from_device_type(self, device_type):
        """
        Map device type to vendor
        """
        vendor_map = {
            'cisco_ios': 'Cisco',
            'cisco_xe': 'Cisco',
            'cisco_xr': 'Cisco',
            'cisco_asa': 'Cisco',
            'juniper': 'Juniper',
            'juniper_junos': 'Juniper',
            'arista_eos': 'Arista',
            'hp_comware': 'HP',
            'hp_procurve': 'HP',
            'fortinet': 'Fortinet',
            'paloalto_panos': 'Palo Alto Networks'
        }
        
        return vendor_map.get(device_type, 'Unknown')

    def scan_devices(self, devices_config, max_threads=5):
        """
        Scan multiple network devices concurrently
        """
        if not NETMIKO_AVAILABLE:
            print("Netmiko is not available. Please install it with: pip install netmiko", file=sys.stderr)
            return
        
        print(f"Starting scan of {len(devices_config)} devices...", file=sys.stderr)
        
        # Use ThreadPoolExecutor for concurrent scanning
        with ThreadPoolExecutor(max_workers=max_threads) as executor:
            futures = []
            
            for device_config in devices_config:
                future = executor.submit(self.scan_device, device_config)
                futures.append(future)
            
            # Wait for all scans to complete
            for future in futures:
                try:
                    future.result(timeout=60)  # 1 minute timeout per device
                except Exception as e:
                    print(f"Device scan failed: {e}", file=sys.stderr)
        
        print(f"Netmiko scan completed. Scanned {len(self.scanned_devices)} devices successfully.", file=sys.stderr)


def main():
    """
    Main function to handle command line arguments and execute scan
    """
    if len(sys.argv) < 2:
        print("Usage: python netmiko_scanner.py <devices_json>", file=sys.stderr)
        print("Example devices_json: '[{\"ip\":\"192.168.1.1\",\"device_type\":\"cisco_ios\",\"username\":\"admin\",\"password\":\"password\"}]'", file=sys.stderr)
        sys.exit(1)
    
    try:
        devices_json = sys.argv[1]
        devices_config = json.loads(devices_json)
        
        if not isinstance(devices_config, list):
            print("Devices configuration must be a JSON array", file=sys.stderr)
            sys.exit(1)
        
        scanner = NetmikoScanner()
        scanner.scan_devices(devices_config)
        
    except json.JSONDecodeError as e:
        print(f"Invalid JSON configuration: {e}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
