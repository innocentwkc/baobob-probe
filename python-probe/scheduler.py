#!/usr/bin/env python3
"""
Baobob Probe Scheduler
Handles scheduled scanning tasks based on cron expressions
"""

import sys
import json
import sqlite3
import subprocess
import time
from datetime import datetime, timedelta
from pathlib import Path

try:
    import schedule
    from croniter import croniter
    SCHEDULE_AVAILABLE = True
except ImportError:
    SCHEDULE_AVAILABLE = False
    print("Warning: schedule/croniter not available. Install with: pip install schedule croniter", file=sys.stderr)

class ProbeScheduler:
    def __init__(self, db_path='../backend/database.db'):
        self.db_path = db_path
        self.running = False
        
    def get_active_schedules(self):
        """Get all active schedules from database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT id, name, scan_type, cron_expression, target_range, enabled
                FROM scan_schedules 
                WHERE enabled = 1
            """)
            
            schedules = []
            for row in cursor.fetchall():
                schedules.append({
                    'id': row[0],
                    'name': row[1],
                    'scan_type': row[2],
                    'cron_expression': row[3],
                    'target_range': row[4],
                    'enabled': row[5]
                })
                
            conn.close()
            return schedules
            
        except Exception as e:
            print(f"Error getting schedules: {e}", file=sys.stderr)
            return []
    
    def update_schedule_run_time(self, schedule_id, status='completed'):
        """Update schedule run time in database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Calculate next run time
            schedule_info = self.get_schedule_by_id(schedule_id)
            if schedule_info:
                cron = croniter(schedule_info['cron_expression'], datetime.now())
                next_run = cron.get_next(datetime)
                
                cursor.execute("""
                    UPDATE scan_schedules 
                    SET last_run = CURRENT_TIMESTAMP, next_run = ?
                    WHERE id = ?
                """, (next_run.isoformat(), schedule_id))
                
                conn.commit()
            
            conn.close()
            
        except Exception as e:
            print(f"Error updating schedule run time: {e}", file=sys.stderr)
    
    def get_schedule_by_id(self, schedule_id):
        """Get specific schedule by ID"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT id, name, scan_type, cron_expression, target_range
                FROM scan_schedules 
                WHERE id = ?
            """, (schedule_id,))
            
            row = cursor.fetchone()
            if row:
                schedule = {
                    'id': row[0],
                    'name': row[1],
                    'scan_type': row[2],
                    'cron_expression': row[3],
                    'target_range': row[4]
                }
                conn.close()
                return schedule
            
            conn.close()
            return None
            
        except Exception as e:
            print(f"Error getting schedule by ID: {e}", file=sys.stderr)
            return None
    
    def execute_scan(self, schedule):
        """Execute a scheduled scan"""
        print(f"Executing scheduled scan: {schedule['name']}", file=sys.stderr)
        
        try:
            scan_type = schedule['scan_type'].lower()
            target_range = schedule['target_range']
            
            if scan_type == 'network' or scan_type == 'network discovery':
                # Execute network scan
                script_path = Path(__file__).parent / 'network_scanner.py'
                cmd = ['python', str(script_path), target_range]
                
            elif scan_type == 'snmp':
                # Execute SNMP scan
                script_path = Path(__file__).parent / 'snmp_scanner.py'
                cmd = ['python', str(script_path), target_range]
                
            elif scan_type == 'wmi':
                # Execute WMI probe
                script_path = Path(__file__).parent / 'wmi_probe.py'
                cmd = ['python', str(script_path), target_range]
                
            else:
                print(f"Unknown scan type: {scan_type}", file=sys.stderr)
                return False
            
            # Execute the scan
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=3600)  # 1 hour timeout
            
            if result.returncode == 0:
                print(f"Scheduled scan completed successfully: {schedule['name']}", file=sys.stderr)
                self.update_schedule_run_time(schedule['id'], 'completed')
                return True
            else:
                print(f"Scheduled scan failed: {schedule['name']}", file=sys.stderr)
                print(f"Error output: {result.stderr}", file=sys.stderr)
                self.update_schedule_run_time(schedule['id'], 'failed')
                return False
                
        except subprocess.TimeoutExpired:
            print(f"Scheduled scan timed out: {schedule['name']}", file=sys.stderr)
            self.update_schedule_run_time(schedule['id'], 'timeout')
            return False
            
        except Exception as e:
            print(f"Error executing scheduled scan {schedule['name']}: {e}", file=sys.stderr)
            self.update_schedule_run_time(schedule['id'], 'error')
            return False
    
    def should_run_now(self, cron_expression, last_run=None):
        """Check if a schedule should run now based on cron expression"""
        try:
            if not croniter.is_valid(cron_expression):
                print(f"Invalid cron expression: {cron_expression}", file=sys.stderr)
                return False
            
            now = datetime.now()
            cron = croniter(cron_expression, now)
            
            # Get the previous scheduled time
            prev_time = cron.get_prev(datetime)
            
            # If we haven't run before, or if the previous scheduled time is after our last run
            if last_run is None:
                return True
                
            last_run_dt = datetime.fromisoformat(last_run.replace('Z', '+00:00')) if isinstance(last_run, str) else last_run
            
            # Check if we should have run since the last execution
            return prev_time > last_run_dt and (now - prev_time).total_seconds() < 3600  # Within 1 hour
            
        except Exception as e:
            print(f"Error checking schedule timing: {e}", file=sys.stderr)
            return False
    
    def check_and_run_schedules(self):
        """Check all schedules and run those that are due"""
        schedules = self.get_active_schedules()
        
        for schedule in schedules:
            try:
                # Get last run time from database
                conn = sqlite3.connect(self.db_path)
                cursor = conn.cursor()
                cursor.execute("SELECT last_run FROM scan_schedules WHERE id = ?", (schedule['id'],))
                row = cursor.fetchone()
                last_run = row[0] if row else None
                conn.close()
                
                if self.should_run_now(schedule['cron_expression'], last_run):
                    print(f"Running scheduled task: {schedule['name']}", file=sys.stderr)
                    self.execute_scan(schedule)
                    
            except Exception as e:
                print(f"Error processing schedule {schedule['name']}: {e}", file=sys.stderr)
    
    def run_daemon(self):
        """Run the scheduler as a daemon process"""
        if not SCHEDULE_AVAILABLE:
            print("Error: schedule library not available", file=sys.stderr)
            print("Install with: pip install schedule croniter", file=sys.stderr)
            return
            
        print("Starting Baobob Probe Scheduler...", file=sys.stderr)
        self.running = True
        
        # Check schedules every minute
        schedule.every(1).minutes.do(self.check_and_run_schedules)
        
        try:
            while self.running:
                schedule.run_pending()
                time.sleep(60)  # Check every minute
                
        except KeyboardInterrupt:
            print("\nScheduler stopped by user", file=sys.stderr)
            self.running = False
        except Exception as e:
            print(f"Scheduler error: {e}", file=sys.stderr)
            self.running = False
    
    def stop(self):
        """Stop the scheduler"""
        self.running = False

def main():
    if len(sys.argv) > 1 and sys.argv[1] == '--test':
        # Test mode - run schedules once and exit
        scheduler = ProbeScheduler()
        scheduler.check_and_run_schedules()
    else:
        # Daemon mode - run continuously
        scheduler = ProbeScheduler()
        scheduler.run_daemon()

if __name__ == "__main__":
    main()
