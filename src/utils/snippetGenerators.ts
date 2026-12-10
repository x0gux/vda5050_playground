/**
 * 코드 스니펫 생성 — Swagger 문서의 cURL/Python/C#/JavaScript 예시처럼
 * 각 토픽 페이지에서 발행(mosquitto_pub)·구독(mosquitto_sub) 4종 스니펫을 만든다.
 */

import { compactJson } from './format';

export interface Snippet {
  id: string;
  label: string;
  code: string;
}

const DEFAULT_BROKER = 'broker.example.com';

/** OUT 토픽 — 발행 스니펫 (Shell · Python · JavaScript · C#) */
export function publishSnippets(topic: string, payload: string, qos: number, brokerHost = DEFAULT_BROKER): Snippet[] {
  const compact = compactJson(payload);
  return [
    {
      id: 'shell',
      label: 'Shell',
      code: [
        `# mosquitto-cli — MQTT 3.1.1 발행`,
        `mosquitto_pub -h ${brokerHost} -p 1883 \\`,
        `  -t '${topic}' -q ${qos} \\`,
        `  -m '${compact.replace(/'/g, "'\\''")}'`,
      ].join('\n'),
    },
    {
      id: 'python',
      label: 'Python',
      code: [
        `# paho-mqtt — pip install paho-mqtt`,
        `import json`,
        ``,
        `import paho.mqtt.client as mqtt`,
        ``,
        `payload = json.loads("""`,
        compact,
        `""")`,
        ``,
        `client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)`,
        `client.connect("${brokerHost}", 1883, keepalive=60)`,
        `client.publish("${topic}", json.dumps(payload, separators=(",", ":")), qos=${qos})`,
        `client.loop_start()`,
        `client.disconnect()`,
      ].join('\n'),
    },
    {
      id: 'javascript',
      label: 'JavaScript',
      code: [
        `// mqtt.js — npm install mqtt`,
        `import mqtt from 'mqtt';`,
        ``,
        `const payload = ${compact};`,
        ``,
        `const client = mqtt.connect('ws://${brokerHost}:9001');`,
        `client.on('connect', () => {`,
        `  client.publish('${topic}', JSON.stringify(payload), { qos: ${qos}, retain: false });`,
        `  client.end();`,
        `});`,
      ].join('\n'),
    },
    {
      id: 'csharp',
      label: 'C#',
      code: [
        `// MQTTnet — dotnet add package MQTTnet`,
        `using MQTTnet;`,
        `using MQTTnet.Client;`,
        ``,
        `var payload = """`,
        compact,
        `""";`,
        ``,
        `var factory = new MqttFactory();`,
        `using var client = factory.CreateMqttClient();`,
        `await client.ConnectAsync(new MqttClientOptionsBuilder()`,
        `    .WithTcpServer("${brokerHost}", 1883)`,
        `    .Build());`,
        `await client.PublishStringAsync("${topic}", payload);`,
        `await client.DisconnectAsync();`,
      ].join('\n'),
    },
  ];
}

/** IN 토픽 — 구독 스니펫 */
export function subscribeSnippets(topic: string, brokerHost = DEFAULT_BROKER): Snippet[] {
  return [
    {
      id: 'shell',
      label: 'Shell',
      code: [
        `# mosquitto-cli — 토픽 구독`,
        `mosquitto_sub -h ${brokerHost} -p 1883 -v \\`,
        `  -t '${topic}'`,
      ].join('\n'),
    },
    {
      id: 'python',
      label: 'Python',
      code: [
        `# paho-mqtt — 로봇 보고 state 구독`,
        `import paho.mqtt.client as mqtt`,
        ``,
        `def on_message(client, userdata, message):`,
        `    print(message.topic, message.payload.decode())`,
        ``,
        `client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)`,
        `client.on_message = on_message`,
        `client.connect("${brokerHost}", 1883, keepalive=60)`,
        `client.subscribe("${topic}")`,
        `client.loop_forever()`,
      ].join('\n'),
    },
    {
      id: 'javascript',
      label: 'JavaScript',
      code: [
        `// mqtt.js — WebSocket 구독`,
        `import mqtt from 'mqtt';`,
        ``,
        `const client = mqtt.connect('ws://${brokerHost}:9001');`,
        `client.on('connect', () => client.subscribe('${topic}'));`,
        `client.on('message', (topic, payload) => {`,
        `  console.log(topic, payload.toString());`,
        `});`,
      ].join('\n'),
    },
    {
      id: 'csharp',
      label: 'C#',
      code: [
        `// MQTTnet — 토픽 구독`,
        `using MQTTnet;`,
        `using MQTTnet.Client;`,
        ``,
        `var factory = new MqttFactory();`,
        `using var client = factory.CreateMqttClient();`,
        `client.ApplicationMessageReceivedAsync += async eventArgument =>`,
        `{`,
        `    Console.WriteLine($"{eventArgument.ApplicationMessage.Topic}: " +`,
        `        eventArgument.ApplicationMessage.ConvertPayloadToString());`,
        `};`,
        `await client.ConnectAsync(new MqttClientOptionsBuilder()`,
        `    .WithTcpServer("${brokerHost}", 1883)`,
        `    .Build());`,
        `var subscribe = await client.SubscribeAsync("${topic}");`,
      ].join('\n'),
    },
  ];
}
