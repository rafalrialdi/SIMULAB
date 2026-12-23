import React, { useMemo } from "react";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";

const Reveal = React.memo(function Reveal({
  children,
  delay = 0,
  threshold = 0.15,
  reducedMotion = false,
  className = "",
  style,
}) {
  const [ref, visible] = useInViewOnce(threshold, reducedMotion);

  const mergedStyle = useMemo(
    () => ({
      ...style,
      "--d": `${delay}ms`,
    }),
    [style, delay]
  );

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </div>
  );
});

export default Reveal;
