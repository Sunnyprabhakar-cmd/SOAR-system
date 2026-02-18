import amqplib from "amqplib";

function calculateRisk(decision) {
  if (decision.risk === "high") return 90;
  if (decision.risk === "medium") return 60;
  if (decision.risk === "low") return 20;
  return 50;
}

async function start() {
  const conn = await amqp.connect("amqp://localhost");
  const channel = await conn.createChannel();

  const inputQueue = "playbook_decisions";
  const orchestratorQueue = "approved_actions";
  const approvalQueue = "approval_requests";

  await channel.assertQueue(inputQueue);
  await channel.assertQueue(orchestratorQueue);
  await channel.assertQueue(approvalQueue);

  console.log("📊 Risk engine running...");

  channel.consume(inputQueue, msg => {
    const decision = JSON.parse(msg.content.toString());

    const score = calculateRisk(decision);

    decision.riskScore = score;

    if (score >= 80) {
      console.log("🛑 High risk → approval required");
      channel.sendToQueue(
        approvalQueue,
        Buffer.from(JSON.stringify(decision))
      );
    } else {
      console.log("✅ Auto approved");
      channel.sendToQueue(
        orchestratorQueue,
        Buffer.from(JSON.stringify(decision))
      );
    }

    channel.ack(msg);
  });
}

start();
