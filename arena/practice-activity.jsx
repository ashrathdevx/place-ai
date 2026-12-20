import { useRef, useState } from 'react';
import { activityLevel, calendarFor, shiftDay, WEEKDAYS, WEEKS } from './practice-calendar.js';
import './practice-activity.css';

const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' });
const format = (fmt, key) => fmt.format(new Date(key + 'T00:00:00Z'));
const plural = (count, noun) => count + ' ' + noun + (count === 1 ? '' : 's');

export function PracticeActivity({ data, error }) {
  const [selected, setSelected] = useState(null);
  const cells = useRef(new Map());
  const { days, submissions, activeDays } = data ? calendarFor(data.today, data.activity) : {};
  const current = selected && days?.find(day => day.date === selected && day.count !== null)
    || days?.find(day => day.date === data.today);
  return <section className="arena-card practice-activity" aria-labelledby="practice-activity-title">
    <div className="practice-activity-head">
      <div><p className="practice-activity-kicker">YOUR PROGRESS</p><h2 id="practice-activity-title">Submission streak</h2>
      <p>12 weeks of graded Practice submissions. Sample and custom runs don’t count.</p></div>
      {data && <dl className="practice-activity-stats">
        <div><dt>Submissions</dt><dd>{submissions}</dd></div>
        <div><dt>Active days</dt><dd>{activeDays}</dd></div>
        <div><dt>Current streak</dt><dd>{plural(data.streak, 'day')}</dd></div>
      </dl>}
    </div>
    {!data ? <p role="status" className="practice-activity-message">{error ? 'Submission history is unavailable. Check that the judge is connected.' : 'Loading submission history…'}</p> :
      <>
        <div className="practice-activity-scroll">
          <div className="practice-activity-axis" aria-hidden="true"><span/>{Array.from({length: WEEKS}, (_, week) => {
            const day = days[week * 7].date;
            const last = days[week * 7 + 6].date;
            const label = week === 0 || day.slice(5, 7) !== last.slice(5, 7) || day.endsWith('-01') ? format(month, week === 0 ? day : last) : '';
            return <span key={day}>{label}</span>;
          })}</div>
          <div className="practice-activity-grid" role="grid" aria-label="Practice submissions, 12 weeks" onKeyDown={event => {
            const move = {ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1}[event.key];
            const key = event.target.dataset?.date;
            if (move === undefined || !key) return;
            event.preventDefault();
            cells.current.get(shiftDay(key, move))?.focus();
          }}>
            {WEEKDAYS.map((weekday, row) => <div role="row" className="practice-activity-grid-row" key={weekday}>
              <span role="rowheader">{weekday}</span>
              {Array.from({length: WEEKS}, (_, w) => {
                const day = days[w * 7 + row];
                if (day.count === null) return <span key={day.date} role="gridcell"/>;
                const label = format(fullDate, day.date) + ': ' + plural(day.count, 'submission');
                return <span role="gridcell" key={day.date}><button type="button"
                  className="practice-activity-cell" data-date={day.date} data-level={activityLevel(day.count)}
                  tabIndex={current?.date === day.date ? 0 : -1} title={label} aria-label={label}
                  aria-current={day.date === data.today ? 'date' : undefined}
                  onFocus={() => setSelected(day.date)} onClick={() => setSelected(day.date)}
                  ref={node => { if (node) cells.current.set(day.date, node); else cells.current.delete(day.date); }}
                /></span>;
              })}
            </div>)}
          </div>
        </div>
        <div className="practice-activity-foot">
          <p aria-live="polite">{current && format(fullDate, current.date) + ' · ' + plural(current.count, 'submission')}</p>
          <span className="practice-activity-key" aria-label="From no submissions to seven or more">Less {Array.from({length:5}, (_, level) => <i aria-hidden="true" key={level} data-level={level}/>)} More</span>
        </div>
        {!submissions && <p className="practice-activity-message">No submissions yet. Submit a problem for grading to start your streak.</p>}
      </>}
  </section>;
}
