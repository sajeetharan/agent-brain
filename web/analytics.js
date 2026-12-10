const site = 'https://sajeetharan.github.io';
const paths = new Set(['/agent-brain/', '/agent-brain/index.html']);

export function createDownloadTracker(browser, reportStatus) {
  const available = browser.location.origin === site && paths.has(browser.location.pathname);
  let frame;
  let ready = false;
  let queued = 0;
  let timeout;
  const disable = () => {
    browser.clearTimeout(timeout);
    browser.removeEventListener('message', receive);
    frame?.remove();
    frame = undefined;
    ready = false;
    queued = 0;
  };
  const fail = () => {
    disable();
    browser.console.warn('Optional download analytics unavailable.');
    reportStatus('Your ZIP download is unaffected, but optional analytics could not finish. This request may not be counted.');
  };
  const send = () => {
    frame.contentWindow.postMessage({ type: 'agent-brain-download-requested' }, site);
  };
  const receive = event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== site) return;
    if (event.data?.type === 'agent-brain-analytics-ready' && !ready) {
      ready = true;
      browser.clearTimeout(timeout);
      while (queued > 0) {
        send();
        queued--;
      }
    } else if (event.data?.type === 'agent-brain-analytics-error') {
      fail();
    }
  };
  return {
    available,
    disable,
    track(consented) {
      if (!available || !consented) return;
      if (ready) {
        send();
        return;
      }
      queued++;
      if (frame) return;
      frame = browser.document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Optional download analytics';
      frame.src = `${site}/agent-brain/analytics.html`;
      frame.referrerPolicy = 'no-referrer';
      timeout = browser.setTimeout(fail, 15000);
      browser.addEventListener('message', receive);
      frame.addEventListener('error', fail, { once: true });
      reportStatus('Optional analytics requested. Reporting may be delayed or blocked by your browser.');
      try {
        browser.document.body.append(frame);
      } catch (error) {
        fail();
        browser.console.error(error);
      }
    },
  };
}
