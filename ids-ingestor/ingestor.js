import fs from "fs";
import amqplib from "amqplib";

const file = "/var/log/suricata/eve.json";
let fileSize = 0;

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "security_events";
  await channel.assertQueue(queue);

  function normalize(event) {
    return {
      source: "network_ids",
      eventType: event.alert?.signature,
      severity: event.alert?.severity,
      srcIp: event.src_ip,
      destIp: event.dest_ip,
      timestamp: event.timestamp
    };
  }

  setInterval(() => {
    const stats = fs.statSync(file);

    if (stats.size > fileSize) {
      const stream = fs.createReadStream(file, {
        start: fileSize,
        end: stats.size
      });

      stream.on("data", chunk => {
        const lines = chunk.toString().split("\n");

        lines.forEach(line => {
          if (!line) return;

          try {
            const raw = JSON.parse(line);

            if (raw.event_type === "alert") {
              const event = normalize(raw);

              channel.sendToQueue(queue, Buffer.from(JSON.stringify(event)));

              console.log("📤 Sent event to queue");
            }
          } catch {}
        });
      });

      fileSize = stats.size;
    }
  }, 1000);
}

start();
