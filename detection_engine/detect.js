import amqplib from "amqplib";

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "security_events";
  await channel.assertQueue(queue);

  console.log("🧠 Detection engine listening...");

  channel.consume(queue, msg => {
    const event = JSON.parse(msg.content.toString());

    console.log("📡 Received:", event.eventType);

    if (event.severity <= 2) {
      console.log("🚨 Incident detected:", event.eventType);
    }

    channel.ack(msg);
  });
}

start();
