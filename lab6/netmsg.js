import net from 'node:net';

const HOST = '127.0.0.1';

export function sendCmd(port, cmd, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: HOST, port });
    let buf = '';

    const done = (err, res) => {
      socket.destroy();
      err ? reject(err) : resolve(res);
    };

    socket.setTimeout(timeoutMs);
    socket.setEncoding('utf8');
    socket.once('error', (err) => done(err));
    socket.once('timeout', () => done(new Error(`timeout :${port}`)));
    socket.on('data', (chunk) => {
      buf += chunk;
      const i = buf.indexOf('\n');
      if (i !== -1) done(null, buf.slice(0, i).trim());
    });

    socket.write(`${cmd}\n`);
  });
}

export const ping = async (port) => (await sendCmd(port, 'PING', 600).catch(() => '')) === 'PONG';

export function createLineServer(port, onCommand) {
  const server = net.createServer((socket) => {
    socket.setEncoding('utf8');
    let buf = '';

    socket.on('data', async (chunk) => {
      buf += chunk;
      for (let i = buf.indexOf('\n'); i !== -1; i = buf.indexOf('\n')) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line) continue;

        let { reply, exit } = await Promise.resolve()
          .then(() => onCommand(line))
          .catch((err) => ({ reply: `ERR ${err.message}`, exit: false }));

        if (!socket.destroyed) socket.write(`${reply}\n`);
        if (exit) {
          socket.end();
          server.close();
          return;
        }
      }
    });
  });

  return server.listen(port, HOST);
}
