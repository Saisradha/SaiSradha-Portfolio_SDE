import { sculpture } from './sculpture.js';

let surface, draw;
self.onmessage = ({ data }) => {
  if (data.surface) {
    surface = data.surface;
    surface.addEventListener('webglcontextlost', () => self.postMessage('lost'));
    draw = sculpture(surface, data.compact);
    self.postMessage(draw ? 'ready' : 'lost');
    return;
  }
  if (surface.width !== data.size) surface.width = surface.height = data.size;
  draw(data.pose);
  self.postMessage('drawn');
};
