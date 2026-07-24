import psutil
import socket
import platform
import time

BOOT_TIME = psutil.boot_time()

def get_status():

    mem = psutil.virtual_memory()

    disks = {}

    for p in psutil.disk_partitions():
        try:
            usage = psutil.disk_usage(p.mountpoint)

            disks[p.device.replace("\\", "")] = {
                "used": usage.percent,
                "freeGB": round(usage.free / 1024**3, 2),
                "totalGB": round(usage.total / 1024**3, 2)
            }

        except:
            pass

    return {

        # Heartbeat
        "heartbeat": int(time.time()),

        # Online
        "online": True,

        # PC
        "hostname": socket.gethostname(),

        "os": platform.platform(),

        # CPU
        "cpuUsage": psutil.cpu_percent(interval=None),

        # RAM
        "ramUsage": mem.percent,

        "ramUsedGB": round(mem.used / 1024**3, 2),

        "ramAvailableGB": round(mem.available / 1024**3, 2),

        "ramTotalGB": round(mem.total / 1024**3, 2),

        # Uptime
        "uptime": int(time.time() - BOOT_TIME),

        # Disk
        "disk": disks
    }