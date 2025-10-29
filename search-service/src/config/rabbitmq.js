import amqp from 'amqplib';
import logger from '../utils/logger.js';
import dotenv from "dotenv";

dotenv.config();

let connection = null;
let channel = null;
const EXCHANGE_NAME = 'post_exchange';

if(!process.env.RABBITMQ_URL) {
  logger.error('RABBITMQ_URL is not defined in environment variables');
  process.exit(1);
}

export async function connectToRabbitMQ() {
  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: false });
    logger.info('Connected to RabbitMQ');
    return channel;
  } catch (error) {
    logger.error('Error connecting to RabbitMQ:', error);
  }
}

export async function sendMessage(routingKey, message) {
  if (!channel) {
    await connectToRabbitMQ();
  }
  channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(JSON.stringify(message)));
  logger.info(`Message sent to exchange ${EXCHANGE_NAME} with routing key ${routingKey}`);
}

export async function receiveMessage(routingKey, callback) {
  if (!channel) {
    await connectToRabbitMQ();
  }
  const q = await channel.assertQueue('', { exclusive: true });
  await channel.bindQueue(q.queue, EXCHANGE_NAME, routingKey);
  channel.consume(q.queue, (msg) => {
    if (msg) {
      callback(JSON.parse(msg.content.toString()));
      channel.ack(msg);
    }
  });
  logger.info(`Subscribed to events with routing key: ${routingKey}`);
}