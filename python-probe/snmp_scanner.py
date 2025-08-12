#!/usr/bin/env python3
"""
SNMP Scanner for Network Device Discovery
Discovers and gathers information from SNMP-enabled devices
"""

import sys
import json
import socket
import ipaddress
from datetime import datetime

try:
    from pysnmp.hlapi import *
    SNMP_AVAILABLE = True
except ImportError:
    SNMP_AVAILABLE = False
    print("Warning: pysnmp not available. Install with: pip install pysnmp", file=sys.stderr)

# Common SNMP OIDs
SNMP_OIDS = {
    'sysDescr': '1.3.6.1.2.1.1.1.0',
    'sysObjectID': '1.3.6.1.2.1.1.2.0', 
    'sysUpTime': '1.3.6.1.2.1.1.3.0',
    'sysContact': '1.3.6.1.2.1.1.4.0',
    'sysName': '1.3.6.1.2.1.1.5.0',
    'sysLocation': '1.3.6.1.2.1.1.6.0',
    'sysServices': '1.3.6.1.2.1.1.7.0',
    'ifNumber': '1.3.6.1.2.1.2.1.0',
    'ifTable': '1.3.6.1.2.1.2.2.1',
    'ipAdEntAddr': '1.3.6.1.2.1.4.20.1.1',
    'ipRouteTable': '1.3.6.1.2.1.4.21.1',
}

def snmp_get(target_ip, community='public', oid=None, version=2):
    """
    Perform SNMP GET request
    """
    if not SNMP_AVAILABLE:
        return None
        
    try:
        if version == 1:
            version_obj = CommunityData(community, mpModel=0)
        else:
            version_obj = CommunityData(community, mpModel=1)
            
        for (errorIndication, errorStatus, errorIndex, varBinds) in getCmd(
            SnmpEngine(),
            version_obj,
            UdpTransportTarget((target_ip, 161)),
            ContextData(),
            ObjectType(ObjectIdentity(oid)),
            lexicographicMode=False):
            
            if errorIndication:
                print(f"SNMP Error: {errorIndication}", file=sys.stderr)
                return None
                
            if errorStatus:
                print(f"SNMP Error: {errorStatus.prettyPrint()} at {errorIndex and varBinds[int(errorIndex) - 1][0] or '?'}", file=sys.stderr)
                return None
                
            for varBind in varBinds:
                return str(varBind[1])
                
    except Exception as e:
        print(f"SNMP GET error for {target_ip}: {e}", file=sys.stderr)
        return None

def snmp_walk(target_ip, community='public', oid=None, version=2):
    """
    Perform SNMP WALK request
    """
    if not SNMP_AVAILABLE:
        return []
        
    results = []
    try:
        if version == 1:
            version_obj = CommunityData(community, mpModel=0)
        else:
            version_obj = CommunityData(community, mpModel=1)
            
        for (errorIndication, errorStatus, errorIndex, varBinds) in nextCmd(
            SnmpEngine(),
            version_obj,
            UdpTransportTarget((target_ip, 161)),
            ContextData(),
            ObjectType(ObjectIdentity(oid)),
            lexicographicMode=False,
            maxRows=50):  # Limit to prevent excessive data
            
            if errorIndication:
                break
                
            if errorStatus:
                break
                
            for varBind in varBinds:
                results.append({
                    'oid': str(varBind[0]),
                    'value': str(varBind[1])
                })
                
    except Exception as e:
        print(f"SNMP WALK error for {target_ip}: {e}", file=sys.stderr)
        
    return results

