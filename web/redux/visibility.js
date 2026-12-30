// @flow

import * as React from 'react';
import typeof VisibilityModule from 'visibilityjs';

let visibilityModule: VisibilityModule = {
  hidden: () => false,
  change: () => false,
  unbind: () => {},
};

let callbacks = [];

void (async () => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const visibilityjs = await import('visibilityjs');
    visibilityModule = visibilityjs.default;
    callbacks.forEach(callback => callback(visibilityModule));
    callbacks = [];
  } catch {}
})();

function getVisibility(): VisibilityModule {
  return visibilityModule;
}

function useVisibility(): VisibilityModule {
  const [visibility, setVisibility] = React.useState(visibilityModule);
  callbacks.push(setVisibility);
  return visibility;
}

export { getVisibility, useVisibility };
