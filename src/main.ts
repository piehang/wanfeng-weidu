import './ui/styles/main.css';
import { Director } from './core/director';
import { BootPreloader } from './core/preloader';

async function bootstrap() {
  const stageRoot = document.getElementById('stage-root');
  const uiRoot = document.getElementById('ui-root');
  if (!stageRoot || !uiRoot) {
    throw new Error('Missing #stage-root or #ui-root');
  }

  const preloader = new BootPreloader();
  preloader.mount(uiRoot);

  const director = new Director(stageRoot, uiRoot);
  await preloader.run(director.init());
  await preloader.dismiss();
  preloader.warmupSecondary();
}

bootstrap().catch((err) => {
  console.error('[晚风未读] Bootstrap failed:', err);
  const ui = document.getElementById('ui-root');
  if (ui) {
    ui.innerHTML = `<div style="padding:32px;color:#ffb4a2;font-family:sans-serif;">
      <h2>《晚风未读》启动失败</h2>
      <pre style="margin-top:12px;white-space:pre-wrap;">${String(err)}</pre>
    </div>`;
  }
});
