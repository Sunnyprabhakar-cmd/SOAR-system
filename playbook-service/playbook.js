import amqplib from "amqplib";
import fs from "fs";

const rules = JSON.parse(fs.readFileSync("playbook.json"));

function findRule(eventType) {
  return rules.find(rule =>
    eventType.toLowerCase().includes(rule.match.toLowerCase())
  );
}

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "security_events";
  const outputQueue = "playbook_decisions";

  await channel.assertQueue(queue);
  await channel.assertQueue(outputQueue);

  console.log("📖 Playbook engine running...");

  channel.consume(queue, msg => {
    const event = JSON.parse(msg.content.toString());

    const rule = findRule(event.eventType);

    const decision = {
      event,
      action: rule ? rule.action : "notify_unknown",
      risk: rule ? rule.risk : "unknown"
    };

    channel.sendToQueue(
      outputQueue,
      Buffer.from(JSON.stringify(decision))
    );

    console.log("📘 Decision:", decision.action);

    channel.ack(msg);
  });
}

start();
