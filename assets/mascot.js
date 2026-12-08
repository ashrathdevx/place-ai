import { renderKnotScene } from './knot-scene.js';

const intro = 'Hey, I’m Knot. Welcome to Place AI. Pick a path, follow the clues, and see what an algorithm does at every step.';
// Set to '/assets/knot-intro.mp3' when the recorded voice and its transcript are ready.
const recordingUrl = '';
const heardKey = 'place-ai:knot-explorer-intro-heard';

export function renderMascot() {
  return `<figure class="knot">
    <div class="knot-stage" data-knot-stage>
      ${renderKnotScene()}
    </div>
    <figcaption class="knot-caption">
      <span><strong>Knot</strong><small>Your guide to the Algorithm Isles</small></span>
      <div class="knot-actions">
        <button class="knot-control" type="button" data-knot-voice>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg><span>Hear Knot</span>
        </button>
        <button class="knot-control knot-replay" type="button" data-knot-replay aria-label="Replay mascot animation" title="Replay animation">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6m-2-12v6h6"/></svg>
        </button>
      </div>
    </figcaption>
    <p class="knot-transcript" data-knot-transcript hidden>${intro}</p>
    <p class="knot-status" data-knot-status role="status"></p>
  </figure>`;
}

export function attachMascot(root) {
  const stage = root.querySelector('[data-knot-stage]');
  const voice = root.querySelector('[data-knot-voice]');
  const label = voice.querySelector('span');
  const transcript = root.querySelector('[data-knot-transcript]');
  const status = root.querySelector('[data-knot-status]');
  let heard = false;
  try { heard = sessionStorage.getItem(heardKey) === 'yes'; } catch {}
  let stop = null;

  const refresh = () => {
    label.textContent = stop ? 'Stop voice' : heard ? 'Read intro' : 'Hear Knot';
  };
  const finish = (played) => {
    stop = null;
    stage.classList.remove('is-speaking');
    if (played) {
      heard = true;
      try { sessionStorage.setItem(heardKey, 'yes'); } catch {}
    }
    refresh();
  };
  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      status.textContent = 'Voice is unavailable. The introduction is shown below.';
      finish(false);
      return;
    }
    const line = new SpeechSynthesisUtterance(intro);
    line.lang = 'en';
    line.rate = .94;
    line.onstart = () => stage.classList.add('is-speaking');
    line.onend = () => finish(true);
    line.onerror = () => {
      status.textContent = 'Voice could not play. The introduction is shown below.';
      finish(false);
    };
    stop = () => {
      line.onstart = line.onend = line.onerror = null;
      synth.cancel();
      finish(false);
    };
    refresh();
    synth.speak(line);
  };
  voice.addEventListener('click', () => {
    if (stop) return stop();
    status.textContent = '';
    transcript.hidden = heard ? !transcript.hidden : false;
    if (heard) return;
    if (!recordingUrl) return speak();

    const audio = new Audio(recordingUrl);
    audio.onplaying = () => stage.classList.add('is-speaking');
    audio.onended = () => finish(true);
    const failed = () => {
      if (stop !== cancel) return;
      cancel();
      status.textContent = 'The recording could not play. The introduction is shown below.';
    };
    const cancel = () => {
      audio.onplaying = audio.onended = audio.onerror = null;
      audio.pause();
      finish(false);
    };
    audio.onerror = failed;
    stop = cancel;
    refresh();
    void audio.play().catch(failed);
  });
  const replay = () => {
    stage.classList.remove('is-pulling');
    // Restart the CSS animation without replacing the scene or moving keyboard focus.
    stage.getBoundingClientRect();
    stage.classList.add('is-pulling');
  };
  root.querySelector('[data-knot-replay]').addEventListener('click', replay);
  window.addEventListener('pagehide', () => stop?.());
  refresh();
  replay();
}
