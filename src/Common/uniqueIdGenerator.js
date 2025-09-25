let lastTimestamp = '';
let counter = 0;

function generateUniqueId(prefix = 'User') {
    const now = new Date();

    // Format date to YYYYMMDDHHMM (you can add seconds if needed)
    const timestamp =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0') +
    String(now.getHours()).padStart(2, '0') +
    String(now.getMinutes()).padStart(2, '0') +
    String(now.getSeconds()).padStart(2, '0'); // include seconds for more uniqueness

    if (timestamp === lastTimestamp) {
        counter++;
    } else {
        lastTimestamp = timestamp;
        counter = 1;
    }

    const paddedCounter = String(counter).padStart(3, '0');

    return `${prefix}${timestamp}${paddedCounter}`;
}

export default generateUniqueId;
