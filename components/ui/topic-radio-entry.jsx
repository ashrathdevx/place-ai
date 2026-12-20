/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/quick-panther-98
   MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */
import { Fragment, useId, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TopicRevealCard } from './topic-reveal-card.tsx';

function TopicSelector({ options }) {
  const groupName = useId();
  const [selectedIndex, select] = useState(-1);
  const selected = options[selectedIndex];
  return (
    <div className="vw-topic-preview-layout">
      <fieldset className="vw-topic-radio" aria-label="Choose a DSA topic">
        <legend>Choose a DSA topic</legend>
        <div className="vw-topic-radio__rows" style={{'--vw-radio-count': options.length}}>
          {options.map((topic, i) => {
            const id = groupName + '-' + i;
            return <Fragment key={topic.href}>
              <input id={id} type="radio" name={groupName} value={topic.href}
                checked={selectedIndex === i} onChange={() => select(i)} />
              <label htmlFor={id}>{topic.label}</label>
            </Fragment>;
          })}
          <span className="vw-topic-radio__rail" aria-hidden="true">
            <span className="vw-topic-radio__glider" data-selected={Boolean(selected)}
              style={{'--vw-radio-offset': Math.max(0, selectedIndex) * 100 + '%'}} />
          </span>
        </div>
      </fieldset>
      {selected && <div className="vw-topic-preview">
        <TopicRevealCard key={selected.href} topic={selected} />
      </div>}
    </div>
  );
}

export function mountTopicSelector(host, groups) {
  const options = groups.map((group, icon) => ({
    ...group, icon, label:group.label === 'Start here: DSA basics' ? 'DSA basics' : group.label,
  }));
  createRoot(host).render(<TopicSelector options={options} />);
}
