import React from 'react';

/**
 * Jarvis/Siri tarzı animasyonlu asistan objesi.
 * state: idle | listening | working | writing | speaking
 *  - idle     : sakin süzülen yumuşak küre
 *  - listening: mikrofondan dinlerken dışarı doğru yayılan halkalar
 *  - working  : düşünürken yörüngede dönen halkalar + parçacıklar
 *  - writing  : yazarken küre sohbet balonuna dönüşür, üç nokta yanıp söner
 *  - speaking : konuşurken ses dalgası gibi nabız atar
 */
function AssistantOrb({ state = 'idle', size = 200 }) {
  return (
    <div
      className={`orb-wrap orb-state-${state}`}
      style={{ width: size, height: size }}
      aria-label={`Asistan durumu: ${state}`}
    >
      <div className="orb-core" />
      <div className="orb-glow" />
      <div className="orb-ring orb-ring-1" />
      <div className="orb-ring orb-ring-2" />
      <div className="orb-ring orb-ring-3" />
      <div className="orb-satellite" />
      <div className="orb-dots">
        <span />
        <span />
        <span />
      </div>
      <div className="orb-waves">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export default React.memo(AssistantOrb);
