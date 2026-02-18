import amqplib from "amqplib";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function start() {
  const conn = await amqplib.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const approvalQueue = "approval_requests";
  const orchestratorQueue = "approved_actions";

  await channel.assertQueue(approvalQueue);
  await channel.assertQueue(orchestratorQueue);

  console.log("👨‍💻 Approval service running...");

  channel.consume(approvalQueue, msg => {
    const decision = JSON.parse(msg.content.toString());

    console.log("\n⚠️ Approval required for:", decision.event.eventType);

    rl.question("Approve action? (y/n): ", answer => {
      if (answer === "y") {
        channel.sendToQueue(
          orchestratorQueue,
          Buffer.from(JSON.stringify(decision))
        );
        console.log("✅ Approved");
      } else {
        console.log("❌ Rejected");
      }

      channel.ack(msg);
    });
  });
}

start();
