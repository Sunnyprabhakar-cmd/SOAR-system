import amqplib from "amqplib";
import fs from "fs";

const knowledgeFile = "knowledge.json";

function saveKnowledge(entry) {
  const data = JSON.parse(fs.readFileSync(knowledgeFile));
  data.push(entry);
  fs.writeFileSync(knowledgeFile, JSON.stringify(data, null, 2));
}

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "approved_actions";

  await channel.assertQueue(queue);

  console.log("🧬 Learning engine running...");

  channel.consume(queue, msg => {
    const decision = JSON.parse(msg.content.toString());

    const knowledge = {
      eventType: decision.event.eventType,
      action: decision.action,
      risk: decision.risk,
      timestamp: new Date().toISOString()
    };

    saveKnowledge(knowledge);

    console.log("📚 Learned from incident:", knowledge.eventType);

    channel.ack(msg);
  });
}

start();