def get_snmp_device_info(target_ip, community='public', version=2):
    """
    Gather comprehensive SNMP device information
    """
    device_info = {
        'ip_address': target_ip,
        'hostname': '',
        'device_type': 'Network Device',
        'snmp_info': {},
        'interfaces': [],
        'discovered_at': datetime.now().isoformat()
    }
    
    # Get basic system information
    for name, oid in SNMP_OIDS.items():
        if name in ['ifTable', 'ipAdEntAddr', 'ipRouteTable']:
            continue  # Skip table OIDs for basic info
            
        value = snmp_get(target_ip, community, oid, version)
        if value:
            device_info['snmp_info'][name] = value
            
            # Set specific fields
            if name == 'sysName':
                device_info['hostname'] = value
            elif name == 'sysDescr':
                # Try to determine device type from description
                desc_lower = value.lower()
                if 'cisco' in desc_lower:
                    device_info['device_type'] = 'Cisco Device'
                elif 'juniper' in desc_lower:
                    device_info['device_type'] = 'Juniper Device'
                elif 'hp' in desc_lower or 'hewlett' in desc_lower:
                    device_info['device_type'] = 'HP Device'
                elif 'switch' in desc_lower:
                    device_info['device_type'] = 'Network Switch'
                elif 'router' in desc_lower:
                    device_info['device_type'] = 'Network Router'
                elif 'firewall' in desc_lower:
                    device_info['device_type'] = 'Firewall'
    
    # Get interface information
    interface_data = snmp_walk(target_ip, community, SNMP_OIDS['ifTable'], version)
    if interface_data:
        # Parse interface table (simplified)
        interfaces = {}
        for item in interface_data:
            oid_parts = item['oid'].split('.')
            if len(oid_parts) >= 2:
                column = oid_parts[-2]
                index = oid_parts[-1]
                
                if index not in interfaces:
                    interfaces[index] = {}
                    
                # Map common interface columns
                if column == '2':  # ifDescr
                    interfaces[index]['description'] = item['value']
                elif column == '3':  # ifType
                    interfaces[index]['type'] = item['value']
                elif column == '5':  # ifSpeed
                    interfaces[index]['speed'] = item['value']
                elif column == '8':  # ifOperStatus
                    status_map = {'1': 'up', '2': 'down', '3': 'testing'}
                    interfaces[index]['status'] = status_map.get(item['value'], 'unknown')
                elif column == '10':  # ifInOctets
                    interfaces[index]['in_octets'] = item['value']
                elif column == '16':  # ifOutOctets
                    interfaces[index]['out_octets'] = item['value']
        
        # Convert to list format
        for idx, interface in interfaces.items():
            interface['index'] = idx
            device_info['interfaces'].append(interface)
    
    return device_info

def scan_snmp_range(network_range, community='public', version=2, timeout=2):
    """
    Scan a network range for SNMP-enabled devices
    """
    if not SNMP_AVAILABLE:
        print("SNMP scanning not available - pysnmp not installed", file=sys.stderr)
        return []
        
    discovered_devices = []
    
    try:
        network = ipaddress.ip_network(network_range, strict=False)
        print(f"Scanning {network_range} for SNMP devices...", file=sys.stderr)
        
        for ip in network.hosts():
            ip_str = str(ip)
            
            # Test SNMP connectivity with a simple GET
            sys_name = snmp_get(ip_str, community, SNMP_OIDS['sysName'], version)
            if sys_name:
                print(f"Found SNMP device: {ip_str}", file=sys.stderr)
                device_info = get_snmp_device_info(ip_str, community, version)
                discovered_devices.append(device_info)
                
                # Output device info immediately for real-time processing
                print(json.dumps(device_info))
                sys.stdout.flush()
            
            # Limit scan to prevent overwhelming the network
            if len(discovered_devices) >= 50:
                print(f"Scan limit reached (50 devices)", file=sys.stderr)
                break
                
    except Exception as e:
        print(f"Error scanning SNMP range {network_range}: {e}", file=sys.stderr)
        
    return discovered_devices

def main():
    if len(sys.argv) < 2:
        print("Usage: python snmp_scanner.py <network_range> [community] [version]", file=sys.stderr)
        print("Example: python snmp_scanner.py 192.168.1.0/24 public 2", file=sys.stderr)
        sys.exit(1)
    
    network_range = sys.argv[1]
    community = sys.argv[2] if len(sys.argv) > 2 else 'public'
    version = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    
    if not SNMP_AVAILABLE:
        print("Error: pysnmp library not available", file=sys.stderr)
        print("Install with: pip install pysnmp", file=sys.stderr)
        sys.exit(1)
    
    devices = scan_snmp_range(network_range, community, version)
    
    # Final summary
    print(f"\nSNMP scan completed. Found {len(devices)} devices.", file=sys.stderr)

if __name__ == "__main__":
    main()
