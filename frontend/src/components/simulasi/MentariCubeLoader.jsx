import React from "react";

const MentariCubeLoader = React.memo(function MentariCubeLoader({ subtitle }) {
  return (
    <div className="sim-panel sim-loader-panel" role="status" aria-live="polite">
      <div className="mentari-cube-stage" aria-hidden="true">
        <div className="mentari-spinner">
          <div />
          <div />
          <div />
          <div />
          <div />
          <div />
        </div>
      </div>

      <div className="mentari-scanner">
        <span>Menunggu...</span>
      </div>

      {subtitle && <p className="sim-loader-sub">{subtitle}</p>}
    </div>
  );
});

export default MentariCubeLoader;
