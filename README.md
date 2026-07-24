# PC Wake Control

Next.js web app for remotely waking your PC via **ESP32 + MQTT (HiveMQ Cloud) + Wake-on-LAN**.

## Architecture

```
Phone / Browser
      ↓
Vercel (Next.js UI + API)
      ↓
HiveMQ Cloud MQTT
      ↓
ESP32 (home network)
      ↓
Wake-on-LAN Magic Packet
      ↓
PC turns on
```

## Features

- Cyberpunk dark UI with mobile support
- PIN protection (verified server-side)
- MQTT publish to `pc/wol` with payload `ON`
- Ready for Vercel deployment

## Local Development

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Fill in `.env.local`:

| Variable | Description |
|----------|-------------|
| `MQTT_HOST` | HiveMQ broker host |
| `MQTT_PORT` | `8883` for TLS MQTT |
| `MQTT_USERNAME` | HiveMQ username |
| `MQTT_PASSWORD` | HiveMQ password |
| `MQTT_TOPIC` | `pc/wol` |
| `MQTT_PAYLOAD` | `ON` |
| `WAKE_PIN` | Your unlock PIN (4-8 digits) |

3. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push this project to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add the same environment variables in **Project Settings → Environment Variables**
4. Deploy

## API

### `POST /api/verify`

Verifies PIN before showing the control button.

```json
{ "pin": "1234" }
```

### `POST /api/wake`

Verifies PIN and publishes wake signal to MQTT.

```json
{ "pin": "1234" }
```

## ESP32

Your ESP32 should subscribe to topic `pc/wol` and send a Wake-on-LAN packet when it receives `ON`.

## Security Notes

- Never commit `.env.local` or real credentials to Git
- Use a strong PIN and unique MQTT password
- Consider changing the PIN regularly
