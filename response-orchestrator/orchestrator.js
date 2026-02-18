import amqplib from "amqplib";

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const queue = "playbook_decisions";

  await channel.assertQueue(queue);

  console.log("⚙️ Response orchestrator running...");

  channel.consume(queue, msg => {
    const decision = JSON.parse(msg.content.toString());

    const { action, event } = decision;

    switch (action) {

      case "log":
        console.log("📝 Logging incident:", event.eventType);
        break;

      case "alert":
        console.log("🔔 Alert triggered for:", event.eventType);
        break;

      case "block_ip":
        console.log("🚫 Blocking IP:", event.srcIp);
        // Later: firewall command
        break;

      case "manual_approval":
        console.log("🧑‍💻 Waiting for manual approval:", event.eventType);
        break;

      case "notify_unknown":
        console.log("❓ Unknown attack — notify analyst");
        break;

      default:
        console.log("⚠️ No action defined");
    }

    channel.ack(msg);
  });
}

start();
