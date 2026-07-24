import mqtt from "mqtt";

const CONNECT_TIMEOUT_MS = 15000;

export async function publishWakeSignal(): Promise<void> {
  const host = process.env.MQTT_HOST;
  const port = process.env.MQTT_PORT ?? "8883";
  const username = process.env.MQTT_USERNAME;
  const password = process.env.MQTT_PASSWORD;
  const topic = process.env.MQTT_TOPIC ?? "pc/wol";
  const payload = process.env.MQTT_PAYLOAD ?? "ON";

  if (!host || !username || !password) {
    throw new Error("MQTT configuration is incomplete");
  }

  const url = `mqtts://${host}:${port}`;

  return new Promise((resolve, reject) => {
    const client = mqtt.connect(url, {
      username,
      password,
      connectTimeout: 10000,
      reconnectPeriod: 0,
    });

    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      client.end(true);
      if (error) reject(error);
      else resolve();
    };

    const timeout = setTimeout(() => {
      finish(new Error("MQTT connection timed out"));
    }, CONNECT_TIMEOUT_MS);

    client.on("connect", () => {
      client.publish(topic, payload, { qos: 1 }, (err) => {
        finish(err ?? undefined);
      });
    });

    client.on("error", (err) => {
      finish(err);
    });
  });
}
