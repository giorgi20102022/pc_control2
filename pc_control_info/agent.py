import ssl
import json
import time

import paho.mqtt.client as mqtt

from config import *
from hardware import get_status
from commands import run


def on_connect(client, userdata, flags, rc, properties=None):
    print("Connected to HiveMQ")

    if rc == 0:
        print("MQTT Connected Successfully")
        client.subscribe(CONTROL_TOPIC)
        print(f"Subscribed to: {CONTROL_TOPIC}")
    else:
        print(f"MQTT Connection Failed: {rc}")


def on_message(client, userdata, msg):
    payload = msg.payload.decode().strip().upper()

    print(f"Received [{msg.topic}]: {payload}")

    run(payload)


client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)

client.username_pw_set(
    MQTT_USERNAME,
    MQTT_PASSWORD
)

client.tls_set(cert_reqs=ssl.CERT_NONE)
client.tls_insecure_set(True)

client.on_connect = on_connect
client.on_message = on_message

client.connect(
    MQTT_HOST,
    MQTT_PORT,
    keepalive=60
)

client.loop_start()

print("===================================")
print(" PC Agent Started")
print(" Publishing Status Every", UPDATE_INTERVAL, "seconds")
print("===================================")

while True:

    data = get_status()

    client.publish(
        STATUS_TOPIC,
        json.dumps(data),
        qos=1,
        retain=True    # <-- ეს არის ახალი
    )

    time.sleep(UPDATE_INTERVAL)