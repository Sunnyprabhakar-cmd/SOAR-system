import fs from "fs";

const file = "/var/log/suricata/eve.json";
let fileSize = 0;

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
          const event = JSON.parse(line);

          if (event.event_type === "alert") {
            console.log("🚨 IDS Alert:", event.alert.signature);
          }
        } catch {}
      });
    });

    fileSize = stats.size;
  }
}, 1000);
