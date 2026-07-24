import url from "url";
// Suppress Node.js url.parse deprecation warning caused by MQTT.js v5
if (url && typeof url.parse === "function") {
  const originalParse: any = url.parse;
  // @ts-ignore
  url.parse = function (urlString: any, parseQueryString: any, slashesDenoteHost: any) {
    const emitWarning = process.emitWarning;
    // @ts-ignore
    process.emitWarning = () => {};
    try {
      return originalParse.call(url, urlString, parseQueryString, slashesDenoteHost);
    } finally {
      process.emitWarning = emitWarning;
    }
  };
}

import mqtt, { type MqttClient } from "mqtt";
import type { PcMetrics } from "@/types/pc";

const CONNECT_TIMEOUT_MS = 15000;
const STATUS_TIMEOUT_MS = 6000;

interface MqttCredentials {
  host: string;
  port: number;
  username: string;
  password: string;
}

function getMqttCredentials(): MqttCredentials {
  const host = process.env.MQTT_HOST;
  const username = process.env.MQTT_USERNAME;
  const password = process.env.MQTT_PASSWORD;
  const port = Number(process.env.MQTT_PORT ?? "8883");

  if (!host || !username || !password) {
    throw new Error("MQTT configuration is incomplete");
  }

  return { host, port, username, password };
}

function createMqttClient(): MqttClient {
  const { host, port, username, password } = getMqttCredentials();
  const isWs = port === 8884;

  return mqtt.connect({
    host,
    port,
    protocol: isWs ? "wss" : "mqtts",
    path: isWs ? "/mqtt" : undefined,
    username,
    password,
    connectTimeout: 10000,
    reconnectPeriod: 0,
  });
}

function num(value: unknown): number | undefined {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function parseStatusPayload(payload: Buffer | string): PcMetrics | null {
  const text = payload.toString().trim();
  if (!text) return null;

  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    return normalizeMetrics(raw);
  } catch {
    const timestamp = Number(text);
    if (Number.isFinite(timestamp)) {
      return { heartbeat: timestamp };
    }
    return null;
  }
}

export function normalizeMetrics(raw: Record<string, unknown>): PcMetrics {
  const heartbeat =
    num(raw.heartbeat) ??
    num(raw.timestamp) ??
    num(raw.time) ??
    num(raw.ts);

  return {
    heartbeat,
    pcName: str(raw.pcName) ?? str(raw.name) ?? str(raw.hostname),
    cpu: num(raw.cpu) ?? num(raw.cpuUsage),
    ram: num(raw.ram) ?? num(raw.ramUsage) ?? num(raw.memory),
    disk: num(raw.disk) ?? num(raw.diskUsage),
    uptime: num(raw.uptime),
    cpuTemp: num(raw.cpuTemp) ?? num(raw.cpu_temp),
    gpuTemp: num(raw.gpuTemp) ?? num(raw.gpu_temp),
    gpuUsage: num(raw.gpuUsage) ?? num(raw.gpu),
    vramUsage: num(raw.vramUsage) ?? num(raw.vram),
    gpuFanSpeed: num(raw.gpuFanSpeed) ?? num(raw.gpu_fan),
    internetSpeed: num(raw.internetSpeed) ?? num(raw.download),
    networkPing: num(raw.networkPing) ?? num(raw.ping),
    publicIp: str(raw.publicIp) ?? str(raw.public_ip),
    privateIp: str(raw.privateIp) ?? str(raw.private_ip) ?? str(raw.localIp),
  };
}

export async function publishWakeSignal(): Promise<void> {
  const topic = process.env.MQTT_TOPIC ?? "pc/wol";
  const payload = process.env.MQTT_PAYLOAD ?? "ON";

  return new Promise((resolve, reject) => {
    const client = createMqttClient();
    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      client.end(true);
      if (error) {
        console.error("MQTT wake publish error:", error);
        reject(error);
      } else {
        console.log("MQTT wake signal published successfully.");
        resolve();
      }
    };

    const timeout = setTimeout(() => {
      console.error(`MQTT wake connection timed out after ${CONNECT_TIMEOUT_MS}ms`);
      finish(new Error("MQTT connection timed out"));
    }, CONNECT_TIMEOUT_MS);

    client.on("connect", () => {
      console.log(`Connected to MQTT broker. Publishing wake signal to topic "${topic}"...`);
      client.publish(topic, payload, { qos: 1 }, (err) => {
        finish(err ?? undefined);
      });
    });

    client.on("error", (err) => {
      finish(err);
    });
  });
}

export async function fetchStatusFromMqtt(): Promise<PcMetrics | null> {
  const statusTopic = process.env.MQTT_STATUS_TOPIC ?? "pc/status";
  const heartbeatTopic = process.env.MQTT_HEARTBEAT_TOPIC ?? "pc/heartbeat";
  const topics = [...new Set([statusTopic, heartbeatTopic])];

  return new Promise((resolve) => {
    const client = createMqttClient();
    let settled = false;
    let latest: PcMetrics | null = null;

    const finish = (result: PcMetrics | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      client.end(true);
      resolve(result);
    };

    const timeout = setTimeout(() => {
      console.warn(`MQTT status fetch timed out after ${STATUS_TIMEOUT_MS}ms. Returning last known status.`);
      finish(latest);
    }, STATUS_TIMEOUT_MS);

    client.on("connect", () => {
      console.log("Connected to MQTT broker for status. Subscribing to topics:", topics);
      topics.forEach((topic) => {
        client.subscribe(topic, { qos: 1 });
      });
    });

    client.on("message", (topic, payload) => {
      console.log(`Received message on topic "${topic}"`);
      const parsed = parseStatusPayload(payload);
      if (!parsed) return;

      if (topic === heartbeatTopic && parsed.heartbeat && !parsed.cpu) {
        latest = { ...latest, heartbeat: parsed.heartbeat };
      } else {
        latest = { ...latest, ...parsed };
      }

      if (latest.heartbeat) {
        console.log("Valid heartbeat received. Completing status fetch.");
        finish(latest);
      }
    });

    client.on("error", (err) => {
      console.error("MQTT status fetch connection error:", err);
      finish(latest);
    });
  });
}

export async function publishControlSignal(command: "OFF" | "RESTART" | "SLEEP" | "LOCK"): Promise<void> {
  const topic = process.env.MQTT_CONTROL_TOPIC ?? "pc/control";

  return new Promise((resolve, reject) => {
    const client = createMqttClient();
    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      client.end(true);
      if (error) {
        console.error(`MQTT control publish error for ${command}:`, error);
        reject(error);
      } else {
        console.log(`MQTT control signal "${command}" published successfully.`);
        resolve();
      }
    };

    const timeout = setTimeout(() => {
      console.error(`MQTT control connection timed out after ${CONNECT_TIMEOUT_MS}ms`);
      finish(new Error("MQTT connection timed out"));
    }, CONNECT_TIMEOUT_MS);

    client.on("connect", () => {
      console.log(`Connected to MQTT broker. Publishing control signal "${command}" to topic "${topic}"...`);
      client.publish(topic, command, { qos: 1 }, (err) => {
        finish(err ?? undefined);
      });
    });

    client.on("error", (err) => {
      finish(err);
    });
  });
}

