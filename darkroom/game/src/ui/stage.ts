// The fixed-size stage: everything is laid out at 1280 x 720 and scaled to the window.
export const STAGE_W = 1280;
export const STAGE_H = 720;

export function mountStage(): HTMLElement {
  const stage = document.getElementById('stage');
  if (!stage) throw new Error('index.html is missing <div id="stage">');
  const fit = () => {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = `scale(${scale}) translate(-50%, -50%)`;
  };
  window.addEventListener('resize', fit);
  fit();
  return stage;
}
