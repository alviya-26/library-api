// For testing whether node server can handle 1000 responses at same time
// It can!!!
import { createConnection } from 'net';

const TOTAL = 5000;
let completed = 0;
let successful = 0;
let failed = 0;

const start = Date.now();

for (let i = 0; i < TOTAL; i++) {
    const socket = createConnection({
        host: '127.0.0.1',
        port: 3000
    });

    socket.on('connect', () => {
        successful++;
        socket.destroy();
    });

    socket.on('error', (err) => {
        failed++;

        if (err.code !== 'ECONNREFUSED') {
            console.log('Other error:', err.code);
        }
    });

    socket.on('close', () => {
        completed++;

        if (completed === TOTAL) {
            console.log('');
            console.log('Finished');
            console.log('Total:', TOTAL);
            console.log('Successful:', successful);
            console.log('Failed:', failed);
            console.log('Time:', Date.now() - start, 'ms');
        }
    });
}