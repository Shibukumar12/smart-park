import React, { useEffect, useState } from 'react';
import { animate } from 'framer-motion';

const AnimatedCounter = ({ from = 0, to, duration = 1.5 }) => {
  const [count, setCount] = useState(from);

  useEffect(() => {
    const controls = animate(from, to, {
      duration,
      onUpdate(value) {
        setCount(Math.floor(value));
      },
    });
    return () => controls.stop();
  }, [from, to, duration]);

  return <span>{count}</span>;
};

export default AnimatedCounter;
