// src/components/TestTimer.js
import React, { useEffect, useState } from 'react';
import './TestTimer.css';

const TestTimer = ({ duration = 900, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (timeLeft <= 0) {
      onExpire?.();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerId);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [onExpire]);

  // Determine color
  let colorClass = 'timer-green';
  if (timeLeft < 300) colorClass = 'timer-red';
  else if (timeLeft < 600) colorClass = 'timer-orange';

  // Format as MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className={`test-timer ${colorClass}`}>
      <span>Time Remaining: </span>
      <strong>{display}</strong>
    </div>
  );
};

export default TestTimer;